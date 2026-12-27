import { netlifyAppEngineHandler } from './server';

const engine = vi.hoisted(() => ({ handle: vi.fn() }));

vi.mock('@angular/ssr', () => ({
  AngularAppEngine: class {
    handle = engine.handle;
  },
  createRequestHandler: (handler: unknown) => handler,
}));

vi.mock('@netlify/angular-runtime/app-engine.js', () => ({
  getAllowedHosts: () => [],
  getContext: () => ({}),
  getTrustProxyHeaders: () => [],
}));

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'x-frame-options': 'DENY',
  'content-security-policy': "frame-ancestors 'none'",
};

const handle = (path: string) =>
  netlifyAppEngineHandler(new Request(`https://gatonera.example${path}`));

describe('server handler', () => {
  beforeEach(() => {
    engine.handle.mockReset();
    engine.handle.mockImplementation(async () => new Response('page'));
  });

  it.each([
    [200, '/'],
    [404, '/adopta/gats-adopcio/nobody'],
    [500, '/admin'],
  ])(
    'adds the security headers to a %i response without losing its content',
    async (status, path) => {
      engine.handle.mockResolvedValue(
        new Response('page', {
          status,
          headers: { 'Content-Type': 'text/html', 'X-Frame-Options': 'SAMEORIGIN' },
        }),
      );

      const response = (await handle(path))!;

      expect(Object.fromEntries(response.headers)).toMatchObject({
        ...SECURITY_HEADERS,
        'content-type': 'text/html',
      });
      expect(response.status).toBe(status);
      expect(await response.text()).toBe('page');
    },
  );

  it('protects the 404 answered when the engine renders nothing', async () => {
    engine.handle.mockResolvedValue(null);

    const response = (await handle('/nothing'))!;

    expect(response.status).toBe(404);
    expect(Object.fromEntries(response.headers)).toMatchObject(SECURITY_HEADERS);
  });

  it.each(['/admin', '/admin/', '/admin/login', '/admin/cats/2?edit=true'])(
    'keeps %s out of search engines',
    async (path) => {
      expect((await handle(path))!.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    },
  );

  it.each(['/', '/contacte', '/administracio'])('leaves %s indexable', async (path) => {
    expect((await handle(path))!.headers.has('X-Robots-Tag')).toBe(false);
  });

  it.each(['/api/cats', '/api/auth/login', '/uploads/cats/mia.jpg'])(
    'leaves %s untouched for the backend redirect',
    async (path) => {
      expect(await handle(path)).toBeUndefined();
      expect(engine.handle).not.toHaveBeenCalled();
    },
  );
});
