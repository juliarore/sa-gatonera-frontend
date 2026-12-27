import { RenderMode, ServerRoute } from '@angular/ssr';

const PRERENDERED_PATHS = [
  '',
  'adopta/gats-adopcio',
  'adopta/troba-el-teu-company',
  'adopta/proces-adopcio',
  'adopta/condicions-adopcio',
  'colabora',
  'actualitat',
  'sobre-nosaltres',
  'contacte',
  'avis-legal',
  'politica-privacitat',
];

export const serverRoutes: ServerRoute[] = [
  ...PRERENDERED_PATHS.map((path): ServerRoute => ({ path, renderMode: RenderMode.Prerender })),
  {
    path: 'adopta/gats-adopcio/:slug',
    renderMode: RenderMode.Server,
  },
  {
    path: 'admin',
    renderMode: RenderMode.Client,
  },
  {
    path: 'admin/**',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Server,
  },
];
