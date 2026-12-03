"""Print the Gita PDFs from the HTML built by build-html.mjs (needs Playwright, pypdf + Chrome).

    node scripts/pdf/build-html.mjs && python3 scripts/pdf/print.py
"""
import io, pathlib, sys
from pypdf import PdfReader, PdfWriter
from playwright.sync_api import sync_playwright

here = pathlib.Path(__file__).resolve().parent
out = here.parent.parent / 'public' / 'pdf'
out.mkdir(parents=True, exist_ok=True)
FOOT = {
    'en': 'The Bhagavad Gita · free from <span style="color:#c2410c">gitadaily.org</span>',
    'hi': 'श्रीमद्भगवद्गीता · मुफ़्त — <span style="color:#c2410c">gitadaily.org</span>',
    'ne': 'श्रीमद्भगवद्गीता · निःशुल्क — <span style="color:#c2410c">gitadaily.org</span>',
}
chrome = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': chrome} if chrome else {}), args=['--no-sandbox'])
    for lang, name in [('en', 'bhagavad-gita-english.pdf'), ('hi', 'bhagavad-gita-hindi.pdf'), ('ne', 'bhagavad-gita-nepali.pdf')]:
        pg = b.new_page()
        pg.goto((here / 'out' / f'gita-{lang}.html').as_uri(), wait_until='load')
        pg.evaluate('document.fonts.ready')
        common = dict(format='A4', print_background=True, prefer_css_page_size=True)
        # The cover has no footer; every other page gets the site name and a page number.
        cover = pg.pdf(**common, page_ranges='1')
        body = pg.pdf(
            **common, page_ranges='2-', display_header_footer=True, header_template='<span></span>',
            footer_template=f'<div style="width:100%;font-size:7.5px;color:#8a8598;padding:0 17mm;display:flex;justify-content:space-between;font-family:sans-serif"><span>{FOOT[lang]}</span><span class="pageNumber"></span></div>',
        )
        w = PdfWriter()
        for part in (cover, body):
            for page in PdfReader(io.BytesIO(part)).pages:
                w.add_page(page)
        w.add_metadata({'/Title': {'en': 'The Bhagavad Gita — Gita Daily', 'hi': 'श्रीमद्भगवद्गीता (हिंदी) — Gita Daily', 'ne': 'श्रीमद्भगवद्गीता (नेपाली) — Gita Daily'}[lang], '/Author': 'Gita Daily (gitadaily.org)'})
        with open(out / name, 'wb') as f:
            w.write(f)
        print('wrote', out / name)
    b.close()
