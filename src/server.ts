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
  return result || new Response('Not found', { status: 404 });
}

/**
 * Request handler used by the Angular CLI (dev-server and during build).
 */
export const reqHandler = createRequestHandler(
  async (request) => (await netlifyAppEngineHandler(request)) ?? null,
);
