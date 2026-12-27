import { AngularAppEngine, createRequestHandler } from '@angular/ssr';
import {
  getAllowedHosts,
  getContext,
  getTrustProxyHeaders,
} from '@netlify/angular-runtime/app-engine.js';

const angularAppEngine = new AngularAppEngine({
  allowedHosts: getAllowedHosts(),
  trustProxyHeaders: getTrustProxyHeaders(),
});

const BACKEND_PREFIXES = ['/api/', '/uploads/'];
const ADMIN_PATHNAME = /^\/admin(\/|$)/;
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "frame-ancestors 'none'",
};

function withSecurityHeaders(response: Response, pathname: string): Response {
  const headers = new Headers(response.headers);
  Object.entries(SECURITY_HEADERS).forEach(([name, value]) => headers.set(name, value));
  if (ADMIN_PATHNAME.test(pathname)) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  const { status, statusText } = response;
  return new Response(response.body, { status, statusText, headers });
}

/**
 * Server-side rendering handler run by the Netlify Edge Function.
 */
export async function netlifyAppEngineHandler(request: Request): Promise<Response | undefined> {
  const { pathname } = new URL(request.url);

  // Returning undefined lets the request reach the redirects to the backend in netlify.toml.
  if (BACKEND_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return undefined;
  }

  const result = await angularAppEngine.handle(request, getContext());
  return withSecurityHeaders(result || new Response('Not found', { status: 404 }), pathname);
}

/**
 * Request handler used by the Angular CLI (dev-server and during build).
 */
export const reqHandler = createRequestHandler(
  async (request) => (await netlifyAppEngineHandler(request)) ?? null,
);
