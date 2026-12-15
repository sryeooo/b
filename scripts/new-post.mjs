// Usage: npm run new -- "My article title" [--category Dev] [--tags a,b] [--schedule "2026-02-01T09:00"] [--publish] [--lang fa]
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { POSTS_DIR, isoInTz } from './lib.mjs';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, v && !v.startsWith('--') ? 2 : 1); return v && !v.startsWith('--') ? v : true; };
const category = flag('category') || 'General';
const tags = (flag('tags') || '').toString().split(',').map((t) => t.trim()).filter(Boolean);
const schedule = flag('schedule');
const publish = flag('publish');
const lang = flag('lang');
const title = args.join(' ').trim();
if (!title) { console.error('Usage: npm run new -- "Title" [--category X] [--tags a,b] [--schedule 2026-02-01T09:00] [--publish] [--lang fa]'); process.exit(1); }

const slug = title.normalize('NFKC').toLowerCase().replace(/[\s_/]+/g, '-').replace(/[^\p{L}\p{N}-]+/gu, '').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'untitled';
const file = join(POSTS_DIR, `${slug}.md`);
if (existsSync(file)) { console.error(`Already exists: content/posts/${slug}.md (duplicate slugs are not allowed)`); process.exit(1); }
mkdirSync(POSTS_DIR, { recursive: true });

const status = schedule ? 'scheduled' : publish ? 'published' : 'draft';
const when = schedule && schedule !== true ? (/[+-]\d{2}:?\d{2}$|Z$/.test(schedule) ? schedule : `${schedule}${schedule.length === 10 ? 'T09:00' : ''}${schedule.length <= 16 ? ':00' : ''}`) : isoInTz();
const lines = [
  '---', `title: "${title.replace(/"/g, '\\"')}"`, 'description: ""', `slug: ${slug}`,
  `publishedAt: "${when}"`, `category: ${category}`, `tags: [${tags.join(', ')}]`, `status: ${status}`, 'featured: false',
  '# cover: ../covers/my-cover.svg', '# coverAlt: ""', lang ? `lang: ${lang}` : '# lang: fa   # right-to-left article', '---', '', 'Write your article here.', '',
];
writeFileSync(file, lines.join('\n'));
console.log(`Created content/posts/${slug}.md  (status: ${status}, publishedAt: ${when})`);
console.log('Fill in "description" before publishing.');
