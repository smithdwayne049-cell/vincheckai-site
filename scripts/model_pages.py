"""English "<make> <model> recalls and common problems" pages built from NHTSA data (data/models/*.json).

Needs the built site (decode.html is the page shell) and data from scripts/model_data.py.
Safe to run again: pages are rewritten, footer link and sitemap entries are not duplicated.

    python scripts/model_pages.py
"""
import html
import json
import re
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import repair_pages as rp  # noqa: E402  (reuses the site shell helpers)

ROOT = rp.ROOT
SITE = rp.SITE
PLAY = rp.PLAY
HUB = 'recalls-by-model.html'
TODAY = '2026-12-02'
esc = html.escape
NHTSA_VIN = 'https://www.nhtsa.gov/recalls'


def page_name(slug):
    return f'{slug}-recalls-and-problems.html'


def top_level(name):
    return name.split(':')[0].strip().capitalize()


def nice(n):
    return f'{n:,}'


def load(folder='models'):
    models = []
    for path in sorted((ROOT / 'data' / folder).glob('*.json')):
        d = json.loads(path.read_text(encoding='utf-8'))
        years = [y for y in d['years'] if y['complaints'] or y['recalls']]
        if not years:
            continue
        camp = {}
        for y in years:
            for r in y['recalls']:
                c = camp.setdefault(r['id'], dict(r, years=[]))
                c['years'].append(y['year'])
        comps = {}
        for y in years:
            for k, v in y['components'].items():
                comps[top_level(k)] = comps.get(top_level(k), 0) + v
        d.update(years=years, campaigns=camp, comps=comps,
                 total_complaints=sum(y['complaints'] for y in years),
                 first=years[0]['year'], last=years[-1]['year'])
        models.append(d)
    return models


def parse_date(s):
    for fmt in ('%d/%m/%Y', '%m/%d/%Y'):
        try:
            return datetime.strptime(s, fmt)
        except ValueError:
            pass
    return datetime(2000, 1, 1)


def short(text, n=260):
    text = ' '.join((text or '').split())
    if len(text) <= n:
        return text
    cut = text[:n].rsplit(' ', 1)[0].rstrip(',;:')
    return cut + '…'


def build_page(m, models, head, header, footer):
    name = f"{m['make']} {m['model']}"
    file = page_name(m['slug'])
    span = f"{m['first']}–{m['last']}"
    n_camp = len(m['campaigns'])
    total = m['total_complaints']
    comps = sorted(((c, n) for c, n in m['comps'].items() if not c.lower().startswith('unknown')), key=lambda kv: -kv[1])
    top_comp, top_n = comps[0]
    worst = max(m['years'], key=lambda y: y['complaints'])
    most_recalled = max(m['years'], key=lambda y: len({r['id'] for r in y['recalls']}))
    crashes = sum(y['crashes'] for y in m['years'])
    fires = sum(y['fires'] for y in m['years'])
    injuries = sum(y['injuries'] for y in m['years'])
    deaths = sum(y['deaths'] for y in m['years'])

    title = f'{name} Recalls and Common Problems ({span})'
    desc = (f"NHTSA lists {n_camp} safety recalls and {nice(total)} owner complaints for the {span} {name}. "
            f"Most reported: {top_comp.lower()}. See each model year and what to check before you buy.")
    answer = (f"For the {span} {name}, NHTSA has {n_camp} recall campaigns and {nice(total)} owner complaints on file. "
              f"The most reported problem area is {top_comp.lower()} ({nice(top_n)} mentions). "
              f"The {worst['year']} model year has the most complaints ({nice(worst['complaints'])}).")

    faq = [
        (f'Does the {name} have recalls?',
         f'Yes. NHTSA lists {n_camp} recall campaigns for the {span} {name}. The {most_recalled["year"]} model year has the most '
         f'({len({r["id"] for r in most_recalled["recalls"]})}). Whether one applies to a specific car depends on its VIN and on whether the '
         f'repair was already done, so always check the VIN.'),
        (f'What are the most common {name} problems?',
         'By number of owner complaints filed with NHTSA: ' + ', '.join(f'{c.lower()} ({nice(n)})' for c, n in comps[:4]) +
         '. These are reports from owners, not confirmed failure rates.'),
        (f'Which {name} year has the most complaints?',
         f'The {worst["year"]} model year, with {nice(worst["complaints"])} complaints filed with NHTSA. Older cars have had more time to '
         f'collect reports, and popular models collect more, so compare years with that in mind.'),
        (f'How do I check if a specific {name} has an open recall?',
         'Enter the 17-character VIN on the NHTSA recall lookup, or scan it in Vin AI, which shows the recalls and complaints that apply to that vehicle before you pay.'),
    ]

    rows = ''
    for y in m['years']:
        uniq = len({r['id'] for r in y['recalls']})
        cls = ' class="total"' if y is worst else ''
        rows += (f'<tr{cls}><th scope="row">{y["year"]}</th><td>{uniq}</td><td>{nice(y["complaints"])}</td>'
                 f'<td>{y["crashes"]}</td><td>{y["fires"]}</td><td>{y["injuries"]}</td></tr>')

    comp_items = ''.join(f'<li>{esc(c)}: {nice(n)} mentions ({round(n * 100 / total)}% of complaints)</li>' for c, n in comps[:6])

    recent = sorted(m['campaigns'].values(), key=lambda r: parse_date(r['date']), reverse=True)[:6]
    recall_items = ''
    for r in recent:
        yrs = sorted(set(r['years']))
        yr_txt = str(yrs[0]) if len(yrs) == 1 else f'{yrs[0]}–{yrs[-1]}'
        recall_items += (f'<li><strong>{esc(top_level(r["component"]))}</strong> ({yr_txt}): {esc(short(r["consequence"]))} '
                         f'<a href="{NHTSA_VIN}?nhtsaId={esc(r["id"], quote=True)}" rel="nofollow noopener" target="_blank">NHTSA {esc(r["id"])}</a></li>')

    same_make = [o for o in models if o['make'] == m['make'] and o['slug'] != m['slug']]
    others = [o for o in models if o['slug'] != m['slug']]
    i = next(k for k, o in enumerate(others) if o['make'] > m['make']) if any(o['make'] > m['make'] for o in others) else 0
    related = (same_make + others[i:] + others[:i])[:4]

    schemas = [
        {'@context': 'https://schema.org', '@type': 'Article', 'headline': title, 'description': desc, 'inLanguage': 'en',
         'dateModified': TODAY, 'mainEntityOfPage': rp.url('en', file),
         'author': {'@type': 'Organization', 'name': 'Vin AI', 'url': SITE},
         'publisher': {'@type': 'Organization', 'name': 'Vin AI', 'logo': {'@type': 'ImageObject', 'url': SITE + 'assets/icon.png'}}},
        {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]},
        {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': rp.url('en', '')},
            {'@type': 'ListItem', 'position': 2, 'name': 'Recalls by model', 'item': rp.url('en', HUB)},
            {'@type': 'ListItem', 'position': 3, 'name': f'{name} recalls', 'item': rp.url('en', file)}]},
    ]

    body = (
        f'<nav class="crumbs" aria-label="breadcrumb"><a href="./">Home</a><span aria-hidden="true">/</span><a href="{HUB}">Recalls by model</a></nav>'
        f'<div class="tool-heading"><h1>{esc(name)} recalls and common problems ({span})</h1><p class="repair-answer">{esc(answer)}</p></div>'
        f'<div class="repair-total"><span>Recall campaigns, {span}</span><strong>{n_camp}</strong></div>'
        f'<table class="repair-table"><thead><tr><th scope="col">Model year</th><th scope="col">Recalls</th><th scope="col">Complaints</th>'
        f'<th scope="col">Crashes reported</th><th scope="col">Fires reported</th><th scope="col">Injuries reported</th></tr></thead><tbody>{rows}</tbody></table>'
        f'<p class="micro">Source: NHTSA recalls and owner complaints, retrieved {m["fetched"]}. Complaints are unverified reports from owners. '
        f'Popular models and older cars collect more of them, so these counts are not failure rates. '
        f'Across these years: {nice(crashes)} complaints mention a crash, {nice(fires)} a fire, {nice(injuries)} injuries and {nice(deaths)} deaths.</p>'
        f'<section class="pricing-explainer"><h2>Most reported problem areas</h2><ul>{comp_items}</ul></section>'
        f'<section class="pricing-explainer"><h2>Recent {esc(name)} recalls to check</h2><ul>{recall_items}</ul>'
        f'<p class="micro">Wording is from NHTSA. Whether a recall applies to one car depends on its VIN.</p></section>'
        f'<section class="repair-cta"><h2>Check a specific {esc(name)} before you pay</h2>'
        f'<p>Enter the VIN in Vin AI to see the recalls and complaints for that exact car, plus an AI summary of what to ask the seller. The first decode is free.</p>'
        f'<a class="play" href="{PLAY}&amp;hl=en">Get Vin AI on Google Play <span aria-hidden="true">↗</span></a></section>'
        f'<section class="pricing-explainer"><h2>FAQ</h2>{"".join("<details><summary>" + esc(q) + "</summary><p>" + esc(a) + "</p></details>" for q, a in faq)}</section>'
        f'<p class="micro repair-sources">Sources: <a href="https://www.nhtsa.gov/recalls" rel="nofollow noopener" target="_blank">NHTSA recalls</a>, '
        f'<a href="https://www.nhtsa.gov/vehicle-safety/complaints" rel="nofollow noopener" target="_blank">NHTSA complaints</a></p>'
        f'<section class="pricing-explainer"><h2>Related recall guides</h2><ul class="repair-links">'
        + ''.join(f'<li><a href="{page_name(o["slug"])}">{esc(o["make"])} {esc(o["model"])} recalls and problems</a></li>' for o in related)
        + f'<li><a href="{HUB}">All models</a></li></ul></section>'
    )
    page = rp.make_head(head, 'en', file, title, desc, ['en'], schemas) + rp.make_header(header, file, ['en']) \
        + '<main id="main" class="tool-page wrap search-page repair-page">' + body + '</main>' + footer
    (ROOT / file).write_text(page, encoding='utf-8')


def build_hub(models, head, header, footer):
    makes = {}
    for m in models:
        makes.setdefault(m['make'], []).append(m)
    sections = ''
    for make in sorted(makes):
        items = ''.join(
            f'<li><a href="{page_name(m["slug"])}"><span>{esc(m["make"])} {esc(m["model"])}</span>'
            f'<strong>{len(m["campaigns"])} recalls</strong></a></li>' for m in sorted(makes[make], key=lambda x: x['model']))
        sections += f'<h2>{esc(make)}</h2><ul class="repair-hub">{items}</ul>'
    title = 'Recalls and Common Problems by Car Model'
    desc = 'Recall counts, owner complaints and the most reported problems for popular used cars (2012–2020), from NHTSA data. Check before you buy.'
    schemas = [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': rp.url('en', '')},
        {'@type': 'ListItem', 'position': 2, 'name': 'Recalls by model', 'item': rp.url('en', HUB)}]}]
    body = (f'<div class="tool-heading"><h1>Recalls and common problems by model</h1>'
            f'<p>Popular used cars from 2012 to 2020: how many recalls NHTSA lists, how many owner complaints were filed and which parts are reported most. '
            f'Pick a model to see each model year.</p></div>{sections}'
            f'<section class="repair-cta"><h2>Have the VIN of a car you want to buy?</h2>'
            f'<p>Vin AI shows the recalls and complaints for that exact car and what to ask the seller. The first decode is free.</p>'
            f'<a class="play" href="{PLAY}&amp;hl=en">Get Vin AI on Google Play <span aria-hidden="true">↗</span></a></section>')
    page = rp.make_head(head, 'en', HUB, title, desc, ['en'], schemas) + rp.make_header(header, HUB, ['en']) \
        + '<main id="main" class="tool-page wrap search-page repair-page">' + body + '</main>' + footer
    (ROOT / HUB).write_text(page, encoding='utf-8')


def footer_link():
    link = f'<a class="models-hub-link" href="{HUB}">Recalls by model</a>'
    for path in ROOT.glob('*.html'):
        text = path.read_text(encoding='utf-8')
        if 'models-hub-link' in text or '<nav class="brand-decoder-links"' not in text:
            continue
        text = re.sub(r'(<nav class="brand-decoder-links".*?)(</nav>)', lambda m: m[1] + link + m[2], text, count=1, flags=re.S)
        path.write_text(text, encoding='utf-8')


def sitemap(models):
    path = ROOT / 'sitemap.xml'
    text = path.read_text(encoding='utf-8')
    files = [HUB] + [page_name(m['slug']) for m in models]
    entries = re.findall(r'<url>.*?</url>', text, flags=re.S)
    keep = [e for e in entries if not any('<loc>' + SITE + f + '</loc>' in e for f in files)]
    new = [f'<url><loc>{SITE}{f}</loc><lastmod>{TODAY}</lastmod></url>' for f in files]
    start = text[:text.index('<url>')]
    path.write_text(start + ''.join(keep + new) + '</urlset>', encoding='utf-8')
    return len(keep) + len(new)


def main():
    models = load()
    head, header, footer = rp.shell('en')
    for m in models:
        build_page(m, models, head, header, footer)
    build_hub(models, head, header, footer)
    footer_link()
    print('model pages:', len(models), '| sitemap urls:', sitemap(models))


if __name__ == '__main__':
    main()
