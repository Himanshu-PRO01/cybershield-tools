#!/usr/bin/env node
/* Apply the SEO pack to a CyberShield Tools checkout.
   Usage: node seo/scripts/apply-seo.mjs <root> [--date YYYY-MM-DD] */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const root = path.resolve(args.find(a => !a.startsWith('--')) || '.');
const dateIdx = args.indexOf('--date');
const date = dateIdx >= 0 && args[dateIdx + 1] ? args[dateIdx + 1] : new Date().toISOString().slice(0, 10);
const SITE = 'https://cybershield-tools.pages.dev';
const OG_IMAGE = `${SITE}/assets/og-image.jpg`;
const pack = JSON.parse(fs.readFileSync(path.join(root, 'seo/tools.json'), 'utf8'));
const tools = pack.tools;
if (!Array.isArray(tools) || tools.length !== 248) throw new Error(`Expected 248 tools, got ${tools && tools.length}`);

const decode = s => String(s || '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;|&#x27;|&rsquo;/g, "'").replace(/&mdash;/g, '—').replace(/&ndash;/g, '–')
  .replace(/&nbsp;/g, ' ').replace(/&euro;/g, '€').replace(/&times;/g, '×').replace(/&rarr;/g, '→')
  .replace(/&rsaquo;/g, '›');
const strip = s => decode(String(s || '')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<svg[\s\S]*?<\/svg>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const escText = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = s => escText(s).replace(/"/g, '&quot;');

function mapPageType(t) {
  if (t.pageType === 'app') return 'app';
  if (t.pageType === 'anchor') return 'anchor';
  return 'inline';
}
function appCategory(t) {
  if (t.category === 'security') return 'SecurityApplication';
  if (['calculators', 'business', 'student'].includes(t.category)) return 'FinanceApplication';
  if (['image-tools', 'pdf-tools', 'design', 'converters'].includes(t.category)) return 'MultimediaApplication';
  if (['developer', 'network'].includes(t.category)) return 'DeveloperApplication';
  return 'UtilitiesApplication';
}
function extractBreadcrumb(html) {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const sc of scripts) {
    let j;
    try { j = JSON.parse(sc[1]); } catch { continue; }
    const nodes = j && j['@graph'] ? j['@graph'] : [j];
    for (const n of nodes) {
      if (n && n['@type'] === 'BreadcrumbList' && Array.isArray(n.itemListElement)) return n;
    }
  }
  return null;
}
function buildSchemas(t, crumbs) {
  const out = [];
  out.push({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t.title.replace(/ — Free Online Tool$/, ''),
    url: t.canonical,
    description: t.description,
    applicationCategory: appCategory(t),
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'en',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }
  });
  if (crumbs) out.push(crumbs);
  else {
    const catUrl = t.category ? `${SITE}/tools/category/${t.category}/` : `${SITE}/tools/`;
    out.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: t.categoryName || 'All Tools', item: catUrl },
        { '@type': 'ListItem', position: 3, name: t.title.replace(/ — Free Online Tool$/, ''), item: t.canonical }
      ]
    });
  }
  if (Array.isArray(t.faq) && t.faq.length) {
    out.push({
      '@type': 'FAQPage',
      mainEntity: t.faq.map(x => ({
        '@type': 'Question',
        name: x.q,
        acceptedAnswer: { '@type': 'Answer', text: x.a }
      }))
    });
  }
  if (t.howTo && Array.isArray(t.howTo.steps) && t.howTo.steps.length >= 2) {
    out.push({
      '@type': 'HowTo',
      name: t.howTo.name,
      url: t.canonical,
      step: t.howTo.steps.map((text, i) => ({
        '@type': 'HowToStep',
        position: i + 1,
        name: text.length > 70 ? text.slice(0, 67).replace(/\s+\S*$/, '') + '…' : text,
        text
      }))
    });
  }
  return out;
}
function buildHeadBlock(t, crumbs) {
  const schemas = buildSchemas(t, crumbs);
  const ld = schemas.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n');
  return `<!-- seo:start -->\n`
    + `<title>${escText(t.title)}</title>\n`
    + `<meta name="description" content="${escAttr(t.description)}">\n`
    + `<link rel="canonical" href="${escAttr(t.canonical)}">\n`
    + `<meta name="robots" content="index, follow">\n`
    + `<meta property="og:type" content="website">\n`
    + `<meta property="og:site_name" content="CyberShield Tools">\n`
    + `<meta property="og:title" content="${escAttr(t.title)}">\n`
    + `<meta property="og:description" content="${escAttr(t.description)}">\n`
    + `<meta property="og:url" content="${escAttr(t.canonical)}">\n`
    + `<meta property="og:image" content="${OG_IMAGE}">\n`
    + `<meta property="og:image:width" content="1200">\n`
    + `<meta property="og:image:height" content="630">\n`
    + `<meta property="og:image:alt" content="CyberShield Tools — 248 free tools, no signup">\n`
    + `<meta name="twitter:card" content="summary_large_image">\n`
    + `<meta name="twitter:title" content="${escAttr(t.title)}">\n`
    + `<meta name="twitter:description" content="${escAttr(t.description)}">\n`
    + `<meta name="twitter:image" content="${OG_IMAGE}">\n`
    + ld + `\n<!-- seo:end -->\n`;
}
function rewriteToolPage(t) {
  const rel = path.join('tools', t.slug, 'index.html');
  const file = path.join(root, rel);
  const html = fs.readFileSync(file, 'utf8');
  const hm = html.match(/<head([^>]*)>([\s\S]*?)<\/head>/i);
  if (!hm) throw new Error(`No <head> in ${rel}`);
  const crumbs = extractBreadcrumb(html);
  let head = hm[2];
  head = head.replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->\s*/gi, '');
  head = head.replace(/<title>[\s\S]*?<\/title>\s*/gi, '');
  head = head.replace(/<meta\s+name=["']description["'][^>]*>\s*/gi, '');
  head = head.replace(/<link\s+rel=["']canonical["'][^>]*>\s*/gi, '');
  head = head.replace(/<meta\s+property=["']og:[^"']*["'][^>]*>\s*/gi, '');
  head = head.replace(/<meta\s+name=["']twitter:[^"']*["'][^>]*>\s*/gi, '');
  head = head.replace(/<meta\s+name=["']robots["'][^>]*>\s*/gi, '');
  head = head.replace(/<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  const newHead = `<head${hm[1]}>${head}${buildHeadBlock(t, crumbs)}</head>`;
  const out = html.slice(0, hm.index) + newHead + html.slice(hm.index + hm[0].length);
  fs.writeFileSync(file, out);
}

let updatedPages = 0;
for (const t of tools) { rewriteToolPage(t); updatedPages++; }

/* ---------- homepage: ItemList URLs + removal of conflicting canonical ---------- */
const indexFile = path.join(root, 'index.html');
let home = fs.readFileSync(indexFile, 'utf8');
const appMap = {};
for (const t of tools) if (t.appId) appMap[t.appId] = t.slug;
const alias = {
  'link-checker': 'scam-link-checker',
  'website-score': 'website-security-score',
  'message-checker': 'phishing-message-checker',
  'password': 'password-checker-plus-generator',
  'password-breach': 'password-breach-checker',
  'upi-checker': 'qr-upi-fraud-checker',
  'qr-scanner-tool': 'qr-scanner'
};
const slugSet = new Set(tools.map(t => t.slug));
let itemListCount = 0, itemListFixed = 0;
home = home.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi, (full, body) => {
  let j;
  try { j = JSON.parse(body); } catch { return full; }
  if (!j || j['@type'] !== 'ItemList' || !Array.isArray(j.itemListElement)) return full;
  itemListCount = j.itemListElement.length;
  for (const item of j.itemListElement) {
    const m = String(item.url || '').match(/\?tool=([a-z0-9-]+)/);
    if (m) {
      const slug = appMap[m[1]] || alias[m[1]];
      if (!slug || !slugSet.has(slug)) throw new Error(`No static page for ItemList tool id ${m[1]}`);
      item.url = `${SITE}/tools/${slug}/`;
      itemListFixed++;
    } else {
      const sm = String(item.url || '').match(/\/tools\/([^/]+)\/$/);
      if (!sm || !slugSet.has(sm[1])) throw new Error(`Unknown ItemList URL ${item.url}`);
    }
  }
  return `<script type="application/ld+json">${JSON.stringify(j)}</script>`;
});
if (itemListCount !== 248) throw new Error(`Homepage ItemList has ${itemListCount} items, expected 248`);
fs.writeFileSync(indexFile, home);

/* ---------- shared app scripts: stop canonical rewrites to query URLs ---------- */
const jsDir = path.join(root, 'assets/js');
for (const name of fs.readdirSync(jsDir)) {
  const file = path.join(jsDir, name);
  let js = fs.readFileSync(file, 'utf8');
  const before = js;
  js = js.replace(
    /if\(canon\)canon\.href="https:\/\/cybershield-tools\.pages\.dev\/\?tool="\+tool\.id;/g,
    '/* canonical stays on the static tool page; ?tool= is an app state only */'
  );
  js = js.replace(
    /setMeta\("og:url","https:\/\/cybershield-tools\.pages\.dev\/\?tool="\+tool\.id,true\);/g,
    '/* og:url stays on the static page */'
  );
  js = js.replace(
    /if\(canon\)canon\.href=url;\n/g,
    '/* canonical stays on the page; ?page=/?corner= are app states only */\n'
  );
  if (js !== before) fs.writeFileSync(file, js);
}

/* ---------- sitemap.xml (282 URLs: 248 tools + 34 site pages) ---------- */
const sitemapFile = path.join(root, 'sitemap.xml');
const oldSitemap = fs.existsSync(sitemapFile) ? fs.readFileSync(sitemapFile, 'utf8') : '';
const oldLocs = [...oldSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const oldMeta = {};
for (const m of oldSitemap.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]*)<\/lastmod><changefreq>([^<]*)<\/changefreq><priority>([^<]*)<\/priority><\/url>/g)) {
  oldMeta[m[1]] = { lastmod: m[2], changefreq: m[3], priority: m[4] };
}
const toolUrlSet = new Set(tools.map(t => t.canonical));
const nonTools = oldLocs.filter(u => !toolUrlSet.has(u) && !/\/tools\/[^/]+\/$/.test(u) || /\/tools\/category\//.test(u));
const sitePages = [...new Set(nonTools)];
if (!sitePages.includes(`${SITE}/drop/`)) sitePages.push(`${SITE}/drop/`);
// Keep site pages first, then the 248 tool pages.
const sitemapUrls = [
  ...sitePages.map(u => ({ loc: u, lastmod: date, changefreq: (oldMeta[u] && oldMeta[u].changefreq) || 'monthly', priority: (oldMeta[u] && oldMeta[u].priority) || (u === `${SITE}/` ? '1.0' : u === `${SITE}/tools/` ? '0.9' : '0.6') })),
  ...tools.map(t => ({ loc: t.canonical, lastmod: date, changefreq: 'monthly', priority: '0.8' }))
];
const seen = new Set();
const finalUrls = sitemapUrls.filter(x => (seen.has(x.loc) ? false : (seen.add(x.loc), true)));
if (finalUrls.length !== 282) throw new Error(`Sitemap has ${finalUrls.length} URLs, expected 282`);
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  + finalUrls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')
  + `\n</urlset>\n`;
fs.writeFileSync(sitemapFile, xml);

/* ---------- robots.txt ---------- */
fs.writeFileSync(path.join(root, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /?tool=\nDisallow: /?page=\nDisallow: /?corner=\n\nSitemap: ${SITE}/sitemap.xml\n`);

/* ---------- llms.txt: all 248 tools ---------- */
const byCat = new Map();
for (const t of tools) {
  const key = t.categoryName || 'Other Tools';
  if (!byCat.has(key)) byCat.set(key, []);
  byCat.get(key).push(t);
}
const cats = [...byCat.keys()].sort((a, b) => a.localeCompare(b));
let llms = `# CyberShield Tools\n\n`
  + `> 248 free online tools for India: scam and phishing checks, PDF and photo\n`
  + `> compressors, calculators, and student/office utilities. No signup.\n`
  + `> Most tools run entirely in the browser, so files and passwords stay on\n`
  + `> the user's device. Results of safety checks are pattern-based estimates,\n`
  + `> not a guarantee. For online fraud in India call 1930 or use\n`
  + `> cybercrime.gov.in.\n\n`
  + `Site: ${SITE}/\nAll tools: ${SITE}/tools/\nContact: rexterdev010@gmail.com\n\n`
  + `## All tools (248)\n\n`;
for (const cat of cats) {
  llms += `### ${cat}\n`;
  for (const t of byCat.get(cat).sort((a, b) => a.slug.localeCompare(b.slug))) {
    llms += `- ${t.title.replace(/ — Free Online Tool$/, '')}: ${t.canonical}\n`;
  }
  llms += `\n`;
}
llms += `## Categories\n`;
for (const cat of cats) {
  const t = byCat.get(cat)[0];
  const cu = t.category ? `${SITE}/tools/category/${t.category}/` : `${SITE}/tools/`;
  llms += `- ${cat}: ${cu}\n`;
}
llms += `\n## Guides\n`
  + `- How to spot a fake website or link: ${SITE}/guides/how-to-spot-a-fake-website-or-link/\n`
  + `- How UPI fraud works: ${SITE}/guides/how-upi-fraud-works/\n`
  + `- What to do after online fraud: ${SITE}/guides/what-to-do-after-online-fraud/\n`
  + `- 48-hour refund for frozen fraud money: ${SITE}/guides/48-hour-refund-frozen-fraud-money/\n`
  + `- Compress PDF to 100 KB for government forms: ${SITE}/guides/compress-pdf-to-100kb-for-government-forms/\n`;
fs.writeFileSync(path.join(root, 'llms.txt'), llms);

console.log(`Updated ${updatedPages} tool pages.`);
console.log(`Homepage ItemList: ${itemListCount} items, ${itemListFixed} query URLs changed to /tools/<slug>/.`);
console.log(`Sitemap: ${finalUrls.length} URLs (${tools.length} tools + ${finalUrls.length - tools.length} site pages).`);
console.log('robots.txt: 1 sitemap, disallow /?tool=, /?page=, /?corner=.');
console.log(`llms.txt: ${tools.length} tools listed.`);
console.log(`Lastmod date: ${date}`);
