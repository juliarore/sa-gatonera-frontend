import { FOOTER_LOGO, HEADER_LOGO } from './logo.constants';

describe('logo', () => {
  it('offers pre-sized files instead of the 1722px original', () => {
    expect(HEADER_LOGO.src).toBe('images/logos/logo-sa-gatonera-horizontal-576.png');
    expect(HEADER_LOGO.srcset).toBe(
      'images/logos/logo-sa-gatonera-horizontal-192.png 192w, images/logos/logo-sa-gatonera-horizontal-384.png 384w, images/logos/logo-sa-gatonera-horizontal-576.png 576w',
    );
    expect([HEADER_LOGO.width, HEADER_LOGO.height]).toEqual([576, 192]);
  });

  it('declares the painted width of each breakpoint', () => {
    expect(HEADER_LOGO.sizes).toBe('(width >= 1440px) 192px, (width < 1100px) 132px, 168px');
    expect(FOOTER_LOGO.sizes).toBe('(width < 1100px) 168px, 192px');
    expect(FOOTER_LOGO.srcset).toBe(HEADER_LOGO.srcset);
  });
});
