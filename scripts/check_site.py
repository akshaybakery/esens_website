"""Guards that must hold before the site is published (run on the _site folder).

Fails the deploy if a Malayalam page or its language link is missing, the Google
Search Console verification file is gone, the appointment-form connection is
blank, or a page lost the Analytics tag.
"""
from pathlib import Path
from urllib.parse import urlparse
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site").resolve()
ORIGIN = "https://www.esens.in"
GSC_FILE = "google9f0fe59d8d3ad27c.html"
GA_ID = "G-TJ754NKYVF"
errors = []

def read(rel):
    p = ROOT / rel
    return p.read_text(encoding="utf-8") if p.is_file() else None

def alternates(html):
    return {m.group(1): m.group(2) for m in re.finditer(r'<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"', html)}

# 1. Search Console verification file
v = read(GSC_FILE)
if v is None or v.strip() != f"google-site-verification: {GSC_FILE}":
    errors.append(f"{GSC_FILE} missing or changed: Google Search Console would lose verification")

# 2. Appointment / enquiry form connection
js = read("assets/site.js") or ""
hook = re.search(r'leadWebhook:"([^"]*)"', js)
if not hook or not re.fullmatch(r"https://script\.google\.com/macros/s/[\w-]+/exec", hook.group(1)):
    errors.append("leadWebhook in assets/site.js is blank or not an Apps Script /exec URL: form requests would not reach the hospital")
for fn in ("async function onBook", "async function onLead", "async function onEnquiry", "function openWA"):
    if fn not in js:
        errors.append(f"assets/site.js no longer defines {fn}")
home = read("index.html") or ""
for fid in ('id="book-form"', 'id="lead-form"', 'src="/assets/site.js"'):
    if fid not in home:
        errors.append(f"homepage lost {fid}")

# 3. English <-> Malayalam pairs with hreflang both ways
pairs = [("index.html", "ml/index.html"), ("about-us/index.html", "ml/about-us/index.html")]
for d in sorted((ROOT / "services").iterdir()):
    f = d / "index.html"
    if d.is_dir() and f.is_file() and 'http-equiv="refresh"' not in f.read_text(encoding="utf-8"):
        pairs.append((f"services/{d.name}/index.html", f"ml/services/{d.name}/index.html"))
def url_of(rel):
    return ORIGIN + "/" + rel[: -len("index.html")]
for en, ml in pairs:
    e, m = read(en), read(ml)
    if e is None or m is None:
        errors.append(f"missing page: {en if e is None else ml}")
        continue
    ae, am = alternates(e), alternates(m)
    if ae.get("ml-IN") != url_of(ml):
        errors.append(f"{en}: hreflang ml-IN should point to {url_of(ml)}")
    if am.get("en-IN") != url_of(en):
        errors.append(f"{ml}: hreflang en-IN should point to {url_of(en)}")
    if '<html lang="ml"' not in m:
        errors.append(f"{ml}: not marked as Malayalam (lang=\"ml\")")
    if len(re.findall(r"[ഀ-ൿ]", re.sub(r"<[^>]+>", " ", m))) < 100:
        errors.append(f"{ml}: no Malayalam text found")

# 4. Every sitemap page: Analytics tag present
urls = [x.text for x in ET.parse(ROOT / "sitemap.xml").getroot().findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
for u in urls:
    path = urlparse(u).path
    html = read(path.lstrip("/") + "index.html") or ""
    if GA_ID not in html:
        errors.append(f"{path}: Google Analytics {GA_ID} missing")

if errors:
    print("Site guard checks FAILED:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"Site guard checks passed: {len(pairs)} English/Malayalam pairs, verification file, form connection, analytics on {len(urls)} pages.")
