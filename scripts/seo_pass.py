"""SEO pass (2026-11-30): add BreadcrumbList JSON-LD to pages that lack it, and fix privacy.html head.
Idempotent. Run from the site root: python scripts/seo_pass.py
"""
import glob, json, os, re

SITE = 'https://vincheckai.com/'
SKIP = ('node_modules', 'qa', 'portfolio')


def url_of(path):
    return SITE + (path[:-10] if path.endswith('index.html') else path)


def title_of(h):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S)
    t = re.sub(r'<[^>]+>', ' ', m.group(1)) if m else ''
    return re.sub(r'\s+', ' ', t).strip()


def main():
    changed = 0
    for f in sorted(glob.glob('**/*.html', recursive=True)):
        f = f.replace('\\', '/')
        if f.startswith(SKIP) or f == '404.html' or f == 'privacy.html':
            continue
        h = open(f, encoding='utf8').read()
        if 'BreadcrumbList' in h or '</head>' not in h:
            continue
        parts = f.split('/')
        lang = parts[0] if len(parts) > 1 and len(parts[0]) == 2 else ''
        home = SITE + (lang + '/' if lang else '')
        items = [{'@type': 'ListItem', 'position': 1, 'name': 'Vin AI', 'item': home}]
        if f != (lang + '/index.html' if lang else 'index.html'):
            name = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', (re.search(r'<title>(.*?)</title>', h, re.S) or [0, ''])[1])).split(' | ')[0].split(' - ')[0].strip() or title_of(h)
            items.append({'@type': 'ListItem', 'position': 2, 'name': name, 'item': url_of(f)})
        ld = json.dumps({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': items}, ensure_ascii=False)
        h = h.replace('</head>', '<script type="application/ld+json">' + ld + '</script></head>', 1)
        open(f, 'w', encoding='utf8').write(h)
        changed += 1
    print('breadcrumbs added to', changed, 'pages')

    p = open('privacy.html', encoding='utf8').read()
    if 'rel="canonical"' not in p:
        head = ('<meta name="description" content="Vin AI privacy policy: what data the VIN decoder and car report app collects, who processes it and how you can delete it.">'
                '<link rel="canonical" href="https://vincheckai.com/privacy.html">'
                '<link rel="icon" href="assets/favicon.png"><link rel="apple-touch-icon" href="assets/apple-touch-icon.png">'
                '<link rel="alternate" hreflang="en" href="https://vincheckai.com/privacy.html">'
                '<link rel="alternate" hreflang="x-default" href="https://vincheckai.com/privacy.html">')
        p = p.replace('</title>', '</title>' + head, 1)
        open('privacy.html', 'w', encoding='utf8').write(p)
        print('privacy.html head fixed')

    s = open('sitemap.xml', encoding='utf8').read()
    if '/privacy.html' not in s:
        s = s.replace('</urlset>', '<url><loc>https://vincheckai.com/privacy.html</loc></url></urlset>')
        open('sitemap.xml', 'w', encoding='utf8').write(s)
        print('privacy.html added to sitemap')


main()
