import { mkdir, stat, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';

const PRESETS = {
  hero: {
    widths: [960, 1440, 1920, 2880, 3840],
    sizes: 'max(100vw, 840px)',
    minOriginalWidth: 2880,
    quality: {
      avif: [
        [1920, 72],
        [2880, 60],
        [3840, 50],
      ],
      webp: [
        [1920, 85],
        [2880, 80],
        [3840, 70],
      ],
      jpg: [
        [2880, 82],
        [3840, 70],
      ],
    },
  },
  card: {
    widths: [320, 480, 640, 960],
    sizes: '(min-width: 960px) 33vw, 100vw',
    quality: { avif: 50, webp: 75, jpg: 78 },
  },
  detail: {
    widths: [640, 960, 1440, 1920],
    sizes: '100vw',
    quality: { avif: 60, webp: 80, jpg: 82 },
  },
  og: {
    width: 1200,
    height: 630,
    quality: 82,
    maxBytes: 150 * 1024,
    outputDir: 'public/images/og',
  },
};

const MIN_OG_QUALITY = 60;
const OG_QUALITY_STEP = 2;

const ENCODERS = {
  avif: (image, quality) => image.avif({ quality, effort: 4 }),
  webp: (image, quality) => image.webp({ quality }),
  jpg: (image, quality) => image.jpeg({ quality, progressive: true, mozjpeg: true }),
};

const USAGE = `Usage: npm run images -- <original> [--preset hero|card|detail|og] [--name <name>] [--widths 960,1440] [--quality 60 | avif=60,webp=80,jpg=82] [--out <dir>] [--focus 0.5,0.5]
Output: <out>/<name>-<width>.<avif|webp|jpg>, e.g. --out public/images/home/about (default: public/images/<name>)`;

function fail(message) {
  console.error(`${message}\n${USAGE}`);
  process.exit(1);
}

function parseWidths(value) {
  const widths = value.split(',').map(Number);
  if (widths.some((width) => !Number.isInteger(width) || width <= 0)) {
    fail(`Invalid --widths "${value}"`);
  }
  return widths;
}

function parseQuality(value) {
  if (/^\d+$/.test(value)) {
    return Object.fromEntries(Object.keys(ENCODERS).map((format) => [format, Number(value)]));
  }
  const quality = {};
  for (const pair of value.split(',')) {
    const [format, number] = pair.split('=');
    if (!(format in ENCODERS) || !/^\d+$/.test(number ?? '')) {
      fail(`Invalid --quality "${value}"`);
    }
    quality[format] = Number(number);
  }
  return quality;
}

function qualityFor(table, format, width) {
  const value = table[format];
  if (typeof value === 'number') return value;
  return value.find(([maxWidth]) => width <= maxWidth)?.[1] ?? value.at(-1)[1];
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    preset: { type: 'string', default: 'detail' },
    name: { type: 'string' },
    widths: { type: 'string' },
    quality: { type: 'string' },
    out: { type: 'string' },
    focus: { type: 'string', default: '0.5,0.5' },
  },
});

const [input] = positionals;
if (!input) fail('Missing original image');

const preset = PRESETS[values.preset];
if (!preset) fail(`Unknown preset "${values.preset}"`);

const name = values.name ?? basename(input, extname(input));
const outputDir = values.out ?? preset.outputDir ?? join('public/images', name);
async function generateOg() {
  const [focusX, focusY] = values.focus.split(',').map(Number);
  if (![focusX, focusY].every((value) => value >= 0 && value <= 1)) {
    fail(`Invalid --focus "${values.focus}"`);
  }
  const { width, height } = preset;
  const source = sharp(input).rotate();
  const { width: sourceWidth, height: sourceHeight } = await sharp(input).metadata();
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const scaledWidth = Math.max(width, Math.round(sourceWidth * scale));
  const scaledHeight = Math.max(height, Math.round(sourceHeight * scale));
  const left = Math.min(
    Math.max(Math.round(focusX * scaledWidth - width / 2), 0),
    scaledWidth - width,
  );
  const top = Math.min(
    Math.max(Math.round(focusY * scaledHeight - height / 2), 0),
    scaledHeight - height,
  );
  const cropped = await source
    .resize({ width: scaledWidth, height: scaledHeight })
    .extract({ left, top, width, height })
    .toBuffer();

  await mkdir(outputDir, { recursive: true });
  const file = join(outputDir, `${name}.jpg`);
  let quality = preset.quality;
  let data = await ENCODERS.jpg(sharp(cropped), quality).toBuffer();
  while (data.length > preset.maxBytes && quality > MIN_OG_QUALITY) {
    quality -= OG_QUALITY_STEP;
    data = await ENCODERS.jpg(sharp(cropped), quality).toBuffer();
  }
  await writeFile(file, data);
  console.log(`${file}  q${quality}  ${(data.length / 1024).toFixed(1)} KB`);
}

if (values.preset === 'og') {
  await generateOg();
  process.exit(0);
}

const qualityOverride = values.quality ? parseQuality(values.quality) : {};
const qualityTable = { ...preset.quality, ...qualityOverride };
const requestedWidths = values.widths ? parseWidths(values.widths) : preset.widths;

const { width: originalWidth, height: originalHeight } = await sharp(input).metadata();
const widths = requestedWidths.filter((width) => width <= originalWidth);

if (widths.length === 0)
  fail(`The original (${originalWidth}px) is narrower than every requested width`);

if (preset.minOriginalWidth && originalWidth < preset.minOriginalWidth) {
  console.warn(
    `Warning: the "${values.preset}" preset expects an original of at least ${preset.minOriginalWidth}px wide, but this one is ${originalWidth}px. Retina screens will get upscaled images.`,
  );
}

await mkdir(outputDir, { recursive: true });

for (const width of widths) {
  for (const extension of Object.keys(ENCODERS)) {
    const quality = qualityFor(qualityTable, extension, width);
    const file = join(outputDir, `${name}-${width}.${extension}`);
    await ENCODERS[extension](sharp(input).rotate().resize({ width }), quality).toFile(file);
    const { size } = await stat(file);
    console.log(`${file}  q${quality}  ${(size / 1024).toFixed(1)} KB`);
  }
}

const largest = widths.at(-1);
const publicPath = join(outputDir, name).replace(/^public\//, '');
console.log(
  `\nTemplate: src="${publicPath}" [widths]="[${widths.join(', ')}]" sizes="${preset.sizes}" [width]="${largest}" [height]="${Math.round((largest * originalHeight) / originalWidth)}"`,
);
