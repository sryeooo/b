import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { SITE } from '../config';

// Fonts are read from the repo (cwd = project root during build) so rendering is identical on every OS / CI.
const font = (f: string) => readFileSync(join(process.cwd(), 'src/assets/fonts', f));
let fonts: any[] | null = null;
const loadFonts = () => (fonts ??= [
  { name: 'Space Mono', data: font('SpaceMono-Bold.ttf'), weight: 700, style: 'normal' },
  { name: 'Space Mono', data: font('SpaceMono-Regular.ttf'), weight: 400, style: 'normal' },
]);

/** Space Mono only has Latin glyphs; other scripts fall back to the default card. */
export const isLatinTitle = (t: string) => /^[ -~ -ɏ‐-‧←-⇿]*$/.test(t);

const el = (type: string, style: Record<string, any>, children?: any) => ({ type, props: { style: { display: 'flex', ...style }, children } });

/** Reads `cover:` from a post's front matter and returns it as a 1200×630 JPEG data-URI (SVG covers are rasterised too). */
export async function coverDataUri(filePath?: string): Promise<string | null> {
  if (!filePath) return null;
  try {
    const abs = resolve(process.cwd(), filePath);
    const fm = readFileSync(abs, 'utf8').split(/^---\s*$/m)[1] ?? '';
    const m = fm.match(/^cover:\s*["']?([^"'\n#]+?)["']?\s*(?:#.*)?$/m);
    if (!m) return null;
    const buf = await sharp(resolve(dirname(abs), m[1].trim()), { density: 192 }).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 84 }).toBuffer();
    return 'data:image/jpeg;base64,' + buf.toString('base64');
  } catch { return null; }
}

const latin = (t: string) => (isLatinTitle(t) ? t : '');

/** 1200×630 social card. With a cover: the cover fills the card and the text sits on a dark gradient at the bottom.
 *  Space Mono is Latin-only, so non-Latin text (e.g. Persian titles) is simply left out of the picture — the page's own meta tags still carry it. */
export async function renderOg(title: string, kicker: string, footer: string, cover?: string | null): Promise<Uint8Array> {
  const t0 = latin(title); const t = t0.length > 80 ? t0.slice(0, 78) + '…' : t0;
  const size = t.length > 50 ? 48 : t.length > 28 ? 58 : 70;
  const k = latin(kicker) || SITE.shortName;
  let tree: any;
  if (cover) {
    tree = el('div', { width: 1200, height: 630, position: 'relative', fontFamily: 'Space Mono', background: '#221a38' }, [
      { type: 'img', props: { src: cover, width: 1200, height: 630, style: { position: 'absolute', left: 0, top: 0, width: 1200, height: 630 } } },
      el('div', { position: 'absolute', left: 0, bottom: 0, width: 1200, height: 340, background: 'linear-gradient(to top, rgba(34,26,56,0.96), rgba(34,26,56,0.78) 55%, rgba(34,26,56,0))' }),
      el('div', { position: 'absolute', left: 0, bottom: 0, width: 1200, flexDirection: 'column', padding: '0 56px 44px', gap: 14 }, [
        el('div', { fontSize: 28, color: '#ff9ec9', fontWeight: 700, letterSpacing: 2 }, `♡ ${k.toUpperCase()}`),
        ...(t ? [el('div', { fontSize: size, lineHeight: 1.15, fontWeight: 700, color: '#ffffff' }, t)] : []),
        el('div', { justifyContent: 'space-between', alignItems: 'center', fontSize: 26, color: '#d8ccee' }, [
          el('div', {}, footer),
          el('div', { background: '#b9d5ec', border: '4px solid #3e5f7b', borderRadius: 60, padding: '6px 28px', color: '#1d3e5a', fontWeight: 700, fontSize: 28 }, SITE.shortName),
        ]),
      ]),
    ]);
  } else {
    tree = el('div', {
      width: 1200, height: 630, padding: 40, background: 'linear-gradient(135deg,#ffe0ee,#dcecfb)', fontFamily: 'Space Mono',
    }, el('div', {
      flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', background: '#fffafc', border: '10px solid #ffb3d1', borderRadius: 48, padding: '48px 64px',
    }, [
      el('div', { fontSize: 30, color: '#c2255c', fontWeight: 700, letterSpacing: 2 }, `♡ ${k.toUpperCase()}`),
      el('div', { fontSize: size + 14, lineHeight: 1.15, fontWeight: 700, color: '#54425f' }, t || SITE.shortName),
      el('div', { justifyContent: 'space-between', alignItems: 'center', fontSize: 30, color: '#76668a' }, [
        el('div', {}, footer),
        el('div', { background: '#b9d5ec', border: '5px solid #3e5f7b', borderRadius: 60, padding: '8px 36px', color: '#1d3e5a', fontWeight: 700, fontSize: 34 }, SITE.shortName),
      ]),
    ]));
  }
  const svg = await satori(tree, { width: 1200, height: 630, fonts: loadFonts() as any });
  const png = new Resvg(svg).render().asPng();
  return new Uint8Array(await sharp(png).png({ palette: true, quality: 88, compressionLevel: 9 }).toBuffer()); // ~4× smaller file
}
