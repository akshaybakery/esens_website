# Esens Hospital — public website

Public website for Esens Hospital, Near New Bus Stand, Mathamangalam, Kannur.

- `index.html` — the whole site (single file). Doctors, departments and OPD timings are in the `DATA` section of the script.
- Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`. Only `index.html`, `robots.txt` and `sitemap.xml` are published.
- Do **not** add the staff dashboard or any patient data to this repository.

To connect www.esens.in: Settings → Pages → Custom domain → `www.esens.in`, then add a CNAME record for `www` pointing to `akshaybakery.github.io` at your domain registrar.
