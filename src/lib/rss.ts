import { SITE } from '../config';
import { absUrl } from './url';
import type { Post } from './posts';

const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function buildRss(opts: { title: string; description: string; path: string; selfPath: string; posts: Post[]; site: URL | undefined }) {
  const { site, posts } = opts;
  const items = posts.slice(0, 50).map((p) => `    <item>
      <title>${x(p.title)}</title>
      <link>${absUrl(p.url, site)}</link>
      <guid isPermaLink="true">${absUrl(p.url, site)}</guid>
      <pubDate>${p.publishedAt.toUTCString()}</pubDate>
      <description>${x(p.description)}</description>
      <category>${x(p.category)}</category>${p.tags.map((t) => `\n      <category>${x(t.name)}</category>`).join('')}
    </item>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${x(opts.title)}</title>
    <link>${absUrl(opts.path, site)}</link>
    <description>${x(opts.description)}</description>
    <language>${SITE.lang}</language>
    <lastBuildDate>${(posts[0]?.updatedAt ?? new Date()).toUTCString()}</lastBuildDate>
    <atom:link href="${absUrl(opts.selfPath, site)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
