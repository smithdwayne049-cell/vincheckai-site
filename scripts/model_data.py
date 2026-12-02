"""Download NHTSA recalls + complaints for the popular used-car models into data/models/<slug>.json.

Public NHTSA API, no key. Re-run to refresh:  python scripts/model_data.py [slug ...]
"""
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'models'
YEARS = list(range(2012, 2021))

# slug, display make, display model, NHTSA make, NHTSA model
MODELS = [
    ('toyota-camry', 'Toyota', 'Camry', 'TOYOTA', 'CAMRY'),
    ('toyota-corolla', 'Toyota', 'Corolla', 'TOYOTA', 'COROLLA'),
    ('toyota-rav4', 'Toyota', 'RAV4', 'TOYOTA', 'RAV4'),
    ('toyota-highlander', 'Toyota', 'Highlander', 'TOYOTA', 'HIGHLANDER'),
    ('toyota-tacoma', 'Toyota', 'Tacoma', 'TOYOTA', 'TACOMA'),
    ('honda-civic', 'Honda', 'Civic', 'HONDA', 'CIVIC'),
    ('honda-accord', 'Honda', 'Accord', 'HONDA', 'ACCORD'),
    ('honda-cr-v', 'Honda', 'CR-V', 'HONDA', 'CR-V'),
    ('honda-pilot', 'Honda', 'Pilot', 'HONDA', 'PILOT'),
    ('ford-edge', 'Ford', 'Edge', 'FORD', 'EDGE'),
    ('ford-escape', 'Ford', 'Escape', 'FORD', 'ESCAPE'),
    ('ford-fusion', 'Ford', 'Fusion', 'FORD', 'FUSION'),
    ('ford-explorer', 'Ford', 'Explorer', 'FORD', 'EXPLORER'),
    ('ford-focus', 'Ford', 'Focus', 'FORD', 'FOCUS'),
    ('ford-mustang', 'Ford', 'Mustang', 'FORD', 'MUSTANG'),
    ('chevrolet-silverado-1500', 'Chevrolet', 'Silverado 1500', 'CHEVROLET', 'SILVERADO 1500'),
    ('chevrolet-equinox', 'Chevrolet', 'Equinox', 'CHEVROLET', 'EQUINOX'),
    ('chevrolet-malibu', 'Chevrolet', 'Malibu', 'CHEVROLET', 'MALIBU'),
    ('chevrolet-cruze', 'Chevrolet', 'Cruze', 'CHEVROLET', 'CRUZE'),
    ('nissan-altima', 'Nissan', 'Altima', 'NISSAN', 'ALTIMA'),
    ('nissan-rogue', 'Nissan', 'Rogue', 'NISSAN', 'ROGUE'),
    ('nissan-sentra', 'Nissan', 'Sentra', 'NISSAN', 'SENTRA'),
    ('hyundai-elantra', 'Hyundai', 'Elantra', 'HYUNDAI', 'ELANTRA'),
    ('hyundai-sonata', 'Hyundai', 'Sonata', 'HYUNDAI', 'SONATA'),
    ('hyundai-tucson', 'Hyundai', 'Tucson', 'HYUNDAI', 'TUCSON'),
    ('kia-optima', 'Kia', 'Optima', 'KIA', 'OPTIMA'),
    ('kia-soul', 'Kia', 'Soul', 'KIA', 'SOUL'),
    ('jeep-grand-cherokee', 'Jeep', 'Grand Cherokee', 'JEEP', 'GRAND CHEROKEE'),
    ('jeep-wrangler', 'Jeep', 'Wrangler', 'JEEP', 'WRANGLER'),
    ('volkswagen-jetta', 'Volkswagen', 'Jetta', 'VOLKSWAGEN', 'JETTA'),
    ('chevrolet-camaro', 'Chevrolet', 'Camaro', 'CHEVROLET', 'CAMARO'),
    ('dodge-charger', 'Dodge', 'Charger', 'DODGE', 'CHARGER'),
    ('cadillac-escalade', 'Cadillac', 'Escalade', 'CADILLAC', 'ESCALADE'),
    ('lexus-rx-350', 'Lexus', 'RX 350', 'LEXUS', ('RX350', 'RX 350')),
]


def get(url, tries=4):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            return json.load(urllib.request.urlopen(req, timeout=40))
        except urllib.error.HTTPError as e:
            if e.code == 400:  # NHTSA answers 400 for a model/year that was never sold
                return {}
            err = e
            time.sleep(1.5 * (i + 1))
        except Exception as e:  # timeouts etc.
            err = e
            time.sleep(1.5 * (i + 1))
    raise RuntimeError(f'{url}: {err}')


def one_year(make, model, year):
    # a tuple means NHTSA files the same car under several spellings: merge and de-duplicate
    rec, com = {}, {}
    for name in (model if isinstance(model, tuple) else (model,)):
        q = urllib.parse.urlencode({'make': make, 'model': name, 'modelYear': year})
        for r in get('https://api.nhtsa.gov/recalls/recallsByVehicle?' + q).get('results', []):
            rec[r['NHTSACampaignNumber']] = r
        for c in get('https://api.nhtsa.gov/complaints/complaintsByVehicle?' + q).get('results', []):
            com[c['odiNumber']] = c
    recalls = [{
        'id': r['NHTSACampaignNumber'], 'date': r['ReportReceivedDate'], 'component': r['Component'],
        'summary': r['Summary'], 'consequence': r['Consequence'], 'remedy': r['Remedy'],
    } for r in rec.values()]
    complaints = list(com.values())
    comp_counts = {}
    for c in complaints:
        for part in {p.strip() for p in (c.get('components') or '').split(',') if p.strip()}:
            comp_counts[part] = comp_counts.get(part, 0) + 1
    return {
        'year': year,
        'recalls': recalls,
        'complaints': len(complaints),
        'crashes': sum(1 for c in complaints if str(c.get('crash')).lower() == 'true'),
        'fires': sum(1 for c in complaints if str(c.get('fire')).lower() == 'true'),
        'injuries': sum(int(c.get('numberOfInjuries') or 0) for c in complaints),
        'deaths': sum(int(c.get('numberOfDeaths') or 0) for c in complaints),
        'components': comp_counts,
    }


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    only = set(sys.argv[1:])
    for slug, make, model, nmake, nmodel in MODELS:
        if only and slug not in only:
            continue
        with ThreadPoolExecutor(3) as ex:
            years = list(ex.map(lambda y: one_year(nmake, nmodel, y), YEARS))
        if not sum(y['complaints'] for y in years):
            raise SystemExit(f'{slug}: no data at all, check the NHTSA model name {nmodel!r}')
        data = {'slug': slug, 'make': make, 'model': model, 'years': years,
                'fetched': time.strftime('%Y-%m-%d'), 'source': 'NHTSA api.nhtsa.gov'}
        (OUT / f'{slug}.json').write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8')
        print(slug, 'recalls', sum(len(y['recalls']) for y in years), 'complaints', sum(y['complaints'] for y in years), flush=True)


if __name__ == '__main__':
    main()
