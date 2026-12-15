import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, basename, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const POSTS_DIR = join(ROOT, 'content/posts');
export const TZ = process.env.SITE_TIMEZONE || 'Etc/GMT-1'; // keep in sync with src/config.ts

export function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
export const postFiles = () => walk(POSTS_DIR).filter((f) => /\.mdx?$/.test(f) && !basename(f).startsWith('_'));

export function readPost(file) {
  const raw = readFileSync(file, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { raw, fm: null, fmText: '', body: raw };
  let fm;
  try { fm = yaml.load(m[1]) ?? {}; } catch (e) { return { raw, fm: null, fmText: m[1], body: m[2], error: e.message }; }
  return { raw, fm, fmText: m[1], body: m[2] };
}
export const slugFor = (file, fm) => fm?.slug ?? basename(file, extname(file));
export const rel = (f) => relative(ROOT, f);

/** "2025-01-12T09:00:00+01:00" in the site timezone, from a Date. */
export function isoInTz(d = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
  const off = Math.round((asUTC - Math.floor(d.getTime() / 1000) * 1000) / 60000);
  const a = Math.abs(off), pad = (n) => String(n).padStart(2, '0');
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${off >= 0 ? '+' : '-'}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}
