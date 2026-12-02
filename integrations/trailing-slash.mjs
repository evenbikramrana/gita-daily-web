// One URL per page: every page is published at /path/ (with the slash), and
// GitHub Pages 301-redirects /path to /path/. Internal links written without the
// slash made Google see two URLs for one page and split ranking signals between
// them. After the build, this rewrites internal links and JSON-LD URLs in the
// HTML so they all point at the canonical /path/ form. Files (anything with an
// extension), anchors, external links and query strings are left alone.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://gitadaily.org';

// "/gita/2/47" -> "/gita/2/47/"; "/about#sources" -> "/about/#sources"
function slash(path) {
  const m = path.match(/^([^?#]*)(.*)$/);
  let p = m[1];
  const rest = m[2];
  if (p === '' || p.endsWith('/')) return path;
  const last = p.slice(p.lastIndexOf('/') + 1);
  if (last.includes('.')) return path; // a file: /og.png, /app/qr.svg, /llms.txt
  return p + '/' + rest;
}

export function fixHtml(html) {
  // href="/x" and data-href="/x" (root-relative, not protocol-relative //)
  html = html.replace(/((?:data-)?href=")(\/(?!\/)[^"]*)"/g, (_, a, p) => a + slash(p) + '"');
  // Absolute own-site URLs in JSON-LD and meta: "https://gitadaily.org/x"
  const esc = SITE.replace(/[.]/g, '\\.');
  html = html.replace(new RegExp(`(${esc})(/[^"\\s<]*)`, 'g'), (_, s, p) => s + slash(p));
  return html;
}

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

export default function trailingSlash() {
  return {
    name: 'gitadaily-trailing-slash',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let n = 0;
        for await (const f of htmlFiles(root)) {
          const before = await readFile(f, 'utf8');
          const after = fixHtml(before);
          if (after !== before) { await writeFile(f, after); n++; }
        }
        logger.info(`trailing slashes normalised in ${n} pages`);
      },
    },
  };
}
