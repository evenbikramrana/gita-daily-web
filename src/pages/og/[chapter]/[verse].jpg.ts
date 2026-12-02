// A share image for every verse (1200×630 JPEG), rendered at build time:
// "BHAGAVAD GITA 2.47" + the plain-English takeaway + the site name.
// Used as og:image / twitter:image on the verse pages, so a shared link shows
// the verse itself on WhatsApp, X, LinkedIn and in Google Discover.
// English only: the renderer can't shape Devanagari conjuncts correctly.
import type { APIRoute } from 'astro';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import data from '../../../data/gita.json';

const require = createRequire(import.meta.url);
const font = (w: number) =>
  readFileSync(require.resolve(`@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-${w}-normal.woff`));
const fonts = [
  { name: 'Bricolage', data: font(500), weight: 500 as const, style: 'normal' as const },
  { name: 'Bricolage', data: font(800), weight: 800 as const, style: 'normal' as const },
];

export function getStaticPaths() {
  const out: any[] = [];
  for (const c of data.chapters)
    for (const v of c.verses)
      out.push({
        params: { chapter: String(c.number), verse: String(v.number) },
        props: { ref: `${c.number}.${v.number}`, chapterName: `Chapter ${c.number} · ${c.en}`, text: v.takeawayEn || v.en },
      });
  return out;
}

// Tiny hyperscript so this file needs no JSX setup.
const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { ref, chapterName, text } = props as { ref: string; chapterName: string; text: string };
  const size = text.length > 110 ? 50 : text.length > 70 ? 58 : 68;

  const tree = h(
    'div',
    {
      // satori sizes are content-box: 1200×630 minus the padding below.
      width: 1056, height: 502, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      padding: '64px 72px', fontFamily: 'Bricolage', color: '#1d1a2e',
      backgroundColor: '#fff8ef',
      backgroundImage:
        'radial-gradient(circle at 90% 10%, rgba(234,88,12,0.35), rgba(234,88,12,0) 45%), radial-gradient(circle at 5% 100%, rgba(124,58,237,0.22), rgba(124,58,237,0) 50%)',
    },
    [
      h('div', { display: 'flex', alignItems: 'center', gap: 18 }, [
        h('div', { display: 'flex', backgroundColor: '#1d1a2e', color: '#fff8ef', borderRadius: 999, padding: '10px 24px', fontSize: 30, fontWeight: 800, letterSpacing: 1 }, `BHAGAVAD GITA ${ref}`),
        h('div', { display: 'flex', fontSize: 26, fontWeight: 500, color: '#5b5570' }, chapterName),
      ]),
      h('div', { display: 'flex', fontSize: size, fontWeight: 800, lineHeight: 1.15, letterSpacing: -1.5, maxWidth: 1050 }, text),
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 28, fontWeight: 500 }, [
        h('div', { display: 'flex', color: '#c2410c', fontWeight: 800 }, 'gitadaily.org'),
        h('div', { display: 'flex', color: '#5b5570' }, 'Read the whole Gita free · Sanskrit, English, Hindi'),
      ]),
    ],
  );

  const svg = await satori(tree as any, { width: 1200, height: 630, fonts });
  const jpg = await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg' } });
};
