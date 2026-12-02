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

// The engines check the key file on the live site. Right after a deploy the CDN can
// still serve the old site, so wait for the key to be live, and retry on 403/429.
const keyUrl = `https://${HOST}/${KEY}.txt`;
for (let i = 0; i < 10; i++) {
  const r = await fetch(keyUrl, { cache: 'no-store' }).catch(() => null);
  if (r?.ok && (await r.text()).trim() === KEY) break;
  console.log('IndexNow: key file not live yet; waiting 30s…');
  await new Promise((ok) => setTimeout(ok, 30000));
}

let failed = false;
for (let i = 0; i < urls.length; i += 10000) {
  const body = JSON.stringify({ host: HOST, key: KEY, keyLocation: keyUrl, urlList: urls.slice(i, i + 10000) });
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body,
    });
    console.log(`IndexNow: submitted ${Math.min(10000, urls.length - i)} URLs → HTTP ${res.status} (attempt ${attempt})`);
    if (res.ok) break;
    if (attempt === 4 || ![403, 429, 500, 502, 503].includes(res.status)) { failed = true; break; }
    await new Promise((ok) => setTimeout(ok, attempt * 60000));
  }
}
// Fail the job (shown red in Actions) without affecting the deploy, which has already finished.
if (failed) process.exit(1);
