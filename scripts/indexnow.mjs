// After a deploy: tell Bing (and other IndexNow engines — Yandex, Seznam, Naver)
// which pages changed, so they're recrawled within hours instead of weeks.
// ChatGPT search and Copilot draw heavily on Bing's index, so this also helps
// the site show up in AI answers.
//
// Usage: node scripts/indexnow.mjs <before-sha> <after-sha>
// Changed pages = sitemap URLs whose source files (see url-sources.mjs) changed
// between the two commits. The key file lives at public/<key>.txt.
import { execSync } from 'node:child_process';
import { sourcesFor } from './url-sources.mjs';

const HOST = 'gitadaily.org';
const KEY = '6f45971b69e30ea5363d9d552de52e67';
const [before, after] = process.argv.slice(2);

if (!before || /^0+$/.test(before)) {
  console.log('IndexNow: no previous commit to compare with; skipping.');
  process.exit(0);
}

const changed = new Set(
  execSync(`git diff --name-only ${before} ${after}`).toString().split('\n').filter(Boolean),
);
console.log(`IndexNow: ${changed.size} files changed`);

const index = await (await fetch(`https://${HOST}/sitemap-0.xml`)).text();
const urls = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1])
  .filter((u) => sourcesFor(new URL(u).pathname).some((f) => changed.has(f)));

if (!urls.length) {
  console.log('IndexNow: no page content changed; nothing to submit.');
  process.exit(0);
}

for (let i = 0; i < urls.length; i += 10000) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }),
  });
  console.log(`IndexNow: submitted ${Math.min(10000, urls.length - i)} URLs → HTTP ${res.status}`);
}
