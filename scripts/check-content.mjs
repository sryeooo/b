// Validates every article before the build. Exits non-zero on errors (duplicate slugs, bad dates, missing fields…).
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { postFiles, readPost, slugFor, rel } from './lib.mjs';

const errors = [], warns = [];
const slugs = new Map();
const now = new Date();
const stats = { published: 0, scheduled: 0, draft: 0, live: 0 };

for (const file of postFiles()) {
  const { fm, fmText, error } = readPost(file);
  const name = rel(file);
  if (!fm) { errors.push(`${name}: front matter missing or invalid YAML${error ? ` (${error})` : ''}`); continue; }
  for (const k of ['title', 'publishedAt']) if (!fm[k]) errors.push(`${name}: missing "${k}"`);
  if (!fm.description && (fm.status ?? 'draft') !== 'draft') errors.push(`${name}: missing "description" (only drafts may leave it empty)`);
  const slug = String(slugFor(file, fm));
  if (!/^[\p{L}\p{N}]+(-[\p{L}\p{N}]+)*$/u.test(slug)) errors.push(`${name}: invalid slug "${slug}" (letters, numbers, single hyphens)`);
  if (slugs.has(slug)) errors.push(`${name}: duplicate slug "${slug}" (also used by ${slugs.get(slug)})`);
  slugs.set(slug, name);

  const status = fm.status ?? 'draft';
  if (!['draft', 'published', 'scheduled'].includes(status)) errors.push(`${name}: status must be draft | published | scheduled (got "${status}")`);
  else stats[status]++;

  const pa = fmText.match(/^publishedAt:\s*(.+)$/m)?.[1]?.trim();
  if (pa) {
    const unquoted = !/^["']/.test(pa);
    if (unquoted && /\d{2}:\d{2}/.test(pa) && !/(Z|[+-]\d{2}:?\d{2})$/i.test(pa)) warns.push(`${name}: publishedAt has a time but no quotes/offset — YAML will read it as UTC. Use "YYYY-MM-DDTHH:mm:ss+01:00" in quotes.`);
  }
  if (fm.publishedAt && isNaN(new Date(fm.publishedAt instanceof Date ? fm.publishedAt : String(fm.publishedAt).replace(/^(\d{4}-\d{2}-\d{2})$/, '$1T00:00:00Z')))) errors.push(`${name}: publishedAt is not a valid date`);
  if (status === 'published' && fm.publishedAt && new Date(fm.publishedAt) > now) warns.push(`${name}: status "published" but publishedAt is in the future — it stays hidden until then.`);
  if (status === 'scheduled' && fm.publishedAt && new Date(fm.publishedAt) <= now) warns.push(`${name}: scheduled time has passed — it is now LIVE.`);
  if (fm.cover && !existsSync(join(dirname(file), fm.cover))) errors.push(`${name}: cover image not found: ${fm.cover}`);
  if (fm.tags && !Array.isArray(fm.tags)) errors.push(`${name}: tags must be a list`);
  if (status !== 'draft' && fm.publishedAt && new Date(fm.publishedAt) <= now) stats.live++;
}

console.log(`Content check: ${slugs.size} articles · ${stats.live} live · ${stats.scheduled} scheduled · ${stats.draft} drafts`);
warns.forEach((w) => console.warn('  warn  ' + w));
errors.forEach((e) => console.error('  ERROR ' + e));
if (errors.length) { console.error(`\n${errors.length} error(s). Build stopped.`); process.exit(1); }
