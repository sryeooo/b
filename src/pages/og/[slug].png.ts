import { getPosts, type Post } from '../../lib/posts';
import { coverDataUri, renderOg } from '../../lib/og';
import { formatDate } from '../../lib/dates';

// One 1200×630 social card for EVERY article (cover picture + category + title + date). Persian/other non-Latin titles are
// left off the picture (the font is Latin-only) but still get the cover card.
export async function getStaticPaths() {
  return (await getPosts()).map((post) => ({ params: { slug: post.slug }, props: { post } }));
}
export async function GET({ props }: { props: { post: Post } }) {
  const { post } = props;
  const cover = await coverDataUri((post.entry as any).filePath);
  const png = await renderOg(post.title, post.category, `${formatDate(post.publishedAt)} · ${post.readingMinutes} min read`, cover);
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}
