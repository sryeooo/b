import type { APIContext } from 'astro';
import { getPosts, getCategories, getTags } from '../lib/posts';
import { absUrl } from '../lib/url';
import { toIso } from '../lib/dates';

export async function GET(ctx: APIContext) {
  const site = ctx.site;
  const posts = await getPosts();
  const latest = posts[0] ? toIso(posts[0].updatedAt) : undefined;
  const entries: { loc: string; lastmod?: string }[] = [
    { loc: absUrl('', site), lastmod: latest }, { loc: absUrl('blog/', site), lastmod: latest },
    { loc: absUrl('categories/', site) }, { loc: absUrl('tags/', site) }, { loc: absUrl('archive/', site), lastmod: latest }, { loc: absUrl('about/', site) },
    ...(await getCategories()).map((c) => ({ loc: absUrl(`categories/${c.slug}/`, site) })),
    ...(await getTags()).map((t) => ({ loc: absUrl(`tags/${t.slug}/`, site) })),
    ...posts.map((p) => ({ loc: absUrl(p.url, site), lastmod: toIso(p.updatedAt) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
