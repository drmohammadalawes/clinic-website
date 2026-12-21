#!/usr/bin/env python3
"""Add a real product photo to the clinic store.
Usage: python3 store-src/add_photo.py <product id> <photo file>
Saves the photo as store/img/<id>.webp (max 1000px, square-friendly) and sets the product's
photo field in store/products.js. Product ids are listed in store/products.js (k1, b1, t1 ...)."""
import os, re, sys
from PIL import Image, ImageOps
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
pid, src = sys.argv[1], sys.argv[2]
js = os.path.join(ROOT, 'store', 'products.js'); txt = open(js, encoding='utf-8').read()
if not re.search(r"id: '%s'" % re.escape(pid), txt): sys.exit('unknown product id: ' + pid)
im = ImageOps.exif_transpose(Image.open(src)).convert('RGB'); im.thumbnail((1000, 1000))
out = os.path.join(ROOT, 'store', 'img', pid + '.webp'); im.save(out, 'WEBP', quality=82, method=6)
txt = re.sub(r"(id: '%s'[^\n]*?photo: )'[^']*'" % re.escape(pid), r"\1'/store/img/%s.webp'" % pid, txt)
open(js, 'w', encoding='utf-8').write(txt); print('ok', out)
