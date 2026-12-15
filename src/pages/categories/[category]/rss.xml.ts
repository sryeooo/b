import type { APIContext } from 'astro';
import { SITE } from '../../../config';
import { getCategories, type Term } from '../../../lib/posts';
import { buildRss } from '../../../lib/rss';

export async function getStaticPaths() {
  return (await getCategories()).map((term) => ({ params: { category: term.slug }, props: { term } }));
}
export function GET(ctx: APIContext) {
  const { term } = ctx.props as { term: Term };
  return buildRss({
    title: `${term.name} — ${SITE.title}`, description: `Articles in the “${term.name}” category.`,
    path: `categories/${term.slug}/`, selfPath: `categories/${term.slug}/rss.xml`, posts: term.posts, site: ctx.site,
  });
}
