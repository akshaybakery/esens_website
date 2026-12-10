// Builds the Malayalam pages (/ml/ and /ml/services/<slug>/) from the data in assets/site.js,
// so doctor names, timings and Malayalam text stay in step with the homepage.
// Usage: node scripts/build_ml.mjs [siteRoot]   (default: repository root)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), ".."));
const ORIGIN = "https://www.esens.in";
const HID = ORIGIN + "/#hospital";
const MAPS = "https://maps.google.com/?cid=16714360541218253651";
const src = ["index.html", "assets/site.js"].map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");

function grab(re, name) {
  const m = src.match(re);
  if (!m) throw new Error("index.html: could not find " + name);
  return m[0];
}
const code = [
  grab(/const DEPTS=\[[\s\S]*?\n\];/, "DEPTS"),
  grab(/const DEPT_ML=\{[\s\S]*?\n\};/, "DEPT_ML"),
  grab(/const TITLE_ML=\{[^\n]*\};/, "TITLE_ML"),
  grab(/const SVC_ML=\{[^\n]*\};/, "SVC_ML"),
  grab(/const ALL_DOCTORS=\[[\s\S]*?\n\];/, "ALL_DOCTORS"),
  grab(/const ML=\{[\s\S]*?\n\};/, "ML"),
].join("\n") + "\n;({DEPTS,DEPT_ML,TITLE_ML,SVC_ML,ALL_DOCTORS,ML})";
const D = vm.runInNewContext(code, {}, { timeout: 1000 });
const DEPT = Object.fromEntries(D.DEPTS.map((d) => [d.id, d]));
const ML = D.ML;

const PAGES = [
  ["casualty", "casualty"], ["paediatrics", "paed"], ["general-medicine", "gm"], ["orthopaedics", "ortho"],
  ["neurology", "neuro"], ["gastroenterology", "gastro"], ["nephrology", "nephro"],
  ["endocrinology", "endo"], ["oncology", "onco"], ["diagnostics", null],
];
const SPECIALTY = { casualty: "Emergency", paed: "Pediatric", gm: "PrimaryCare", ortho: "Musculoskeletal",
  neuro: "Neurologic", gastro: "Gastroenterologic", nephro: "Renal", endo: "Endocrine", onco: "Oncologic" };
const DAYS = ["ഞായർ", "തിങ്കൾ", "ചൊവ്വ", "ബുധൻ", "വ്യാഴം", "വെള്ളി", "ശനി"];
const PLACE_ML = { "KMC, Mangalore": "KMC, മംഗലാപുരം", "Indiana Hospital, Mangalore": "ഇന്ത്യാന ഹോസ്പിറ്റൽ, മംഗലാപുരം" };
const NAME = "എസെൻസ് ഹോസ്പിറ്റൽ";
const ADDRESS = { "@type": "PostalAddress",
  streetAddress: "Near New Bus Stand, Cheruthazham – Kuttur – Peringome Road, Mathamangalam (M.M. Bazar)",
  addressLocality: "Mathamangalam", addressRegion: "Kerala", postalCode: "670306", addressCountry: "IN" };

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Meta descriptions: use the first candidate that fits in 160 characters (else shorten the last one at a word break).
const DESC_MAX = 160;
const firstSentence = (s) => { const m = String(s).match(/^.*?[.।](?=\s|$)/); return m ? m[0] : String(s); };
function fitDesc(candidates) {
  const ok = candidates.find((c) => [...c].length <= DESC_MAX);
  if (ok) return ok;
  const last = [...candidates[candidates.length - 1]].slice(0, DESC_MAX - 1).join("");
  return last.slice(0, last.lastIndexOf(" ")) + "…";
}
const fmt12 = (t) => { let [h, m] = t.split(":").map(Number); const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
const deptName = (id) => DEPT[id].ml;
const days = (list) => {
  const s = [...list].sort((a, b) => a - b);
  const run = s.every((d, i) => i === 0 || d === s[i - 1] + 1);
  return run && s.length > 2 ? `${DAYS[s[0]]}–${DAYS[s[s.length - 1]]}` : s.map((d) => DAYS[d]).join(", ");
};
const VISIT = "നിശ്ചിത തീയതികളിൽ സന്ദർശക ക്ലിനിക്. അടുത്ത തീയതി അറിയാൻ റിസപ്ഷനിൽ വിളിക്കുക.";
function timing(doc) {
  if (doc.slots) return doc.slots.map((x) => `${days(x.days)} · ${fmt12(x.from)} – ${fmt12(x.to)}`).join("; ");
  if (doc.deptSlots) return D.DEPT_ML[doc.deptSlots].meta;
  if (doc.monthly) return `എല്ലാ മാസവും ആദ്യ ഞായർ · ${fmt12(doc.monthly.from)} – ${fmt12(doc.monthly.to)}`;
  if (doc.freq) return doc.freq[1];
  if (doc.dept.includes("casualty")) return D.DEPT_ML.casualty.meta;
  return VISIT;
}
const doctorsFor = (id) => D.ALL_DOCTORS.filter((d) => d.dept.includes(id) && d.title);

const CSS = `:root{font-family:"Noto Sans Malayalam",system-ui,-apple-system,"Segoe UI",sans-serif;color:#161a2c;background:#f8f6f1;line-height:1.7}*{box-sizing:border-box}body{margin:0}header,footer{background:#2c2f76;color:white}header a,footer a{color:white}header .wrap{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}.wrap{max-width:920px;margin:auto;padding:1.2rem}main{padding:1.5rem 0}h1,h2,h3{color:#2c2f76;line-height:1.35}h1{font-size:clamp(1.7rem,5vw,2.5rem)}a{color:#0a6b68;text-underline-offset:3px}.card{background:white;border:1px solid #e7e3da;border-radius:14px;padding:clamp(1rem,4vw,2rem);margin-bottom:1.25rem}.actions{display:flex;gap:.75rem;flex-wrap:wrap;margin:1.2rem 0}.btn{display:inline-flex;align-items:center;min-height:44px;padding:.65rem 1rem;background:#0a6b68;color:white;border-radius:8px;text-decoration:none;font-weight:600;overflow-wrap:anywhere}.secondary{background:white;color:#2c2f76;border:1px solid #2c2f76}.note{font-size:.95rem;color:#4b5263}a:focus-visible{outline:3px solid #0d8380;outline-offset:3px}ul{padding-left:1.3rem}li{margin:.35rem 0}dt{font-weight:600;margin-top:.8rem}dd{margin:0}`;

function page({ url, enUrl, title, desc, body, graph }) {
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return `<!doctype html>
<html lang="ml"><head><meta charset="utf-8"><script async src="https://www.googletagmanager.com/gtag/js?id=G-TJ754NKYVF"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-TJ754NKYVF');gtag('config','G-MXE7846344');</script><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}"><link rel="alternate" hreflang="ml-IN" href="${url}"><link rel="alternate" hreflang="en-IN" href="${enUrl}"><link rel="alternate" hreflang="x-default" href="${enUrl}"><meta property="og:type" content="website"><meta property="og:locale" content="ml_IN"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${ORIGIN}/og-image.jpg"><script type="application/ld+json">${ld}</script><style>${CSS}</style></head>
<body><header><div class="wrap"><a href="/ml/"><strong>${NAME}</strong></a><a href="${enUrl.replace(ORIGIN, "")}" lang="en" hreflang="en">English</a><a href="tel:+916235769975">${esc(ML.call_rec)}</a></div></header>
<main class="wrap">${body}</main><footer><div class="wrap"><p>${NAME} · <a href="/ml/">മലയാളം</a> · <a href="/" lang="en">English</a> · <a href="tel:+916235769975">+91 62357 69975</a></p><p>ഇവിടെയുള്ള വിവരങ്ങൾ പൊതുവായതാണ്; ഡോക്ടറുടെ ഉപദേശത്തിന് പകരമല്ല. ${esc(ML.today_note)}</p></div></footer></body></html>
`;
}
const hospital = (spec) => ({ "@type": "Hospital", "@id": HID, name: "Esens Hospital", alternateName: NAME, url: ORIGIN + "/",
  telephone: "+91-6235769975", address: ADDRESS, hasMap: MAPS, ...(spec ? { medicalSpecialty: spec } : {}) });
const website = { "@type": "WebSite", "@id": ORIGIN + "/#website", url: ORIGIN + "/", name: "Esens Hospital" };
const actions = `<div class="actions"><a class="btn" href="tel:+916235769975">${esc(ML.call_rec)}: +91 62357 69975</a><a class="btn secondary" href="/#book">${esc(ML.book)}</a></div>`;
const location = `<section class="card"><h2>${esc(ML.c_addr)}</h2><p>${ML.c_addr_v}<br><a href="tel:+916235769975">+91 62357 69975</a> · <a href="tel:+914985217056">04985 217056</a></p><a href="${MAPS}">${esc(ML.directions)} (Google Maps)</a></section>`;
const deptList = () => `<section class="card"><h2>${esc(ML.dept_h)}</h2><ul>${PAGES.map(([slug, id]) =>
  `<li><a href="/ml/services/${slug}/">${esc(id ? deptName(id) : "ലബോറട്ടറി, ഡിജിറ്റൽ എക്സ്-റേ, ഇ.സി.ജി")}</a></li>`).join("\n")}</ul></section>`;

function write(rel, html) {
  const file = path.join(ROOT, rel, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// ---- department pages ----
for (const [slug, id] of PAGES) {
  const url = `${ORIGIN}/ml/services/${slug}/`, enUrl = `${ORIGIN}/services/${slug}/`;
  let h1, lead, docsHtml = "", persons = [], spec;
  if (id) {
    h1 = `${deptName(id)}, മാതമംഗലം`;
    lead = D.DEPT_ML[id].d;
    spec = SPECIALTY[id];
    const docs = doctorsFor(id);
    if (docs.length) {
      docsHtml = `<h2>${docs.length > 1 ? esc(ML.doc_h) : "ഡോക്ടർ"}</h2>` + docs.map((d) => {
        const from = d.from ? `<br>സന്ദർശക ഡോക്ടർ · ${esc(PLACE_ML[d.from] || d.from)}` : "";
        return `<h3>${esc(d.name)}</h3><p><strong>${esc(D.TITLE_ML[d.title] || d.title)}</strong><br>${esc(d.qual || "")}${from}<br>സമയം: ${esc(timing(d))}</p>`;
      }).join("");
      persons = docs.map((d) => ({ "@type": "Person", name: d.name, jobTitle: d.title, ...(d.qual ? { honorificSuffix: d.qual } : {}),
        knowsAbout: spec, worksFor: { "@id": HID }, ...(d.from ? { affiliation: { "@type": "Organization", name: d.from } } : {}) }));
    }
  } else {
    h1 = "ലബോറട്ടറി, ഡിജിറ്റൽ എക്സ്-റേ, ഇ.സി.ജി — മാതമംഗലം";
    lead = `${D.SVC_ML.lab[0]} ${D.SVC_ML.xray[0]} ${D.SVC_ML.ecg[0]}`;
    spec = "LaboratoryScience";
    docsHtml = `<h2>${esc(ML.c_hours)}</h2><ul><li>ലബോറട്ടറി: ${esc(D.SVC_ML.lab[1])}</li><li>ഡിജിറ്റൽ എക്സ്-റേ: ${esc(D.SVC_ML.xray[1])}</li><li>ഇ.സി.ജി: ${esc(D.SVC_ML.ecg[1])}</li></ul>`;
  }
  const visiting = id && doctorsFor(id).some((d) => d.type === "visiting");
  const crumb = id ? deptName(id) : "ലബോറട്ടറി, എക്സ്-റേ, ഇ.സി.ജി";
  const title = `${id ? deptName(id) : "ലബോറട്ടറി, ഡിജിറ്റൽ എക്സ്-റേ, ഇ.സി.ജി"} — മാതമംഗലം, കണ്ണൂർ | ${NAME}`;
  const desc = fitDesc([
    `${lead} ${NAME}, മാതമംഗലം, കണ്ണൂർ. വിളിക്കുക: +91 62357 69975.`,
    `${lead} ${NAME}, മാതമംഗലം. ഫോൺ: +91 62357 69975.`,
    `${firstSentence(lead)} ${NAME}, മാതമംഗലം, കണ്ണൂർ. വിളിക്കുക: +91 62357 69975.`,
    `${crumb} — ${NAME}, മാതമംഗലം, കണ്ണൂർ. വിളിക്കുക: +91 62357 69975.`,
  ]);
  // Optional longer Malayalam content for a department: scripts/ml_extra/<slug>.html (replaces the short notes below)
  const extraFile = path.join(ROOT, "scripts", "ml_extra", slug + ".html");
  const extra = fs.existsSync(extraFile) ? fs.readFileSync(extraFile, "utf8").trim() : "";
  const notes = extra || `<dl>${visiting ? `<dt>${esc(ML.i2h)}</dt><dd>${esc(ML.i2)}</dd>` : ""}<dt>${esc(ML.i3h)}</dt><dd>${esc(ML.i3)}</dd><dt>${esc(ML.i4h)}</dt><dd>${esc(ML.i4)}</dd></dl>`;
  const body = `<nav aria-label="ബ്രെഡ്ക്രംബ്"><a href="/ml/">${NAME}</a> / ${esc(crumb)}</nav><article class="card"><h1>${esc(h1)}</h1><p>${esc(lead)}</p>${docsHtml}${actions}${notes}<p class="note">${esc(ML.today_note)}</p></article>${location}${deptList()}`;
  const graph = [
    { "@type": "MedicalWebPage", "@id": url + "#webpage", url, name: title, description: desc, inLanguage: "ml-IN",
      isPartOf: { "@id": ORIGIN + "/#website" }, about: { "@id": HID }, specialty: spec, breadcrumb: { "@id": url + "#breadcrumb" } },
    { "@type": "BreadcrumbList", "@id": url + "#breadcrumb", itemListElement: [
      { "@type": "ListItem", position: 1, name: NAME, item: ORIGIN + "/ml/" },
      { "@type": "ListItem", position: 2, name: crumb, item: url }] },
    website, hospital(spec), ...persons,
  ];
  write(`ml/services/${slug}`, page({ url, enUrl, title, desc, body, graph }));
}

// ---- Malayalam home ----
{
  const url = ORIGIN + "/ml/", enUrl = ORIGIN + "/";
  const title = `${NAME}, മാതമംഗലം, കണ്ണൂർ | 24×7 കാഷ്വാലിറ്റി, ഒ.പി., ലാബ്`;
  const desc = fitDesc([
    `${ML.hero_over}. ${ML.hero_sub}`,
    `${NAME}, ${ML.hero_over}. ${firstSentence(ML.hero_sub)} ഫോൺ: +91 62357 69975.`,
    `${NAME}, ${ML.hero_over}. ${firstSentence(ML.hero_sub)}`,
  ]);
  const faqs = [];
  for (let i = 1; ML["faq" + i + "q"]; i++) faqs.push([ML["faq" + i + "q"], ML["faq" + i + "a"]]);
  const svc = [["lab", "ലബോറട്ടറി"], ["xray", "ഡിജിറ്റൽ എക്സ്-റേ"], ["pill", "ഫാർമസി"], ["ecg", "ഇ.സി.ജി"], ["bed", "കിടത്തിച്ചികിത്സ"], ["move", "ഫിസിയോതെറാപ്പി"]];
  const body = `<article class="card"><p>${esc(ML.hero_over)}</p><h1>${NAME}, മാതമംഗലം — ${esc(ML.hero_h)}</h1><p>${esc(ML.hero_sub)}</p>
<dl><dt>${esc(ML.f_where)}</dt><dd>${esc(ML.f_where_v)}</dd><dt>${esc(ML.f_open)}</dt><dd>${esc(ML.f_open_v)}</dd><dt>${esc(ML.f_beds)}</dt><dd>${esc(ML.f_beds_v)}</dd></dl>${actions}</article>
${deptList()}
<section class="card"><h2>${esc(ML.svc_h)}</h2><p>${esc(ML.svc_sub)}</p><ul>${svc.map(([k, n]) => `<li><strong>${n}</strong> — ${esc(D.SVC_ML[k][0])} (${esc(D.SVC_ML[k][1])})</li>`).join("")}</ul><p>${esc(ML.amen_h)} ${esc(ML.amen)}</p></section>
<section class="card"><h2>${esc(ML.info_h)}</h2><dl><dt>${esc(ML.i1h)}</dt><dd>${esc(ML.i1)}</dd><dt>${esc(ML.i2h)}</dt><dd>${esc(ML.i2)}</dd><dt>${esc(ML.i3h)}</dt><dd>${esc(ML.i3)}</dd><dt>${esc(ML.i4h)}</dt><dd>${esc(ML.i4)}</dd></dl></section>
<section class="card"><h2>${esc(ML.faq_h)}</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</section>
${location}`;
  const graph = [
    { "@type": "WebPage", "@id": url + "#webpage", url, name: title, description: desc, inLanguage: "ml-IN",
      isPartOf: { "@id": ORIGIN + "/#website" }, about: { "@id": HID } },
    website, hospital(null),
  ];
  write("ml", page({ url, enUrl, title, desc, body, graph }));
}
console.log("Malayalam pages built in " + path.join(ROOT, "ml"));
