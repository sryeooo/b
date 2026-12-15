// Usage: npm run touch -- my-slug   → sets updatedAt to "now" in the site timezone.
import { readFileSync, writeFileSync } from 'node:fs';
import { postFiles, readPost, slugFor, isoInTz } from './lib.mjs';

const slug = process.argv[2];
if (!slug) { console.error('Usage: npm run touch -- <slug>'); process.exit(1); }
const file = postFiles().find((f) => slugFor(f, readPost(f).fm) === slug);
if (!file) { console.error(`No article with slug "${slug}"`); process.exit(1); }
let raw = readFileSync(file, 'utf8');
const now = isoInTz();
raw = /^updatedAt:.*$/m.test(raw) ? raw.replace(/^updatedAt:.*$/m, `updatedAt: "${now}"`) : raw.replace(/^(publishedAt:.*)$/m, `$1\nupdatedAt: "${now}"`);
writeFileSync(file, raw);
console.log(`updatedAt → ${now}`);
