import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/** List files of a /public sub-folder at build time (so you only drop files in the folder). */
function scan(dir: string, exts: string[]) {
  const p = join(process.cwd(), 'public', dir);
  if (!existsSync(p)) return [] as string[];
  return readdirSync(p).filter((f) => exts.some((e) => f.toLowerCase().endsWith(e))).sort();
}
const niceName = (f: string) => f.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();

/** Central site settings. Edit here; everything else reads from this file. */
export const SITE = {
  title: "sryeooo's page",
  shortName: 'Sryeooo',
  jpName: 'シリヨ',
  /** Speech bubble next to the peeking mascot (top-left). Empty = hidden. Change it for each season! */
  bubble: 'メリークリスマス！ ✿ have a very merry christmas!',
  /** Ribbon under the logo. */
  ribbon: '✧･ﾟ: * ようこそ！welcome to my tiny corner of the net * :･ﾟ✧',
  description:
    'A personal corner of the internet about web development, daily thoughts, and life as a coder.',
  lang: 'en',
  locale: 'en-GB',
  /**
   * Every publish date/time is interpreted and displayed in this IANA timezone (the label shown to visitors is
   * always a neutral "UTC", "UTC+1", "UTC+3:30" … — never a city name). Daylight saving is handled automatically.
   * Dates in front matter WITHOUT an explicit offset are read in this zone.
   * Examples: 'Etc/GMT-1' (= always UTC+1) · 'UTC' · 'Europe/Paris' · 'Asia/Tehran' · 'America/New_York'.  Env override: SITE_TIMEZONE
   */
  timezone: process.env.SITE_TIMEZONE || 'Etc/GMT-1', // fixed UTC+1, no daylight saving (the IANA sign is inverted: Etc/GMT-1 = UTC+1)
  /**
   * Live clock in the right column. '' = same zone as `timezone` · 'local' = every visitor's own zone ·
   * or any IANA name, e.g. 'Asia/Tehran'. The title above the clock is generated from it: "UTC", "UTC+3:30" …
   * Env override: SITE_CLOCK_TIMEZONE
   */
  clockTimezone: process.env.SITE_CLOCK_TIMEZONE || '',
  author: {
    name: 'sryeooo',
    bio: "Hello! I'm the author of this blog. I write about web development, daily thoughts, and life as a coder. Welcome to my personal corner of the internet!",
  },
  /**
   * Social / external links shown in the footer and About page. EMPTY on purpose — add your own:
   *   { name: 'GitHub', href: 'https://github.com/you', icon: 'files/github-white-icon.svg' },
   * `icon` is optional (a file inside /public); without it the name is shown as text.
   * Ready-made icons in /public/files: github-white-icon.svg, codeberg.svg, mastodon-white-icon.svg, myanimelist.svg
   */
  social: [] as { name: string; href: string; icon?: string }[],
  /** Comments via Giscus (GitHub Discussions). Leave `repo` empty to disable. Get the values at giscus.app */
  comments: { repo: '', repoId: '', category: '', categoryId: '' },
  /** Cloudflare Web Analytics token (cookie-free). Leave empty to disable. */
  analyticsToken: '',
  /** Little handwritten note shown on the Home page (paper strip). Empty = hidden. */
  note: 'Sometimes, it\'s good to stop and think about life and future, but always good to remind yourself that time never takes a break.',
  /** Music bar at the top of every page. Put .mp3 files in /public/music and list them: { title: 'Song', src: 'music/song.mp3' }. Empty = no player. */
  music: scan('music', ['.mp3', '.ogg', '.wav', '.m4a']).map((f) => ({ title: niceName(f), src: `music/${encodeURIComponent(f)}` })),
  /** How many entries the "Update Log" sidebar widget shows. */
  updateLogCount: 6,
  /** Home page: exactly 1 newest post + 2 featured posts (the rest is behind the "Recent posts" button). */
  homeLatestCount: 1,
  homeFeaturedCount: 2,
  /** Fixed page size everywhere: every list shows at most this many items, the rest goes to the next page. */
  postsPerPage: 4,
  searchPerPage: 5,
  archivePerPage: 9,
  /** Posts published within this many days get the blinking NEW badge (the newest post on Home always has it). */
  newDays: 14,
  relatedCount: 3,
  wordsPerMinute: 200,
  cjkCharsPerMinute: 300,
};
export const RTL_LANGS = ['fa', 'ar', 'he', 'ur', 'ps', 'ku'];
