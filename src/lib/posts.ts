import { getCollection, type CollectionEntry } from 'astro:content';
import { execFileSync } from 'node:child_process';
import { statSync } from 'node:fs';
import { SITE, RTL_LANGS } from '../config';
import { parseSiteDate } from './dates';
import { plainText, readingStats, slugify, truncate } from './text';

export type Entry = CollectionEntry<'posts'>;
export interface Post {
  entry: Entry;
  id: string;
  slug: string;
  url: string; // path relative to site base, e.g. "posts/my-post/"
  title: string;
  description: string;
  author: string;
  publishedAt: Date;
  updatedAt: Date;
  category: string;
  categorySlug: string;
  tags: { name: string; slug: string }[];
  featured: boolean;
  status: Entry['data']['status'];
  lang: string;
  dir: 'ltr' | 'rtl';
  words: number;
  readingMinutes: number;
}

/** Fixed once per build: scheduled posts only enter the output when this moment is past their publish time. */
export const BUILD_TIME = process.env.BUILD_NOW ? new Date(process.env.BUILD_NOW) : new Date(); // BUILD_NOW only for testing schedules

const PREVIEW = process.env.PREVIEW_DRAFTS === '1' && import.meta.env.DEV;

const gitCache = new Map<string, Date | null>();
function lastGitChange(file: string): Date | null {
  if (gitCache.has(file)) return gitCache.get(file)!;
  let d: Date | null = null;
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString().trim();
    if (out) d = new Date(out);
  } catch {
    /* not a git repo / git missing */
  }
  if (!d || isNaN(+d)) {
    try {
      // No git history yet (new, uncommitted file): fall back to the file's modification time in dev only.
      if (import.meta.env.DEV) d = statSync(file).mtime;
    } catch { /* ignore */ }
  }
  gitCache.set(file, d ?? null);
  return d ?? null;
}

export function isPublic(e: Entry, now = BUILD_TIME): boolean {
  if (PREVIEW) return true;
  if (e.data.status === 'draft') return false;
  return parseSiteDate(e.data.publishedAt) <= now; // published & scheduled both need their time to have arrived
}

export const slugOf = (e: Entry) => e.data.slug ?? e.id.split('/').pop()!;

function toPost(e: Entry): Post {
  const publishedAt = parseSiteDate(e.data.publishedAt);
  let updatedAt = e.data.updatedAt ? parseSiteDate(e.data.updatedAt) : (e.filePath && lastGitChange(e.filePath)) || publishedAt;
  if (updatedAt < publishedAt) updatedAt = publishedAt;
  const slug = slugOf(e);
  const lang = e.data.lang ?? SITE.lang;
  const { words, minutes } = readingStats(e.body ?? '');
  const cat = e.data.category.trim();
  return {
    entry: e, id: e.id, slug, url: `posts/${slug}/`,
    title: e.data.title, description: e.data.description.trim() || truncate(plainText(e.body ?? ''), 160),
    author: e.data.author ?? SITE.author.name,
    publishedAt, updatedAt,
    category: cat, categorySlug: slugify(cat) || 'general',
    tags: [...new Set(e.data.tags.map((t) => t.trim()).filter(Boolean))].map((t) => ({ name: t, slug: slugify(t) })),
    featured: e.data.featured, status: e.data.status, lang,
    dir: RTL_LANGS.includes(lang.split('-')[0]) ? 'rtl' : 'ltr',
    words, readingMinutes: minutes,
  };
}

let cache: Post[] | null = null;

/** All PUBLIC posts, newest first (exact timestamp, then title). Throws on duplicate slugs. */
export async function getPosts(): Promise<Post[]> {
  if (cache) return cache;
  const all = await getCollection('posts');
  const seen = new Map<string, string>();
  for (const e of all) {
    const s = slugOf(e);
    if (seen.has(s)) throw new Error(`Duplicate slug "${s}" in ${seen.get(s)} and ${e.id}`);
    seen.set(s, e.id);
  }
  cache = all.filter((e) => isPublic(e)).map(toPost)
    .sort((a, b) => +b.publishedAt - +a.publishedAt || a.title.localeCompare(b.title));
  return cache;
}

export interface Term { name: string; slug: string; count: number; posts: Post[] }

function group(posts: Post[], pick: (p: Post) => { name: string; slug: string }[]): Term[] {
  const m = new Map<string, Term>();
  for (const p of posts) for (const t of pick(p)) {
    if (!t.slug) continue;
    const cur = m.get(t.slug) ?? { name: t.name, slug: t.slug, count: 0, posts: [] };
    cur.count++; cur.posts.push(p); m.set(t.slug, cur);
  }
  return [...m.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
export const getCategories = async () => group(await getPosts(), (p) => [{ name: p.category, slug: p.categorySlug }]);
export const getTags = async () => group(await getPosts(), (p) => p.tags);

export function related(post: Post, all: Post[], n = SITE.relatedCount): Post[] {
  const tags = new Set(post.tags.map((t) => t.slug));
  return all.filter((p) => p.id !== post.id)
    .map((p) => ({ p, score: p.tags.filter((t) => tags.has(t.slug)).length * 2 + (p.categorySlug === post.categorySlug ? 1 : 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || +b.p.publishedAt - +a.p.publishedAt)
    .slice(0, n).map((x) => x.p);
}

export function searchText(p: Post): string {
  return plainText(p.entry.body ?? '').slice(0, 4000);
}
