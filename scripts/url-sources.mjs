// Which source files make up each page of the site. Used for:
//  - the sitemap's <lastmod> (the last git commit that touched those files), and
//  - IndexNow (after a deploy, tell Bing about pages whose sources changed).
// Shared layouts (Base, global CSS) are deliberately left out: a styling tweak
// isn't a content change, and claiming every page changed would make lastmod useless.
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const DATA = 'src/data/gita.json';
const INTROS = ['src/data/chapterIntros.ts', 'src/data/chapterIntrosI18n.ts'];

/** Source files for a site path like "/gita/2/47/" or "/guides/bhagavad-gita-on-love/". */
export function sourcesFor(pathname) {
  const p = pathname.replace(/^\/|\/$/g, '');
  let m;
  if ((m = p.match(/^(hi|ne)\/gita\/\d+\/\d+$/))) return ['src/pages/[lang]/gita/[chapter]/[verse].astro', DATA, 'src/data/i18n.ts'];
  if ((m = p.match(/^(hi|ne)\/gita\/\d+$/))) return ['src/pages/[lang]/gita/[chapter].astro', DATA, 'src/data/i18n.ts', ...INTROS];
  if (/^gita\/\d+\/\d+$/.test(p)) return ['src/pages/gita/[chapter]/[verse].astro', DATA];
  if (/^gita\/\d+$/.test(p)) return ['src/pages/gita/[chapter].astro', DATA, ...INTROS];
  if ((m = p.match(/^guides\/([^/]+)$/))) return [`src/pages/guides/${m[1]}.astro`, 'src/layouts/Guide.astro'];
  const page = p === '' ? 'src/pages/index.astro' : [`src/pages/${p}.astro`, `src/pages/${p}/index.astro`].find(existsSync);
  return page ? [page] : [];
}

const firstCache = new Map();
/** ISO date of the first commit touching any of the files, or undefined. */
export function firstCommitDate(files) {
  const key = files.join('|');
  if (!firstCache.has(key)) {
    let d;
    try {
      const out = execSync(`git log --format=%cI -- ${files.map((f) => `"${f}"`).join(' ')}`, { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim()
        .split('\n');
      d = out[out.length - 1];
    } catch {}
    firstCache.set(key, d || undefined);
  }
  return firstCache.get(key);
}

const cache = new Map();
/** ISO date of the last commit touching any of the files, or undefined. */
export function lastCommitDate(files) {
  const key = files.join('|');
  if (!cache.has(key)) {
    let d;
    try {
      d = execSync(`git log -1 --format=%cI -- ${files.map((f) => `"${f}"`).join(' ')}`, { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {}
    cache.set(key, d || undefined);
  }
  return cache.get(key);
}
