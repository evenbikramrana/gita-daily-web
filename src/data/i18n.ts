// Interface text for the Hindi (/hi/…) and Nepali (/ne/…) reading pages.
// Each of those pages is a real page in its own language, with hreflang links to
// the English page and the other language, so Google can show the right one to
// people searching in Hindi or Nepali ("गीता 2.47 हिंदी अर्थ").

// Meta descriptions: use the longest tail that keeps the text within 160 characters.
const fit = (head: string, tails: string[]) => tails.map((t) => head + t).find((d) => d.length <= 160) ?? head + tails[tails.length - 1];

export type Lang = 'hi' | 'ne';
export const LANGS: Lang[] = ['hi', 'ne'];

type Strings = {
  langName: string;
  gita: string; // "भगवद गीता"
  home: string;
  readGita: string; // breadcrumb label for the language hub
  hubHref: string; // the language's landing page
  chapter: (n: number | string) => string;
  verse: (ref: string) => string;
  verses: string; // "श्लोक"
  verseTitle: (ref: string) => string;
  verseDesc: (ref: string, take: string) => string;
  chapterTitle: (n: number, name: string, count: number) => string;
  chapterDesc: (n: number, name: string, theme: string) => string;
  summary: (n: number) => string;
  keyVerses: string;
  allVerses: (n: number) => string;
  inPlainWords: string;
  translation: string;
  meaningQ: (ref: string) => string;
  translator: (by: string) => string;
  aiNote: string;
  readEnglish: string;
  otherLang: { label: string; code: Lang };
  prev: string;
  next: string;
  appTitle: string;
  appSub: string;
  appBtn: string;
  minutes: (n: number) => string;
};

export const t: Record<Lang, Strings> = {
  hi: {
    langName: 'हिंदी',
    gita: 'भगवद गीता',
    home: 'होम',
    readGita: 'गीता हिंदी में',
    hubHref: 'gita/hindi/',
    chapter: (n) => `अध्याय ${n}`,
    verse: (ref) => `श्लोक ${ref}`,
    verses: 'श्लोक',
    verseTitle: (ref) => `भगवद गीता ${ref} का अर्थ हिंदी में – श्लोक और अनुवाद`,
    verseDesc: (ref, take) => fit(`भगवद गीता अध्याय ${ref.split('.')[0]} श्लोक ${ref.split('.')[1]}: ${take}`, [' मूल संस्कृत श्लोक, हिंदी अनुवाद और सरल अर्थ — मुफ़्त पढ़ें।', ' संस्कृत श्लोक और हिंदी अर्थ।', '']),
    chapterTitle: (n, name, count) => `भगवद गीता अध्याय ${n} (${name}) हिंदी में – सारांश और सभी ${count} श्लोक`,
    chapterDesc: (n, name, theme) => fit(`श्रीमद्भगवद्गीता अध्याय ${n} — ${name}: ${theme}।`, [' अध्याय का सारांश, मुख्य श्लोक और हर श्लोक का संस्कृत पाठ हिंदी अनुवाद के साथ। मुफ़्त पढ़ें।', ' अध्याय का सारांश, मुख्य श्लोक और हर श्लोक हिंदी अर्थ के साथ। मुफ़्त पढ़ें।', ' सारांश और हर श्लोक हिंदी अर्थ के साथ। मुफ़्त पढ़ें।', ' सारांश और सभी श्लोक हिंदी में।']),
    summary: (n) => `अध्याय ${n} का सारांश`,
    keyVerses: 'इस अध्याय के मुख्य श्लोक',
    allVerses: (n) => `अध्याय ${n} के सभी श्लोक`,
    inPlainWords: 'सरल शब्दों में',
    translation: 'हिंदी अनुवाद',
    meaningQ: (ref) => `भगवद गीता ${ref} का अर्थ क्या है?`,
    translator: (by) => `अनुवाद: ${by}`,
    aiNote: 'सारांश AI की सहायता से अनूदित',
    readEnglish: 'Read in English',
    otherLang: { label: 'नेपालीमा पढ्नुहोस्', code: 'ne' },
    prev: 'पिछला',
    next: 'अगला',
    appTitle: 'हर सुबह एक श्लोक, आपके मन के अनुसार',
    appSub: 'Gita Daily ऐप रोज़ एक श्लोक भेजता है, आपकी स्ट्रीक संभालता है और पसंदीदा श्लोक सहेजता है। मुफ़्त।',
    appBtn: 'मुफ़्त ऐप डाउनलोड करें',
    minutes: (n) => `~${n} मिनट`,
  },
  ne: {
    langName: 'नेपाली',
    gita: 'भगवद् गीता',
    home: 'गृहपृष्ठ',
    readGita: 'गीता नेपालीमा',
    hubHref: 'guides/bhagavad-gita-in-nepali/',
    chapter: (n) => `अध्याय ${n}`,
    verse: (ref) => `श्लोक ${ref}`,
    verses: 'श्लोक',
    verseTitle: (ref) => `भगवद् गीता ${ref} को अर्थ नेपालीमा – श्लोक र अनुवाद`,
    verseDesc: (ref, take) => fit(`भगवद् गीता अध्याय ${ref.split('.')[0]} श्लोक ${ref.split('.')[1]}: ${take}`, [' मूल संस्कृत श्लोक, नेपाली अनुवाद र सरल अर्थ — निःशुल्क पढ्नुहोस्।', ' संस्कृत श्लोक र नेपाली अर्थ।', '']),
    chapterTitle: (n, name, count) => `भगवद् गीता अध्याय ${n} (${name}) नेपालीमा – सारांश र सबै ${count} श्लोक`,
    chapterDesc: (n, name, theme) => fit(`श्रीमद्भगवद्गीता अध्याय ${n} — ${name}: ${theme}।`, [' अध्यायको सारांश, मुख्य श्लोक र हरेक श्लोकको संस्कृत पाठ नेपाली अनुवादसहित। निःशुल्क पढ्नुहोस्।', ' अध्यायको सारांश, मुख्य श्लोक र हरेक श्लोक नेपाली अर्थसहित। निःशुल्क पढ्नुहोस्।', ' सारांश र हरेक श्लोक नेपाली अर्थसहित।', ' सारांश र सबै श्लोक नेपालीमा।']),
    summary: (n) => `अध्याय ${n} को सारांश`,
    keyVerses: 'यस अध्यायका मुख्य श्लोक',
    allVerses: (n) => `अध्याय ${n} का सबै श्लोक`,
    inPlainWords: 'सरल शब्दमा',
    translation: 'नेपाली अनुवाद',
    meaningQ: (ref) => `भगवद् गीता ${ref} को अर्थ के हो?`,
    translator: (by) => (by === 'AI translation' ? 'AI को सहायताले गरिएको अनुवाद' : `अनुवाद: ${by}`),
    aiNote: 'सारांश AI को सहायताले अनुवाद गरिएको',
    readEnglish: 'Read in English',
    otherLang: { label: 'हिंदी में पढ़ें', code: 'hi' },
    prev: 'अघिल्लो',
    next: 'अर्को',
    appTitle: 'हरेक बिहान एउटा श्लोक, तपाईंको मन अनुसार',
    appSub: 'Gita Daily एपले दिनहुँ एउटा श्लोक पठाउँछ, तपाईंको स्ट्रिक राख्छ र मनपर्ने श्लोक सुरक्षित गर्छ। निःशुल्क।',
    appBtn: 'निःशुल्क एप डाउनलोड गर्नुहोस्',
    minutes: (n) => `~${n} मिनेट`,
  },
};
