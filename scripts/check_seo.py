"""Validate crawlable public URLs and optionally smoke-test the published site in Chromium."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
import json
import os
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "_site").resolve()
ORIGIN = "https://www.esens.in"
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.title = 0
        self.h1 = 0
        self.canonical = []
        self.description = []
        self.links = []
        self.ids = set()
        self.feed(path.read_text(encoding="utf-8"))
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title": self.title += 1
        if tag == "h1": self.h1 += 1
        if tag == "link" and a.get("rel") == "canonical": self.canonical.append(a.get("href"))
        if tag == "meta" and a.get("name") == "description": self.description.append(a.get("content"))
        if tag == "a" and "href" in a: self.links.append(a["href"])
        if "id" in a: self.ids.add(a["id"])
def disk(path):
    return ROOT / path.lstrip("/") / "index.html" if path.endswith("/") else ROOT / path.lstrip("/")
urls = [x.text for x in ET.parse(ROOT / "sitemap.xml").getroot().findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
assert len(urls) == len(set(urls)) and len(urls) >= 12
assert ORIGIN + "/sitemap.xml" in (ROOT / "robots.txt").read_text()
home = Page(ROOT / "index.html")
assert {"book","contact","departments"}.issubset(home.ids)
for url in urls:
    assert url.startswith(ORIGIN + "/"), url
    path = urlparse(url).path
    file = disk(path)
    assert file.is_file(), file
    page = Page(file)
    assert page.title == 1 and page.h1 == 1 and page.canonical == [url] and page.description, url
    assert len(page.description) == 1 and len(page.description[0]) <= 160, (url, "meta description must be one tag of at most 160 characters")
    assert "#" not in page.links, (url, 'placeholder link href="#"')
    if path != "/":
        assert any(link.startswith("tel:") for link in page.links), url
        assert "/#book" in page.links, url
        assert path in home.links or path in Page(ROOT / "services/index.html").links, url
    for link in page.links:
        if link.startswith("/") and not link.startswith("//"):
            parsed = urlparse(link)
            target = disk(parsed.path)
            assert target.is_file(), (url, link)
            if parsed.fragment:
                assert parsed.fragment in Page(target).ids, (url, link)
assert 'http-equiv="refresh"' not in (ROOT / "404.html").read_text()
assert not (ROOT / "staff").exists()
print(f"Static SEO checks passed for {len(urls)} canonical URLs.")
if os.environ.get("SEO_BROWSER") == "1":
    import functools
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    origin = f"http://127.0.0.1:{server.server_port}"
    try:
        for path, marker in [("/", "id=\"book\""), ("/services/paediatrics/", "Paediatrician in Mathamangalam"), ("/services/oncology/", "Oncology consultation in Mathamangalam"), ("/services/", "Departments and services")]:
            with tempfile.TemporaryDirectory() as profile:
                p = subprocess.run(["google-chrome","--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--no-first-run","--disable-background-networking","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1",f"--user-data-dir={profile}","--window-size=390,844","--virtual-time-budget=3000","--dump-dom",origin+path],capture_output=True,text=True,timeout=45,check=True)
                assert marker in p.stdout, path
        print("Headless Chromium render checks passed.")
    finally:
        server.shutdown()
