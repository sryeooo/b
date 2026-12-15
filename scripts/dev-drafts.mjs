// Dev server that ALSO shows drafts and future-dated posts (preview only). Works on Windows/macOS/Linux.
import { spawn } from 'node:child_process';
spawn('npx', ['astro', 'dev'], { stdio: 'inherit', shell: true, env: { ...process.env, PREVIEW_DRAFTS: '1' } });
