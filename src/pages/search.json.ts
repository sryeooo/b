import { getPosts, searchText } from '../lib/posts';
import { toIso } from '../lib/dates';

export async function GET() {
  const posts = await getPosts(); // public posts only
  const data = posts.map((p) => ({
    t: p.title, d: p.description, u: p.url, c: p.category, cs: p.categorySlug,
    g: p.tags.map((t) => t.name), date: toIso(p.publishedAt), x: searchText(p),
  }));
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
}
