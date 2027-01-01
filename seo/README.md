# SEO pack for CyberShield Tools static tool pages

This folder holds the SEO data and scripts for the 248 static tool pages at
`/tools/<slug>/index.html`.

## Files

- `tools.json` — data for all 248 tools: `slug`, `appId`, `pageType`, `title`,
  `description`, `canonical`, `lead`, `category`, `categoryName`, `faq` and
  `howTo` (only where visible page content supports them).
- `scripts/apply-seo.mjs` — applies the data to every tool page, fixes the
  homepage `ItemList` URLs and the shared app canonical conflict, rebuilds
  `sitemap.xml`, `robots.txt` and `llms.txt`.
- `scripts/verify-seo.mjs` — checks the applied result. It must report
  `0 errors` and `0 warnings`.
- `templates/` — reference templates for the tool head block, `sitemap.xml`,
  `robots.txt` and `llms.txt`.
- `examples/` — example `tools.json` entry and example generated head block.

## Run

From the repository root:

```sh
node seo/scripts/apply-seo.mjs . --date 2027-01-02
node seo/scripts/verify-seo.mjs .
```

`apply-seo.mjs` is safe to run again. It removes the old managed metadata block
(`<!-- seo:start --> ... <!-- seo:end -->`) and writes a fresh one.

## What the scripts change

1. All 248 tool pages get a unique title (<=60 chars), unique description
   (<=160 chars), self canonical on `/tools/<slug>/`, `robots: index, follow`,
   Open Graph tags, Twitter card tags and JSON-LD (`WebApplication`,
   `BreadcrumbList`, plus `FAQPage` or `HowTo` where the page content supports
   it). The page tool UI (CTA, inline tool, scripts) is not touched.
2. The homepage `ItemList` JSON-LD uses `/tools/<slug>/` for all 248 items.
3. The shared app scripts (`assets/js/s11`, `s12`, `s13`) no longer change the
   canonical to `?tool=`, `?page=` or `?corner=` URLs.
4. `sitemap.xml` is rebuilt with 282 URLs: 248 tool pages + 34 site pages
   (including `/drop/`, which was missing before).
5. `robots.txt` has one sitemap (this site), and disallows `/?tool=`,
   `/?page=` and `/?corner=`. The cross-site sitemap entry is removed.
6. `llms.txt` lists all 248 tools, grouped by category.

## Current gaps after apply

- 95 tool pages have no FAQ schema. These pages only show the generic
  "Common questions" boilerplate, not page-specific FAQ content.
- 115 tool pages have no HowTo schema because they have no visible ordered
  steps.
- All pages share one Open Graph image (`/assets/og-image.jpg`).

## Page types in tools.json

- `app` — the page links to the shared tool app with `/?tool=<id>`.
- `anchor` — the page links to an inline homepage tool with `/#<id>`.
- `inline` — the tool is contained directly in the static page.
