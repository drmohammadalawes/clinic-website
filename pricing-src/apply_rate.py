#!/usr/bin/env python3
"""Rebuild the site's prices in Syrian pounds from the USD masters in this folder.
Usage: python3 pricing-src/apply_rate.py <new-SYP per 1 USD> [source note]
Edit prices and price text ONLY in pricing-src/ (USD, written as 900$), then run this.
The live files are overwritten from these masters. This folder is not deployed (.vercelignore)."""
import re, sys, json, os, datetime
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
FILES = ['index.html','prices.html','hollywood-smile.html','dental-implants.html','orthodontics.html','whitening-cleaning.html','api/chat.js']
R = float(sys.argv[1]); SRC = sys.argv[2] if len(sys.argv) > 2 else ''
def f(n): return f"{int(round(n)):,}"
def one(a): a = float(a.replace(',', '')); return f"{f(a*R)} ل.س جديدة ({f(a*R*100)} قديمة)"
def rng(a, b):
    a = float(a.replace(',', '')); b = float(b.replace(',', ''))
    return f"من {f(a*R)} لـ {f(b*R)} ل.س جديدة (من {f(a*R*100)} لـ {f(b*R*100)} قديمة)"
N = r'(\d[\d,]*(?:\.\d+)?)'
def conv(s):
    s = re.sub(r'<bdi dir="ltr">' + N + r'\s*[–-]\s*' + N + r'\$</bdi>', lambda m: '<bdi>' + rng(m[1], m[2]) + '</bdi>', s)
    s = re.sub(r'<bdi dir="ltr">' + N + r'\$</bdi>', lambda m: '<bdi>' + one(m[1]) + '</bdi>', s)
    s = re.sub(N + r'\s*[–-]\s*' + N + r'\$', lambda m: rng(m[1], m[2]), s)
    s = re.sub(N + r'\$', lambda m: one(m[1]), s)
    s = s.replace('كل الأسعار بالدولار.', 'كل الأسعار بالليرة السورية: اذكري السعر بالليرة الجديدة وبين قوسين بالقديمة، وممنوع تذكري أي سعر بالدولار أبداً (قانون جديد بسوريا).')
    s = re.sub(r'(<s [^>]*>)(.*?)(</s>)', lambda m: m[1] + re.sub(r' \((?:من )?[\d,]+(?: لـ [\d,]+)? قديمة\)', '', m[2]) + m[3], s, flags=re.S)
    return s.replace('من من ', 'من ')
for p in FILES:
    out = conv(open(os.path.join(HERE, p), encoding='utf-8').read())
    out = out.replace('__SYP_RATE__', f'{R:g}')  # used by /fx.js, the tap-a-price currency converter
    assert not re.search(r'\d\$', out), p
    open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(out)
json.dump({'new_syp_per_usd': R, 'old_syp_per_usd': R*100, 'updated': datetime.datetime.utcnow().isoformat()+'Z', 'source': SRC},
          open(os.path.join(HERE, 'rate.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', R)
