# Trusted Bulgarian Homes — plain HTML version

Plain HTML, CSS and JavaScript. No Node.js, no build step, no server needed.

**To view it:** double-click `index.html` (opens in your browser).
**To publish it:** upload the whole folder to any web host, or push it to GitHub and turn on GitHub Pages.

## What's where

```
index.html            Home page
buying-safely.html    Our 22-point check
how-it-works.html     The buying process
services.html         Services and fees
properties.html       Property list with filters
properties/*.html     One page per property
guide.html            Buyer's guide + FAQ
guide/*.html          One page per article
about.html, contact.html, privacy.html, cookies.html, terms.html, 404.html
css/style.css         All styles (numbered sections, see the top of the file)
css/fonts.css         The two fonts, embedded (no Google Fonts; don't edit)
js/main.js            All scripts: menu, animations, filters, photo gallery, contact form
images/               Put your own photos here
favicon.svg, robots.txt, sitemap.xml
```

## Common changes

Tip: in VS Code, **Edit → Replace in Files** (Ctrl+Shift+H) changes text in every page at once.

| Change | How |
| --- | --- |
| Email, phone, WhatsApp | Replace in Files: `hello@trustedbulgarianhomes.co.uk`, `+44 20 7946 0123`, `442079460123` |
| Company name / number | Replace in Files: `Trusted Bulgarian Homes Ltd`, `00000000` |
| Momchil's surname | Replace in Files: `[Surname]` |
| Menu or footer links | They are copied in every page, between the `HEADER` / `FOOTER` comments. Use Replace in Files. |
| Remove the "Preview version" bar | Delete the block under the `PREVIEW BANNER` comment in every page (or delete `.preview-banner` styles) |
| Colours | Top of `css/style.css`, section 1 (`--navy-900`, `--gold-500`, …) |
| Contact form sending | In `contact.html`, find `data-endpoint=""` and paste your form-service URL (e.g. Formspree) between the quotes. While it is empty, the form opens the visitor's email app instead. |

## Add a property

1. Copy a file in `properties/`, e.g. `ski-apartment-bansko.html` → `sunny-beach-studio.html`.
2. In the new file, change the title, description (the `<title>` and `<meta name="description">` at the top), price, facts, text, features and photos.
   The photo gallery uses the images in the gallery block **and** the list in `data-images` on the `<dialog class="lightbox">` near the bottom — update both.
3. Open `properties.html`, copy one `<article class="pcard" ...>` block and edit it. Keep the `data-region`, `data-type`, `data-price` and `data-beds` values correct — the filters use them.
   Regions: `coast`, `mountains`, `countryside`, `cities`.
4. Optional: also add the card to the "Featured properties" section of `index.html`.
5. Add the new address to `sitemap.xml`.

Your own photos: put them in `images/properties/` and use e.g. `src="../images/properties/studio-1.jpg"` (from a property page) or `src="images/properties/studio-1.jpg"` (from `properties.html`). You can delete the `srcset` attribute when using your own photos.

## Add a guide article

Copy a file in `guide/`, edit it, then copy a `<article class="gcard">` card on `guide.html` and point it to the new page.

## Before going live

- [ ] Real contact details, company name/number, address (also in `privacy.html` and `terms.html`)
- [ ] Remove the preview banner
- [ ] Connect the contact form (`data-endpoint` in `contact.html`)
- [ ] Domain: Replace in Files `https://www.trustedbulgarianhomes.co.uk` (canonical links, `sitemap.xml`, `robots.txt`)
- [ ] Real properties, real reviews (remove the "Sample review" badges), Momchil's story and photo
- [ ] Confirm every claim is true (licensed lawyers/notaries, fixed fees, reply time) and have legal pages reviewed
# Trusted_Bulgarian_Homes
