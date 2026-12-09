# Alomari Tech website

Source for [alomaritech.xyz](https://alomaritech.xyz), a static site served by GitHub Pages. There is no build step: every file here is published as it is.

## Structure

```
index.html              Homepage
privacy/ terms/ cookies/ legal/   Legal pages (each is an index.html)
404.html                Page shown for unknown addresses
privacy.html, terms.html, cookies.html   Redirects from the old addresses
favicon.svg             Browser tab icon (switches colour in dark mode)
assets/css/site.css     All styles
assets/js/site.js       Navigation, animations, pricing, FAQ and the enquiry form
assets/js/phone.js      Phone field with country picker (loads phone-lib.js)
assets/js/local-preview.js   Lets the site open straight from a folder; does nothing online
assets/fonts/           Inter, served from this domain
assets/img/             Team photos and phone-field flags
assets/brand/           Logo, favicons and the social sharing image
assets/logos/           Technology logos
.github/workflows/supabase-keepalive.yml   Keeps the form backend active
CNAME, robots.txt, sitemap.xml, llms.txt
```

## Enquiry form

The form posts JSON to the Supabase function `submit-lead`
(`SUBMIT_URL` at the top of `assets/js/site.js`). The fields are the same as the previous version
of the site, so the existing function and email confirmations keep working unchanged.

## Publishing from a branch

1. Push this folder to a new branch, for example `redesign`.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `redesign` and `/ (root)`, then save.
4. Keep the custom domain set to `alomaritech.xyz` and **Enforce HTTPS** switched on.

To go back, select the previous branch in the same place.

## Editing

- Text lives directly in the HTML files.
- Plan prices are in `index.html` (`data-m` holds the monthly price; the yearly price is 20% less, calculated in `site.js`).
- Update the "Last updated" date at the top of a legal page whenever its wording changes.
