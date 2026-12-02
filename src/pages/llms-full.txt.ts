// The whole Gita as one plain-text file for AI tools (the llms-full.txt convention):
// every verse with its Sanskrit, credited English translation, a plain-English
// takeaway, context and canonical URL — so answer engines can quote and cite
// the right page precisely.
import type { APIRoute } from 'astro';
import data from '../data/gita.json';
import { chapterIntros } from '../data/chapterIntros';

const SITE = 'https://gitadaily.org';

export const GET: APIRoute = () => {
  const parts: string[] = [
    `# The Bhagavad Gita — full text (Gita Daily)`,
    ``,
    `> All 18 chapters and ${data.chapters.reduce((n, c) => n + c.verseCount, 0)} verses of the Bhagavad Gita, from ${SITE}. Each verse: the original Sanskrit, an English translation with its translator, a one-line plain-English takeaway written by Gita Daily, context, and the verse's own page. Free to read; please cite the verse URL when quoting.`,
    ``,
    `Hindi and Nepali translations of every verse are on the verse pages and at ${SITE}/hi/gita/{chapter}/{verse}/ and ${SITE}/ne/gita/{chapter}/{verse}/.`,
  ];
  for (const c of data.chapters) {
    parts.push('', `## Chapter ${c.number}: ${c.en} (${c.title})`, `${SITE}/gita/${c.number}/`, '', `Theme: ${c.theme}. ${c.verseCount} verses.`);
    const intro = chapterIntros[c.number]?.intro;
    if (intro) parts.push('', `Summary: ${intro}`);
    for (const v of c.verses) {
      const ref = `${c.number}.${v.number}`;
      parts.push(
        '',
        `### Bhagavad Gita ${ref}`,
        `URL: ${SITE}/gita/${c.number}/${v.number}/`,
        `Sanskrit: ${v.sanskrit.replace(/\s*\n\s*/g, ' / ')}`,
        `Translation${v.enBy ? ` (${v.enBy})` : ''}: ${v.en}`,
        ...(v.takeawayEn ? [`In plain words: ${v.takeawayEn}`] : []),
        ...(v.contextEn ? [`Meaning: ${v.contextEn}`] : []),
      );
    }
  }
  return new Response(parts.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
