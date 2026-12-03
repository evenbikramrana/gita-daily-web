// One small JSON file per chapter (/data/ch/2.json) with each verse's Sanskrit and
// translations. The Saved page fetches only the chapters it needs, to show the
// meaning line and the verse sheet without loading the whole Gita.
import type { APIRoute } from 'astro';
import data from '../../../data/gita.json';

export function getStaticPaths() {
  return data.chapters.map((c) => ({ params: { chapter: String(c.number) }, props: { c } }));
}

export const GET: APIRoute = ({ props }) => {
  const c = (props as any).c;
  const out: Record<string, unknown> = {};
  for (const v of c.verses)
    out[v.number] = { sa: v.sanskrit, en: v.en, enBy: v.enBy, hi: v.hi, ne: v.ne, ten: v.takeawayEn, thi: v.takeawayHi, tne: v.takeawayNe };
  return new Response(JSON.stringify({ n: c.number, en: c.en, title: c.title, v: out }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
