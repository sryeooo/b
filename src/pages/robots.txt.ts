import type { APIContext } from 'astro';
import { absUrl } from '../lib/url';
export function GET(ctx: APIContext) {
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absUrl('sitemap.xml', ctx.site)}\n`, { headers: { 'Content-Type': 'text/plain' } });
}
