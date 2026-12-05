"""Check the LIVE site (https://www.esens.in) the same way check_site.py checks a build,
plus the appointment-form backend. Run weekly by .github/workflows/monitor.yml.

Downloads every sitemap page, assets/site.js and the Search Console file into a temp
folder that mirrors the site, runs check_site.py on it, then GETs the form backend's
health check (doGet in apps-script/Code.gs must answer "ok").
"""
from pathlib import Path
from urllib.parse import urlparse
import re
import subprocess
import sys
import tempfile
import urllib.request
import xml.etree.ElementTree as ET

ORIGIN = "https://www.esens.in"
UA = {"User-Agent": "esens-site-monitor/1.0"}

def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, r.read()

errors = []
with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    def save(path, data):
        f = root / (path.lstrip("/") + ("index.html" if path.endswith("/") else ""))
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(data)
    status, sm = get(ORIGIN + "/sitemap.xml")
    save("/sitemap.xml", sm)
    urls = [x.text for x in ET.fromstring(sm).findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    for u in urls + [ORIGIN + "/assets/site.js", ORIGIN + "/google9f0fe59d8d3ad27c.html"]:
        try:
            status, body = get(u)
            if status != 200:
                errors.append(f"{u}: HTTP {status}")
            save(urlparse(u).path, body)
        except Exception as e:  # noqa: BLE001
            errors.append(f"{u}: {e}")
    # services folders that exist live (for English/Malayalam pairing)
    (root / "services").mkdir(exist_ok=True)
    r = subprocess.run([sys.executable, str(Path(__file__).with_name("check_site.py")), str(root)], capture_output=True, text=True)
    print(r.stdout.strip())
    if r.returncode != 0:
        errors.append("live site failed the guard checks above")
    js = (root / "assets/site.js").read_text(encoding="utf-8") if (root / "assets/site.js").exists() else ""
    m = re.search(r'leadWebhook:"([^"]+)"', js)
    if m:
        try:
            status, body = get(m.group(1) + "?health=1")
            if body.decode("utf-8", "replace").strip() != "ok":
                errors.append(f"form backend health check answered {body[:80]!r}, expected 'ok' (sheet or script broken)")
            else:
                print("Form backend health check: ok")
        except Exception as e:  # noqa: BLE001
            errors.append(f"form backend unreachable: {e}")

if errors:
    print("LIVE SITE PROBLEMS:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"Live site OK: {len(urls)} pages.")
