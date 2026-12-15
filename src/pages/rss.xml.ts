import type { APIContext } from 'astro';
import { SITE } from '../config';
import { getPosts } from '../lib/posts';
import { buildRss } from '../lib/rss';

export async function GET(ctx: APIContext) {
  return buildRss({ title: SITE.title, description: SITE.description, path: '', selfPath: 'rss.xml', posts: await getPosts(), site: ctx.site });
}
