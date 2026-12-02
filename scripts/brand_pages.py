"""English VIN decoder pages for brands added after Revision 9 (Hyundai, Lexus, Cadillac, Dodge).

Run after scripts/model_data.py and scripts/model_pages.py; safe to run again.
Maker codes were checked against NHTSA vPIC DecodeWMI on 2026-12-02.
If build.py rebuilds the site, run model_pages.py and this script again.

    python scripts/brand_pages.py
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import model_pages as mp  # noqa: E402

rp, ROOT, esc = mp.rp, mp.ROOT, mp.esc

BRANDS = {
    'Hyundai': {
        'codes': [('KMH', 'passenger cars built by Hyundai Motor Co (also used by Genesis)'),
                  ('KM8', 'SUVs and crossovers built by Hyundai Motor Co'),
                  ('5NP', 'US-assembled passenger cars'),
                  ('5NM', 'SUVs and crossovers built in Alabama (also used by Genesis)')],
        'tip': 'The same model can be built in Korea or in the United States, so two similar Hyundais may start with different codes. The first three characters show which maker code your car carries.',
    },
    'Lexus': {
        'codes': [('JTH', 'passenger cars built by Toyota in Japan'),
                  ('JTJ', 'SUVs and crossovers built by Toyota in Japan'),
                  ('2T2', 'SUVs and crossovers built by Toyota in Canada'),
                  ('58A', 'passenger cars built by Toyota in Kentucky')],
        'tip': 'Lexus is made by Toyota, so the manufacturer in the decoded result is a Toyota company. A Lexus RX can come from Japan or Canada; the VIN shows which.',
    },
    'Cadillac': {
        'codes': [('1G6', 'passenger cars built by General Motors in the US'),
                  ('1GY', 'SUVs and crossovers built by General Motors in the US')],
        'tip': 'Trim names on used Cadillac listings are easy to get wrong. Compare the decoded model, engine and drive type with what the seller advertises.',
    },
    'Dodge': {
        'codes': [('2C3', 'passenger cars built in Canada (shared with other brands of the same maker)'),
                  ('2C4', 'multipurpose vehicles built in Canada (shared with other brands)'),
                  ('1C4', 'multipurpose vehicles built in the US (shared with other brands)'),
                  ('1B3', 'older US-built Dodge passenger cars'),
                  ('2B3', 'older Canada-built Dodge passenger cars')],
        'tip': 'Performance versions of the Charger look alike and sell for very different prices. Check the decoded engine against the badge before you pay for it.',
    },
}


def page_name(brand):
    return brand.lower() + '-vin-decoder.html'


def title_of(brand):
    return f'{brand} VIN Decoder: Specs by VIN'


def section(title, inner):
    return f'<section class="pricing-explainer"><h2>{esc(title)}</h2>{inner}</section>'


def build(brand, info, models, head, header, footer, form):
    file, title = page_name(brand), title_of(brand)
    mine = sorted((m for m in models if m['make'] == brand), key=lambda m: m['model'])
    desc = (f'Decode a {brand} VIN and see available specifications from NHTSA. Where to find the VIN, '
            f'what the first three characters mean and which {brand} recalls to check before you buy.')
    faq = [
        (f'Is this {brand} VIN decoder free?',
         'Yes. Basic VIN decoding on this page is free. It shows available vehicle specifications from NHTSA vPIC.'),
        (f'What if my {brand} VIN returns no specifications?',
         'Check the VIN on the car and try again. Coverage varies, especially for cars not sold in the US.'),
        (f'Does the VIN decoder show {brand} accident history?',
         'No. It shows how the car was built. It does not show accidents, mileage or past owners.'),
    ]
    codes = '<ul>' + ''.join(f'<li><strong>{c}</strong>: {esc(t)}</li>' for c, t in info['codes']) + '</ul>'
    guides = '<ul class="repair-links">' + ''.join(
        f'<li><a href="{mp.page_name(m["slug"])}">{esc(brand)} {esc(m["model"])}: {len(m["campaigns"])} recall campaigns, '
        f'{mp.nice(m["total_complaints"])} owner complaints ({m["first"]}–{m["last"]})</a></li>' for m in mine
    ) + '</ul><p class="micro">Source: NHTSA. Complaints are unverified owner reports, not failure rates.</p>'
    schemas = [
        {'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'description': desc},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': rp.url('en', '')},
            {'@type': 'ListItem', 'position': 2, 'name': title, 'item': rp.url('en', file)}]},
    ]
    body = (
        f'<div class="tool-heading"><h1>{esc(brand)} VIN decoder</h1><p>Enter the 17-character VIN of a {esc(brand)} '
        f'to check available basic specifications from NHTSA before you buy.</p></div>' + form
        + section(f'{brand} maker codes: the first 3 characters', codes + f'<p>{esc(info["tip"])}</p>'
                  '<p class="micro">Codes checked in NHTSA vPIC. Other codes exist; rules differ by market.</p>')
        + section(f'Where to find the VIN on a {brand}',
                  '<p>Look at the bottom-left of the windshield on the driver side, or the sticker on the driver door jamb. '
                  'It is also on registration, title and insurance papers. Compare them with the number on the car.</p>')
        + section(f'{brand} recall guides', guides)
        + f'<section class="repair-cta"><h2>Looking at a specific {esc(brand)}?</h2><p>Enter its VIN in Vin AI to see recalls, '
          f'owner complaints and an AI summary of what to ask the seller. The first decode is free; data availability varies.</p>'
          f'<a class="play" href="{mp.PLAY}&amp;hl=en">Get Vin AI on Google Play <span aria-hidden="true">↗</span></a></section>'
        + section('FAQ', ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>' for q, a in faq))
    )
    end = footer.replace('</body>', '<script src="decoder.js" defer></script></body>') if 'decoder.js' not in footer else footer
    page = (rp.make_head(head, 'en', file, title, desc, ['en'], schemas) + rp.make_header(header, file, ['en'])
            + '<main id="main" class="tool-page wrap search-page">' + body + '</main>' + end)
    (ROOT / file).write_text(page, encoding='utf-8')


def footer_links():
    marker = '<a href="vin-check-no-subscription.html">'
    for path in ROOT.glob('*.html'):
        text = path.read_text(encoding='utf-8')
        nav = re.search(r'<nav class="brand-decoder-links".*?</nav>', text, re.S)
        if not nav:
            continue
        new = ''.join(f'<a href="{page_name(b)}">{title_of(b)}</a>' for b in BRANDS
                      if f'href="{page_name(b)}"' not in nav[0])
        if new:
            path.write_text(text.replace(nav[0], nav[0].replace(marker, new + marker, 1)), encoding='utf-8')


def sitemap():
    path = ROOT / 'sitemap.xml'
    text = path.read_text(encoding='utf-8')
    new = ''.join(f'<url><loc>{rp.SITE}{page_name(b)}</loc><lastmod>{mp.TODAY}</lastmod></url>' for b in BRANDS
                  if f'<loc>{rp.SITE}{page_name(b)}</loc>' not in text)
    path.write_text(text.replace('</urlset>', new + '</urlset>'), encoding='utf-8')


def main():
    models = mp.load()
    head, header, footer = rp.shell('en')
    form = re.search(r'<section class="vin-decoder".*?</section>',
                     (ROOT / 'decode.html').read_text(encoding='utf-8'), re.S)[0]
    for brand, info in BRANDS.items():
        build(brand, info, models, head, header, footer, form)
    footer_links()
    sitemap()
    print('brand pages:', len(BRANDS))


if __name__ == '__main__':
    main()
