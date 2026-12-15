import { SITE } from '../config';

export function slugify(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .trim()
    .replace(/[\s_/]+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const CJK = /[぀-ヿ㐀-䶿一-鿿가-힯]/g;

/** Strip markdown / MDX / HTML syntax down to readable text. */
export function plainText(md: string): string {
  return md
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/^(import|export)\s.+$/gm, '')
    .replace(/```[^\n]*\n/g, '\n')
    .replace(/```/g, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_`~|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Reading time from the real word count (Latin/Persian words + CJK characters). */
export function readingStats(md: string) {
  const text = plainText(md);
  const cjk = (text.match(CJK) || []).length;
  const words = text.replace(CJK, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  const minutes = Math.max(1, Math.ceil(words / SITE.wordsPerMinute + cjk / SITE.cjkCharsPerMinute));
  return { words: words + cjk, minutes };
}

export function truncate(s: string, n: number) {
  return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…';
}
