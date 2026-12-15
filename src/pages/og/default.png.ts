import { SITE } from '../../config';
import { renderOg } from '../../lib/og';

export async function GET() {
  const png = await renderOg(SITE.title, 'personal blog', 'web dev · daily thoughts · coding life');
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
}
