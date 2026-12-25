// The quote generator's pool: verses that stand on their own as a quote.
// Drawn from what the site already curates — the famous verses, the verses each
// guide cites (which give the themes), and each chapter's key verses — rather
// than all 701, many of which (army rolls, Arjuna's questions) don't read as quotes.
import data from './gita.json';
import { verseGuides } from './verseGuides';
import { famousRefs } from './famousVerses';
import { chapterIntros } from './chapterIntros';

export type Theme = { id: string; label: string; guide?: string };

// Guide slug -> the theme chip it becomes.
const GUIDE_THEMES: Record<string, string> = {
  'bhagavad-gita-on-anxiety': 'Anxiety',
  'bhagavad-gita-on-work-and-stress': 'Work & stress',
  'bhagavad-gita-on-overthinking': 'Overthinking',
  'bhagavad-gita-on-anger': 'Anger',
  'bhagavad-gita-on-fear': 'Fear',
  'bhagavad-gita-on-love': 'Love',
  'bhagavad-gita-on-death-and-grief': 'Grief',
  'bhagavad-gita-on-depression': 'Feeling low',
  'bhagavad-gita-on-loneliness': 'Loneliness',
  'bhagavad-gita-on-forgiveness': 'Forgiveness',
  'bhagavad-gita-on-comparison': 'Comparison',
  'bhagavad-gita-on-exam-stress': 'Exams',
  'bhagavad-gita-on-career-confusion': 'Career',
  'bhagavad-gita-on-heartbreak': 'Heartbreak',
  'bhagavad-gita-on-procrastination': 'Procrastination',
};

export type Quote = {
  ref: string;
  c: number;
  v: number;
  en: string;
  hi: string;
  ne: string;
  sa: string;
  /** Full translations and their translators (for the image). */
  tr: { en: string; hi: string; ne: string };
  by: { en: string; hi: string; ne: string };
  themes: string[];
};

const famous = new Set(famousRefs);
const refs = new Set<string>([
  ...famousRefs,
  ...Object.keys(verseGuides),
  // Chapter 1 is the battlefield and Arjuna's collapse: no quotes there.
  ...Object.entries(chapterIntros)
    .filter(([c]) => Number(c) > 1)
    .flatMap(([c, intro]) => intro.keyVerses.map((k) => `${c}.${k.n}`)),
]);

export const quotes: Quote[] = [...refs]
  .map((ref) => {
    const [c, v] = ref.split('.').map(Number);
    const verse = data.chapters[c - 1]?.verses.find((x) => x.number === v);
    if (!verse?.takeawayEn) return null;
    const themes = (verseGuides[ref] ?? []).map((g) => g).filter((g) => GUIDE_THEMES[g]);
    if (famous.has(ref)) themes.unshift('loved');
    return {
      ref, c, v,
      en: verse.takeawayEn,
      hi: verse.takeawayHi ?? '',
      ne: verse.takeawayNe ?? '',
      sa: verse.sanskrit,
      tr: { en: verse.en ?? '', hi: verse.hi ?? '', ne: verse.ne ?? '' },
      by: {
        en: verse.enBy ?? '',
        hi: verse.hiBy ?? '',
        ne: verse.neBy === 'AI translation' ? '' : verse.neBy ?? '', // no credit line on the image for the AI Nepali translation
      },
      themes,
    };
  })
  .filter((q): q is Quote => q !== null)
  .sort((a, b) => a.c - b.c || a.v - b.v);

// Only themes that have at least three verses, in the order above.
export const themes: Theme[] = [
  { id: 'all', label: 'Surprise me' },
  { id: 'loved', label: 'Most loved' },
  ...Object.entries(GUIDE_THEMES)
    .map(([guide, label]) => ({ id: guide, label, guide, n: quotes.filter((q) => q.themes.includes(guide)).length }))
    .filter((t) => t.n >= 3)
    .map(({ id, label, guide }) => ({ id, label, guide })),
];
