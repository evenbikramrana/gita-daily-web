// "More like this" on a verse page: three other verses worth reading next, from the quote
// generator's pool. Verses that share a guide (anger, grief, …) come first; most verses belong
// to no guide, so the rest are the closest key verses, same chapter first.
import { quotes, type Quote } from './quotes';
import { verseGuides } from './verseGuides';

export function relatedVerses(ref: string, count = 3): Quote[] {
  const [c, v] = ref.split('.').map(Number);
  const mine = verseGuides[ref] ?? [];
  const shared = (q: Quote) => q.themes.filter((t) => mine.includes(t)).length;
  return quotes
    .filter((q) => q.ref !== ref)
    .sort((a, b) => shared(b) - shared(a) || Math.abs(a.c - c) - Math.abs(b.c - c) || Math.abs(a.v - v) - Math.abs(b.v - v))
    .slice(0, count);
}
