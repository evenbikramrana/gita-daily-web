// Builds the print HTML for the free Bhagavad Gita PDFs (public/pdf/*.pdf).
//
//   node scripts/pdf/build-html.mjs        → scripts/pdf/out/gita-en.html, gita-hi.html
//   python3 scripts/pdf/print.py           → public/pdf/*.pdf (needs Chrome + Playwright)
//
// What goes in, and why:
//  - English edition: the Sanskrit, Swami Sivananda's English translation (he died in 1963, so
//    in India it is in the public domain from 2024), and Gita Daily's own plain-words line and
//    meaning for every verse, plus our chapter introductions.
//  - Nepali edition: the Sanskrit, Gita Daily's own (AI-assisted) Nepali translation, and the
//    Nepali plain-words line and meaning.
//  - Hindi edition: the Sanskrit with Gita Daily's own Hindi plain-words line and meaning.
//    Swami Tejomayananda's Hindi translation (Chinmaya Mission) is NOT included: it is under
//    copyright, and the website shows it with credit but we don't redistribute it as a file.
// Regenerate whenever the verse data changes.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import QRCode from 'qrcode';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const require = createRequire(import.meta.url);
const data = JSON.parse(readFileSync(join(root, 'src/data/gita.json'), 'utf8'));

// Story verses — the narrator setting the scene, armies and names, conch shells, Sanjaya's asides.
// Read straight through in a book, a life lesson on each of these feels forced, so the PDF shows
// only their meaning. (The app shows verses one at a time, so it keeps the line for every verse.)
const range = (c, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${c}.${a + i}`);
const STORY = new Set([
  ...range(1, 2, 20), ...range(1, 24, 27), '1.47',
  '2.1', '2.9', '2.10',
  ...range(11, 9, 14), '11.35', '11.50',
  ...range(18, 74, 77),
]);

// The chapter intros are TypeScript modules; pull the strings out without a TS toolchain.
const introsTs = readFileSync(join(root, 'src/data/chapterIntros.ts'), 'utf8');
const introsI18nTs = readFileSync(join(root, 'src/data/chapterIntrosI18n.ts'), 'utf8');
function introEn(n) {
  const m = introsTs.match(new RegExp(`\\n  ${n}: \\{\\s*intro:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
  return m ? JSON.parse(`"${m[1]}"`) : '';
}
function introHi(n, lang = 'hi') {
  const block = introsI18nTs.split(new RegExp(`\\n  ${n}: \\{`))[1] || '';
  const hi = block.split(new RegExp(`\\n    ${lang}: \\{`))[1] || '';
  const m = hi.match(/intro:\s*(["'`])((?:\\.|(?!\1)[\s\S])*)\1/);
  return m ? m[2].replace(/\\(.)/g, '$1') : '';
}
function themeHi(n, lang = 'hi') {
  const block = introsI18nTs.split(new RegExp(`\\n  ${n}: \\{`))[1] || '';
  const hi = block.split(new RegExp(`\\n    ${lang}: \\{`))[1] || '';
  const m = hi.match(/theme:\s*(["'`])((?:\\.|(?!\1)[\s\S])*)\1/);
  return m ? m[2] : '';
}

const font = (pkg, file) => pathToFileURL(require.resolve(`@fontsource/${pkg}/files/${file}`)).href;
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const sa = (s) => esc(s).replace(/\s*\|\|\s*/g, ' ॥ ').replace(/\s*\|\s*/g, ' । ').replace(/\n/g, '<br>');
// QR codes in the PDF point to Google Play tagged utm_source=pdf, so Play Console's acquisition
// report shows installs that came from the PDF (it travels on WhatsApp, away from the site).
const playPdf = (lang) => `https://play.google.com/store/apps/details?id=org.gitadaily.app&utm_source=pdf&utm_campaign=pdf-${lang}`;
const qrFor = {};
for (const l of ['en', 'hi', 'ne']) qrFor[l] = await QRCode.toString(playPdf(l), { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: '#1d1a2e', light: '#ffffff' } });

const LOTUS = `<svg viewBox="0 0 100 100" width="120" height="120"><path d="M50 78 C36 60 30 42 22 46 C26 64 38 74 50 78 Z" fill="#4E8F86"/><path d="M50 78 C64 60 70 42 78 46 C74 64 62 74 50 78 Z" fill="#4E8F86"/><path d="M50 78 C42 56 44 34 50 26 C56 34 58 56 50 78 Z" fill="#E5731F"/></svg>`;

const css = `
@font-face { font-family: 'Display'; src: url(${font('bricolage-grotesque', 'bricolage-grotesque-latin-600-normal.woff2')}); font-weight: 600; }
@font-face { font-family: 'Display'; src: url(${font('bricolage-grotesque', 'bricolage-grotesque-latin-800-normal.woff2')}); font-weight: 800; }
@font-face { font-family: 'Body'; src: url(${font('noto-serif', 'noto-serif-latin-400-normal.woff2')}); font-weight: 400; }
@font-face { font-family: 'Body'; src: url(${font('noto-serif', 'noto-serif-latin-400-italic.woff2')}); font-weight: 400; font-style: italic; }
@font-face { font-family: 'Body'; src: url(${font('noto-serif', 'noto-serif-latin-700-normal.woff2')}); font-weight: 700; }
@font-face { font-family: 'Deva'; src: url(${font('noto-serif-devanagari', 'noto-serif-devanagari-devanagari-400-normal.woff2')}); font-weight: 400; }
@font-face { font-family: 'Deva'; src: url(${font('noto-serif-devanagari', 'noto-serif-devanagari-devanagari-600-normal.woff2')}); font-weight: 600; }
@font-face { font-family: 'Deva'; src: url(${font('noto-serif-devanagari', 'noto-serif-devanagari-devanagari-700-normal.woff2')}); font-weight: 700; }
@font-face { font-family: 'DevaSans'; src: url(${font('noto-sans-devanagari', 'noto-sans-devanagari-devanagari-400-normal.woff2')}); font-weight: 400; }
@font-face { font-family: 'DevaSans'; src: url(${font('noto-sans-devanagari', 'noto-sans-devanagari-devanagari-600-normal.woff2')}); font-weight: 600; }
@page { size: A4; margin: 18mm 17mm 20mm; }
@page cover { margin: 0; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: 'Body', 'Deva', serif; font-size: 10.3pt; line-height: 1.55; color: #1d1a2e; }
h1, h2, h3, .disp { font-family: 'Display', 'DevaSans', sans-serif; letter-spacing: -0.01em; }
a { color: #c2410c; text-decoration: none; }
.cover { page: cover; height: 297mm; width: 210mm; padding: 30mm 22mm; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always;
  background: radial-gradient(90% 60% at 100% 0%, #ffd2a8, transparent 60%), radial-gradient(80% 50% at 0% 100%, #e3d8ff, transparent 60%), #fff8ef; }
.cover .k { font-family: 'Display'; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; font-size: 10pt; color: #c2410c; }
.cover h1 { font-size: 50pt; line-height: 1; margin: 10mm 0 6mm; font-weight: 800; letter-spacing: -0.03em; }
.cover .deva-t { font-family: 'Deva'; font-weight: 600; font-size: 24pt; color: #4E8F86; margin: 0; }
.cover .sub { font-size: 13pt; color: #4a4560; max-width: 140mm; margin-top: 8mm; }
.cover .foot { display: flex; justify-content: space-between; align-items: flex-end; font-family: 'Display'; font-weight: 600; }
.cover .foot .site { font-size: 16pt; color: #c2410c; font-weight: 800; }
.cover .foot .free { font-size: 10pt; color: #4a4560; }
.front { page-break-after: always; }
.front h2 { font-size: 20pt; margin: 0 0 4mm; }
.front p { margin: 0 0 3.2mm; }
.box { background: #fff2e2; border-radius: 6mm; padding: 6mm 7mm; margin: 6mm 0; display: flex; gap: 7mm; align-items: center; }
.box .qr { width: 32mm; height: 32mm; flex: none; background: #fff; border-radius: 3mm; padding: 2mm; }
.box .qr svg { width: 100%; height: 100%; }
.box h3 { margin: 0 0 2mm; font-size: 14pt; }
.box p { margin: 0; font-size: 9.6pt; }
.toc { columns: 2; column-gap: 10mm; padding: 0; list-style: none; margin: 4mm 0 0; }
.toc li { break-inside: avoid; margin: 0 0 2.4mm; font-size: 9.8pt; }
.toc li b { font-family: 'Display'; color: #c2410c; margin-right: 2mm; }
.toc li span { color: #6b6680; }
.chapter { page-break-before: always; }
.ch-head { border-bottom: 1.5pt solid #f0e2d0; padding-bottom: 5mm; margin-bottom: 6mm; }
.ch-head .num { font-family: 'Display'; font-weight: 800; font-size: 10pt; letter-spacing: .14em; text-transform: uppercase; color: #c2410c; }
.ch-head h2 { font-size: 26pt; margin: 2mm 0 1mm; line-height: 1.05; }
.ch-head .deva { font-family: 'Deva'; font-size: 15pt; color: #4E8F86; font-weight: 600; }
.ch-head .theme { color: #4a4560; font-style: italic; margin-top: 2mm; }
.intro { font-size: 10pt; color: #2e2a40; background: #fbf6ee; border-radius: 4mm; padding: 5mm 6mm; margin-bottom: 7mm; }
.intro .lab { display: block; font-family: 'Display', 'DevaSans'; font-weight: 800; font-size: 8pt; letter-spacing: .12em; text-transform: uppercase; color: #4E8F86; margin-bottom: 1.5mm; }
.v { break-inside: avoid; margin: 0 0 6.5mm; padding-left: 15mm; position: relative; }
.v .ref { position: absolute; left: 0; top: 0.4mm; font-family: 'Display'; font-weight: 800; font-size: 9.5pt; color: #c2410c; }
.v .sa { font-family: 'Deva'; font-size: 11pt; line-height: 1.75; color: #3d6f68; margin: 0 0 1.8mm; }
.v .tr { margin: 0 0 1.8mm; }
.v .by { font-size: 8pt; color: #8a8598; }
.v .take { font-family: 'Display', 'DevaSans'; font-weight: 600; font-size: 11pt; line-height: 1.4; margin: 0 0 1.4mm; }
.v .mean { font-size: 9.2pt; color: #4a4560; margin: 0; }
.hi .v .take, .hi .intro p, .hi .v .mean, .ne .v .take, .ne .intro p, .ne .v .mean, .v .tr.dv { font-family: 'DevaSans', 'Deva', sans-serif; }
.hi .v .take, .ne .v .take { font-weight: 600; font-size: 11.5pt; line-height: 1.6; }
.hi .v .mean, .ne .v .mean { font-size: 10pt; line-height: 1.75; }
.v .tr.dv { font-size: 10.5pt; line-height: 1.75; }
.end { page-break-before: always; text-align: center; padding-top: 50mm; }
.end h2 { font-size: 24pt; margin: 6mm 0 3mm; }
.end p { color: #4a4560; max-width: 130mm; margin: 0 auto 4mm; }
.end .box { text-align: left; max-width: 150mm; margin: 10mm auto; }
.ch-app { break-inside: avoid; display: flex; gap: 5mm; align-items: center; margin: 8mm 0 0; padding: 4mm 5mm; border: 1pt solid #f0e2d0; border-radius: 4mm; background: #fffaf3; }
.ch-app { color: inherit; text-decoration: none; }
.ch-app .tap { color: #c2410c; font-weight: 600; }
.box a.qr { display: block; }
.ch-app .qr { display: block; width: 22mm; height: 22mm; flex: none; background: #fff; padding: 1.5mm; border-radius: 2mm; }
.ch-app .qr svg { width: 100%; height: 100%; display: block; }
.ch-app b { display: block; font-family: 'Display', 'DevaSans', sans-serif; font-weight: 600; font-size: 10.5pt; line-height: 1.4; margin-bottom: 1mm; }
.ch-app span { font-size: 8.8pt; color: #4a4560; }
.hi .ch-app span, .ne .ch-app span { font-family: 'DevaSans', sans-serif; }
`;

function build(lang) {
  const hi = lang === 'hi' || lang === 'ne'; // Devanagari editions
  const t = lang === 'ne'
    ? {
        title: 'श्रीमद्भगवद्गीता',
        kicker: 'नेपाली अनुवाद र सरल अर्थसहित · सबै १८ अध्याय',
        sub: 'मूल संस्कृतका ७०१ श्लोक, हरेक श्लोकको नेपाली अनुवाद, सरल भाव र अर्थ — निःशुल्क, gitadaily.org बाट।',
        free: 'निःशुल्क ई-पुस्तक · बिक्रीका लागि होइन',
        aboutH: 'यस संस्करणबारे',
        about: [
          'यसमा श्रीमद्भगवद्गीताका सबै १८ अध्यायका ७०१ श्लोक मूल संस्कृतमा छन्। हरेक श्लोकसँग <b>नेपाली अनुवाद</b>, <b>“सरल शब्दमा”</b> एक पङ्क्ति र त्यसको <b>अर्थ</b> दिइएको छ।',
          'नेपाली अनुवाद, सरल पङ्क्ति र अर्थ Gita Daily ले AI को सहायताले, प्रामाणिक अनुवादहरूका आधारमा तयार गरेको हो। यो विद्वत्तापूर्ण टीका होइन — गीतासम्म पुग्ने एउटा सजिलो बाटो हो। कुनै त्रुटि देखे हामीलाई भन्नुहोस्: gitadaily.org/about',
        ],
        appH: 'हरेक बिहान एउटा श्लोक — Gita Daily एप',
        app: 'दिनहुँ एउटा श्लोक, तपाईंको मन अनुसार। स्ट्रिक, सुरक्षित श्लोक र AI साथी — निःशुल्क Android एप। QR स्क्यान गर्नुहोस्।',
        contents: 'विषयसूची',
        chapter: (n) => `अध्याय ${n}`,
        summary: 'अध्यायको सार',
        chAppH: (n) => `अध्याय ${n} सकियो? हरेक बिहान एउटा श्लोक, तपाईंको मन अनुसार — निःशुल्क Gita Daily एप।`,
        chApp: 'फोनमा पढ्दै हुनुहुन्छ? यहाँ थिच्नुहोस्। कम्प्युटरमा? QR स्क्यान गर्नुहोस्।',
        endH: 'तपाईंले पूरै गीता पढ्नुभयो 🙏',
        end: 'अब यसलाई दैनिक साथी बनाउनुहोस्। Gita Daily एपले हरेक बिहान तपाईंको मन अनुसार एउटा श्लोक पठाउँछ।',
      }
    : lang === 'hi'
    ? {
        title: 'श्रीमद्भगवद्गीता',
        kicker: 'सरल हिंदी अर्थ सहित · सभी 18 अध्याय',
        sub: 'मूल संस्कृत के 701 श्लोक, हर श्लोक का सरल हिंदी भाव और अर्थ — मुफ़्त, gitadaily.org की ओर से।',
        free: 'मुफ़्त ई-पुस्तक · बेचने के लिए नहीं',
        aboutH: 'इस संस्करण के बारे में',
        about: [
          'इसमें श्रीमद्भगवद्गीता के सभी 18 अध्यायों के 701 श्लोक मूल संस्कृत में हैं। हर श्लोक के साथ <b>“सरल शब्दों में”</b> एक पंक्ति और उसका <b>अर्थ</b> दिया गया है — जिसे Gita Daily ने AI की सहायता से, प्रामाणिक अनुवादों के आधार पर लिखा है। यह विद्वत्तापूर्ण टीका नहीं, बल्कि गीता तक पहुँचने का एक सरल रास्ता है।',
          'हर श्लोक का पूरा हिंदी अनुवाद (स्वामी तेजोमयानंद, चिन्मय मिशन) gitadaily.org पर मुफ़्त पढ़ा जा सकता है। कोई त्रुटि दिखे तो हमें बताएँ: gitadaily.org/about',
        ],
        appH: 'हर सुबह एक श्लोक — Gita Daily ऐप',
        app: 'रोज़ एक श्लोक, आपके मन के अनुसार। स्ट्रीक, सहेजे गए श्लोक और AI साथी — मुफ़्त Android ऐप। QR स्कैन करें।',
        contents: 'विषय-सूची',
        chapter: (n) => `अध्याय ${n}`,
        summary: 'अध्याय का सार',
        chAppH: (n) => `अध्याय ${n} पूरा हुआ? हर सुबह एक श्लोक, आपके मन के अनुसार — मुफ़्त Gita Daily ऐप।`,
        chApp: 'फ़ोन पर पढ़ रहे हैं? यहाँ टैप करें। कंप्यूटर पर? QR स्कैन करें।',
        endH: 'आपने पूरी गीता पढ़ ली 🙏',
        end: 'अब इसे रोज़ का साथी बनाइए। Gita Daily ऐप हर सुबह एक श्लोक भेजता है — आपके मन की स्थिति के अनुसार।',
      }
    : {
        title: 'The Bhagavad Gita',
        kicker: 'All 18 chapters · 701 verses',
        sub: 'The original Sanskrit with Swami Sivananda’s English translation, and every verse in plain words with its meaning — free, from gitadaily.org.',
        free: 'A free e-book · not for sale',
        aboutH: 'About this edition',
        about: [
          'This edition gives all 701 verses of the Bhagavad Gita in the original <b>Sanskrit</b>, with the English translation by <b>Swami Sivananda</b> (Divine Life Society).',
          'Under each verse, a short line <b>in plain words</b> and its <b>meaning</b> are written by Gita Daily with the help of AI, working from the translation. They are a gentle way in — not a scholarly commentary. When they and the translation seem to disagree, trust the translation.',
          'Each chapter opens with a short introduction to what happens in it and why it matters. Hindi and Nepali translations of every verse are free at gitadaily.org.',
        ],
        appH: 'A verse every morning — the Gita Daily app',
        app: 'One verse a day for how you feel, a reading streak, saved verses and an AI companion to talk a verse through. Free on Android — scan the code.',
        contents: 'Contents',
        chapter: (n) => `Chapter ${n}`,
        summary: 'About this chapter',
        chAppH: (n) => `Finished chapter ${n}? Get one verse each morning, chosen for how you feel — free in the Gita Daily app.`,
        chApp: 'Reading on your phone? Tap here. On a computer? Scan the code.',
        endH: 'You’ve read the whole Gita 🙏',
        end: 'Now make it a daily companion. The Gita Daily app brings one verse each morning, chosen for how you feel.',
      };

  const qr = qrFor[lang];
  const link = (where) => `https://play.google.com/store/apps/details?id=org.gitadaily.app&utm_source=pdf&utm_campaign=pdf-${lang}${where ? '-' + where : ''}`;
  const appBox = `<div class="box"><a class="qr" href="${link('')}">${qr}</a><div><h3>${t.appH}</h3><p>${t.app}</p><p style="margin-top:2mm"><a href="https://play.google.com/store/apps/details?id=org.gitadaily.app&utm_source=pdf&utm_campaign=pdf-${lang}">play.google.com → Gita Daily</a></p></div></div>`;

  let html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${t.title} — Gita Daily</title><style>${css}</style></head><body class="${lang}">`;
  html += `<section class="cover"><div><div class="k">${t.kicker}</div><h1>${t.title}</h1>${hi ? '' : '<p class="deva-t">श्रीमद्भगवद्गीता</p>'}<p class="sub">${t.sub}</p></div><div style="text-align:center">${LOTUS}</div><div class="foot"><span class="site">gitadaily.org</span><span class="free">${t.free}</span></div></section>`;
  html += `<section class="front"><h2>${t.aboutH}</h2>${t.about.map((p) => `<p>${p}</p>`).join('')}${appBox}<h2 style="margin-top:8mm">${t.contents}</h2><ol class="toc">${data.chapters
    .map((c) => `<li><b>${c.number}</b>${hi ? `${esc(c.title)}` : `${esc(c.en)} <span>· ${esc(c.title)}</span>`} <span>(${c.verseCount})</span></li>`)
    .join('')}</ol></section>`;

  for (const c of data.chapters) {
    const intro = hi ? introHi(c.number, lang) : introEn(c.number);
    const theme = hi ? themeHi(c.number, lang) || c.theme : c.theme;
    html += `<section class="chapter"><div class="ch-head"><div class="num">${t.chapter(c.number)}</div><h2>${hi ? esc(c.title) : esc(c.en)}</h2>${hi ? '' : `<div class="deva">${esc(c.title)}</div>`}<div class="theme">${esc(theme)}</div></div>`;
    if (intro) html += `<div class="intro"><span class="lab">${t.summary}</span><p style="margin:0">${esc(intro)}</p></div>`;
    for (const v of c.verses) {
      const ref = `${c.number}.${v.number}`;
      const take = !STORY.has(ref);
      html += `<div class="v"><span class="ref">${ref}</span><p class="sa">${sa(v.sanskrit)}</p>`;
      if (lang === 'ne') {
        if (v.ne) html += `<p class="tr dv">${esc(v.ne)}</p>`;
        if (take && v.takeawayNe) html += `<p class="take">${esc(v.takeawayNe)}</p>`;
        if (v.contextNe) html += `<p class="mean">${esc(v.contextNe)}</p>`;
      } else if (hi) {
        if (take && v.takeawayHi) html += `<p class="take">${esc(v.takeawayHi)}</p>`;
        if (v.contextHi) html += `<p class="mean">${esc(v.contextHi)}</p>`;
      } else {
        html += `<p class="tr">${esc(v.en)}</p>`;
        if (take && v.takeawayEn) html += `<p class="take">${esc(v.takeawayEn)}</p>`;
        if (v.contextEn) html += `<p class="mean">${esc(v.contextEn)}</p>`;
      }
      html += `</div>`;
    }
    // A small app strip at the end of every chapter: the PDF gets forwarded, so each copy carries the app.
    // Tappable: most people read the PDF on the same phone they would have to scan with.
    html += `<a class="ch-app" href="${link('chapter')}"><span class="qr">${qr}</span><span><b>${t.chAppH(c.number)}</b><span class="tap">${t.chApp}</span></span></a>`;
    html += `</section>`;
  }
  html += `<section class="end">${LOTUS}<h2>${t.endH}</h2><p>${t.end}</p>${appBox}<p class="disp" style="color:#c2410c;font-weight:800">gitadaily.org</p></section>`;
  html += `</body></html>`;
  return html;
}

const out = join(here, 'out');
mkdirSync(out, { recursive: true });
for (const lang of ['en', 'hi', 'ne']) writeFileSync(join(out, `gita-${lang}.html`), build(lang));
console.log('wrote', out);
