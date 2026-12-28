# AdSense setup notes (do these when you move to your own domain)

Your pages already include the AdSense snippet (`ca-pub-8354344906960449`), `ads.txt` and the
`google-adsense-account` meta tag on the homepage.

## 1. Before applying / re-applying
- Use your own domain (not `*.pages.dev`). Update canonical URLs, `sitemap.xml`, `robots.txt`
  sitemap line, Open Graph URLs and `security.txt` to the new domain.
- Submit the sitemap in Search Console and wait until the main pages show as indexed.
- Keep only pages with real content in the sitemap (thin pages are `noindex` until they get a proper article).

## 2. CSP changes needed before ads can show (`_headers`)
The current CSP blocks Google's ad domains, so ads will not render. When AdSense approves the site,
add the domains from Google's own CSP guidance for AdSense (check Google's current page, it changes):
- `script-src`: https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com https://www.googletagservices.com
- `frame-src`: https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com
- `img-src`: https://pagead2.googlesyndication.com https://www.google.com (ads can load images from other hosts, so test)
- `connect-src`: https://pagead2.googlesyndication.com
Do NOT loosen the CSP on tool pages that handle sensitive input (password tools, encrypt/decrypt, JWT, file tools);
scope the relaxed CSP to pages that actually show ads, using separate blocks in `_headers`.

## 3. Policy text
When ads go live, update `/privacy/` and `/cookies/` (they must say Google and partners use cookies, and
how users can opt out), and replace any "no third-party scripts" claims on pages that load ads.
Make sure the cookie banner's Reject choice really prevents the ad script from loading on those pages.

## 4. Content
Ad networks want original, useful content. Keep adding real guides and expand tool pages
(see `docs/thin-pages.txt` for the pages that are currently `noindex`). When you add real content to a page,
delete the `<meta name="robots" content="noindex, follow">` line and add the URL back to `sitemap.xml`.
