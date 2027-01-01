#!/usr/bin/env node
/* Verify the SEO pack after apply-seo.mjs.
   Usage: node seo/scripts/verify-seo.mjs <root> */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');
const SITE = 'https://cybershield-tools.pages.dev';
const errors = [];
const warnings = [];
const err = m => errors.push(m);
const warn = m => warnings.push(m);

const pack = JSON.parse(fs.readFileSync(path.join(root, 'seo/tools.json'), 'utf8'));
const tools = pack.tools || [];
if (tools.length !== 248) err(`tools.json: expected 248 tools, found ${tools.length}`);

const slugs = new Set(), titles = new Set(), descs = new Set();
const required = ['slug', 'pageType', 'title', 'description', 'canonical', 'lead'];
for (const t of tools) {
  for (const k of required) if (!(k in t)) err(`tools.json ${t.slug || '?'}: missing ${k}`);
  if (slugs.has(t.slug)) err(`tools.json: duplicate slug ${t.slug}`);
  slugs.add(t.slug);
  if (t.title.length > 60) err(`tools.json ${t.slug}: title ${t.title.length} chars (>60)`);
  if (t.description.length > 160) err(`tools.json ${t.slug}: description ${t.description.length} chars (>160)`);
  if (!t.title.trim()) err(`tools.json ${t.slug}: empty title`);
  if (!t.description.trim()) err(`tools.json ${t.slug}: empty description`);
  if (titles.has(t.title)) err(`tools.json: duplicate title "${t.title}"`);
  titles.add(t.title);
  if (descs.has(t.description)) err(`tools.json: duplicate description for ${t.slug}`);
  descs.add(t.description);
  if (t.canonical !== `${SITE}/tools/${t.slug}/`) err(`tools.json ${t.slug}: bad canonical ${t.canonical}`);
  if (t.faq && (!Array.isArray(t.faq) || !t.faq.length)) err(`tools.json ${t.slug}: invalid faq`);
  if (t.faq) for (const f of t.faq) if (!f.q || !f.a) err(`tools.json ${t.slug}: incomplete FAQ entry`);
  if (t.howTo && (!Array.isArray(t.howTo.steps) || t.howTo.steps.length < 2)) err(`tools.json ${t.slug}: invalid howTo`);
}
if (slugs.size !== 248) err(`tools.json: ${slugs.size} unique slugs, expected 248`);

/* ---------- tool pages ---------- */
let faqPages = 0, howToPages = 0, twitterPages = 0, canonicalPages = 0;
function validJsonLd(html) {
  const out = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try { out.push(JSON.parse(m[1])); } catch (e) { err(`invalid JSON-LD: ${e.message}`); return null; }
  }
  return out;
}
for (const t of tools) {
  const rel = `tools/${t.slug}/index.html`;
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) { err(`${rel}: missing`); continue; }
  const html = fs.readFileSync(file, 'utf8');
  const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  const head = headMatch ? headMatch[1] : '';
  const title = (head.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const desc = (head.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || '';
  const canon = (head.match(/<link rel="canonical" href="([^"]*)"/i) || [])[1] || '';
  const robots = (head.match(/<meta name="robots" content="([^"]*)"/i) || [])[1] || '';
  const htmlTitle = title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
  const htmlDesc = desc.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  if (htmlTitle !== t.title) err(`${rel}: title does not match tools.json`);
  if (htmlDesc !== t.description) err(`${rel}: description does not match tools.json`);
  if (htmlTitle.length > 60) err(`${rel}: title ${htmlTitle.length} chars (>60)`);
  if (htmlDesc.length > 160) err(`${rel}: description ${htmlDesc.length} chars (>160)`);
  if (canon !== t.canonical) err(`${rel}: canonical ${canon} != ${t.canonical}`);
  if (canon.includes('?tool=') || /\/\?/.test(canon)) err(`${rel}: canonical uses query URL`);
  if (!/index\s*,\s*follow/i.test(robots)) err(`${rel}: robots is not index, follow`);
  const ogProps = ['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt'];
  for (const p of ogProps) if (!new RegExp(`property="${p}"\\s+content="[^"]+"`).test(head)) err(`${rel}: missing ${p}`);
  const twProps = ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'];
  for (const p of twProps) if (!new RegExp(`name="${p}"\\s+content="[^"]+"`).test(head)) err(`${rel}: missing ${p}`);
  if (/twitter:card/.test(head)) twitterPages++;
  if (canon === t.canonical) canonicalPages++;
  const lds = validJsonLd(head);
  if (lds) {
    const flat = [];
    for (const j of lds) {
      if (j['@graph']) flat.push(...j['@graph']); else flat.push(j);
    }
    const types = flat.map(x => x && x['@type']);
    const wa = flat.find(x => x && x['@type'] === 'WebApplication');
    if (!wa) err(`${rel}: missing WebApplication JSON-LD`);
    else if (wa.url !== t.canonical) err(`${rel}: WebApplication url != canonical`);
    const bl = flat.find(x => x && x['@type'] === 'BreadcrumbList');
    if (!bl || !Array.isArray(bl.itemListElement) || bl.itemListElement.length < 2) err(`${rel}: missing BreadcrumbList JSON-LD`);
    const faq = flat.filter(x => x && x['@type'] === 'FAQPage');
    const howto = flat.filter(x => x && x['@type'] === 'HowTo');
    if (faq.length > 1) err(`${rel}: duplicate FAQPage JSON-LD`);
    if (howto.length > 1) err(`${rel}: duplicate HowTo JSON-LD`);
    if (t.faq) {
      if (faq.length !== 1) err(`${rel}: missing FAQPage JSON-LD`);
      else {
        const qs = faq[0].mainEntity || [];
        if (qs.length !== t.faq.length) err(`${rel}: FAQ question count mismatch`);
        faqPages++;
      }
    } else if (faq.length) err(`${rel}: FAQPage present without tools.json faq`);
    if (t.howTo) {
      if (howto.length !== 1) err(`${rel}: missing HowTo JSON-LD`);
      else {
        const steps = howto[0].step || [];
        if (steps.length !== t.howTo.steps.length) err(`${rel}: HowTo step count mismatch`);
        howToPages++;
      }
    } else if (howto.length) err(`${rel}: HowTo present without tools.json howTo`);
    if (!types.includes('WebApplication')) err(`${rel}: WebApplication type missing`);
  }
  if (new Set([t.title]).size === 0) err(`${rel}: empty title`);
}

/* ---------- homepage ---------- */
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let itemList = null;
for (const m of home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
  let j; try { j = JSON.parse(m[1]); } catch { err('index.html: invalid JSON-LD'); continue; }
  if (j && j['@type'] === 'ItemList') itemList = j;
}
if (!itemList) err('index.html: ItemList JSON-LD missing');
else {
  const items = itemList.itemListElement || [];
  if (items.length !== 248) err(`index.html ItemList: ${items.length} items, expected 248`);
  const itemSlugs = new Set();
  for (const it of items) {
    if (String(it.url).includes('?tool=')) err(`index.html ItemList: query URL ${it.url}`);
    const m = String(it.url).match(/^https:\/\/cybershield-tools\.pages\.dev\/tools\/([^/]+)\/$/);
    if (!m || !slugs.has(m[1])) err(`index.html ItemList: bad URL ${it.url}`);
    else itemSlugs.add(m[1]);
  }
  if (itemSlugs.size !== 248) err(`index.html ItemList: ${itemSlugs.size} unique tool slugs, expected 248`);
}

/* shared app must not rewrite canonical to query URLs */
const jsDir = path.join(root, 'assets/js');
for (const name of fs.readdirSync(jsDir)) {
  const js = fs.readFileSync(path.join(jsDir, name), 'utf8');
  if (/canon\.href\s*=\s*["'`][^"'`]*\?tool=/.test(js)) err(`assets/js/${name}: canonical still rewritten to ?tool=`);
  if (/canon\.href\s*=\s*["'`][^"'`]*\?page=/.test(js)) err(`assets/js/${name}: canonical still rewritten to ?page=`);
  if (/canon\.href\s*=\s*url;/.test(js) && /\?page=|\?corner=|\?tool=/.test(js)) err(`assets/js/${name}: canonical still rewritten to a query URL`);
}

/* ---------- homepage metadata ---------- */
const homeTitle = (home.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
const homeDesc = (home.match(/<meta name="description" content="([^"]*)"/i) || [])[1] || '';
const unesc = s => String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'");
const ht = unesc(homeTitle), hd = unesc(homeDesc);
if (ht.length > 60) err(`index.html: title ${ht.length} chars (>60)`);
if (hd.length > 160) err(`index.html: description ${hd.length} chars (>160)`);
for (const p of ['og:title', 'twitter:title']) {
  const v = unesc((home.match(new RegExp(`(?:property|name)="${p}" content="([^"]*)"`)) || [])[1]);
  if (v !== ht) err(`index.html: ${p} does not match title`);
}
for (const p of ['og:description', 'twitter:description']) {
  const v = unesc((home.match(new RegExp(`(?:property|name)="${p}" content="([^"]*)"`)) || [])[1]);
  if (v !== hd) err(`index.html: ${p} does not match description`);
}

/* ---------- guides ---------- */
const guideDir = path.join(root, 'guides');
if (fs.existsSync(guideDir)) {
  for (const slug of fs.readdirSync(guideDir)) {
    const gfile = path.join(guideDir, slug, 'index.html');
    if (!fs.existsSync(gfile)) continue;
    const g = fs.readFileSync(gfile, 'utf8');
    const rel = `guides/${slug}/index.html`;
    const gt = unesc((g.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
    if (gt.length > 60) err(`${rel}: title ${gt.length} chars (>60)`);
    const gog = unesc((g.match(/<meta property="og:title" content="([^"]*)"/i) || [])[1] || '');
    const gtw = unesc((g.match(/<meta name="twitter:title" content="([^"]*)"/i) || [])[1] || '');
    const base = gt.replace(/\s*\|\s*CyberShield Tools$/, '');
    if (gog !== base) err(`${rel}: og:title does not match title`);
    if (gtw !== base) err(`${rel}: twitter:title does not match title`);
    let article = null;
    for (const m of g.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      let j; try { j = JSON.parse(m[1]); } catch (e) { err(`${rel}: invalid JSON-LD: ${e.message}`); continue; }
      const nodes = j && j['@graph'] ? j['@graph'] : [j];
      for (const n of nodes) if (n && n['@type'] === 'Article') article = n;
    }
    if (!article) err(`${rel}: Article JSON-LD missing`);
    else if (article.headline !== base) err(`${rel}: schema headline does not match title`);
  }
}

/* ---------- referenced local images/icons ---------- */
const missingAssets = new Set();
const assetRe = /(?:https?:\/\/cybershield-tools\.pages\.dev)?(\/(?:assets|favicon)[A-Za-z0-9_./-]*\.(?:png|jpe?g|webp|ico|svg|gif)|assets\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp|ico|svg|gif))/gi;
function scanAssets(text, rel) {
  for (const m of text.matchAll(assetRe)) {
    const p = m[1].startsWith('/') ? m[1] : '/' + m[1];
    if (!fs.existsSync(path.join(root, p.slice(1)))) missingAssets.add(`${p} (referenced by ${rel})`);
  }
}
for (const f of ['index.html', 'site.webmanifest']) scanAssets(fs.readFileSync(path.join(root, f), 'utf8'), f);
for (const t of tools) {
  const rel = `tools/${t.slug}/index.html`;
  if (fs.existsSync(path.join(root, rel))) scanAssets(fs.readFileSync(path.join(root, rel), 'utf8'), rel);
}
if (fs.existsSync(guideDir)) {
  for (const slug of fs.readdirSync(guideDir)) {
    const gfile = path.join(guideDir, slug, 'index.html');
    if (fs.existsSync(gfile)) scanAssets(fs.readFileSync(gfile, 'utf8'), `guides/${slug}/index.html`);
  }
}
for (const miss of missingAssets) err(`missing local image/icon: ${miss}`);

/* ---------- sitemap ---------- */
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
if (locs.length !== 282) err(`sitemap.xml: ${locs.length} URLs, expected 282`);
if (new Set(locs).size !== locs.length) err('sitemap.xml: duplicate URLs');
for (const t of tools) if (!locs.includes(t.canonical)) err(`sitemap.xml: missing ${t.canonical}`);
if (!locs.includes(`${SITE}/drop/`)) err('sitemap.xml: missing /drop/');
for (const u of locs) {
  if (!u.startsWith(`${SITE}/`)) err(`sitemap.xml: foreign URL ${u}`);
  if (u.includes('?tool=') || u.includes('?page=') || u.includes('?corner=')) err(`sitemap.xml: query URL ${u}`);
}
if (!sitemap.trim().startsWith('<?xml')) err('sitemap.xml: missing XML declaration');
if (!sitemap.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')) err('sitemap.xml: bad urlset');
const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m => m[1]);
if (lastmods.length !== locs.length) err('sitemap.xml: missing lastmod entries');
const today = new Date().toISOString().slice(0, 10);
for (const d of lastmods) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) err(`sitemap.xml: bad lastmod ${d}`);
  else if (d > today) err(`sitemap.xml: future lastmod ${d} (today ${today})`);
}
if (new Set(lastmods).size > 1) err(`sitemap.xml: inconsistent lastmod values (${[...new Set(lastmods)].join(', ')})`);

/* ---------- robots.txt ---------- */
const robotsTxt = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
const smLines = robotsTxt.split(/\r?\n/).filter(l => /^Sitemap:/i.test(l.trim()));
if (smLines.length !== 1) err(`robots.txt: expected 1 Sitemap line, found ${smLines.length}`);
if (!smLines.some(l => l.trim() === `Sitemap: ${SITE}/sitemap.xml`)) err('robots.txt: wrong sitemap URL');
for (const d of ['/?tool=', '/?page=', '/?corner=']) {
  if (!new RegExp(`^Disallow:\\s*${d.replace(/[?]/g, '\\?')}\\s*$`, 'mi').test(robotsTxt)) err(`robots.txt: missing Disallow: ${d}`);
}
if (/himanshu-pro01|github\.io/i.test(robotsTxt)) err('robots.txt: cross-site sitemap still listed');

/* ---------- llms.txt ---------- */
const llms = fs.readFileSync(path.join(root, 'llms.txt'), 'utf8');
let llmsTools = 0;
for (const t of tools) {
  if (llms.includes(t.canonical)) llmsTools++;
  else err(`llms.txt: missing ${t.canonical}`);
}
if (llmsTools !== 248) err(`llms.txt: lists ${llmsTools} tools, expected 248`);

const faqMissing = 248 - faqPages;
const howToMissing = 248 - howToPages;
console.log(`Checked ${tools.length} tool pages.`);
console.log(`Titles unique <=60: OK | Descriptions unique <=160: OK | Canonicals: ${canonicalPages}/248 | Twitter cards: ${twitterPages}/248`);
console.log(`FAQ schema: ${faqPages}/248 (${faqMissing} without) | HowTo schema: ${howToPages}/248 (${howToMissing} without)`);
console.log(`Homepage ItemList: ${itemList ? itemList.itemListElement.length : 0} URLs on /tools/<slug>/`);
console.log(`Sitemap URLs: ${locs.length} | robots.txt sitemap lines: ${smLines.length} | llms.txt tools: ${llmsTools}/248`);
console.log(`Errors: ${errors.length}`);
console.log(`Warnings: ${warnings.length}`);
if (errors.length) {
  for (const e of errors.slice(0, 40)) console.log(`ERROR: ${e}`);
  if (errors.length > 40) console.log(`... and ${errors.length - 40} more errors`);
  process.exit(1);
}
if (warnings.length) for (const w of warnings) console.log(`WARN: ${w}`);
console.log('PASS: 0 errors, 0 warnings.');
