# Agra Fast Food: website

The website for **Agra Fast Food (Agra Take Away Indiano)**, Via Giuseppe Petroni 23B, 40126 Bologna.
It is Italian by default and has an English switch.

---

## 1. Before you publish: things the owner must confirm

These details could not be verified from public sources, or the sources disagree. The site works now. Correct these before it goes live.

| # | What | Where to fix | Status now |
|---|------|--------------|------------|
| 1 | **Prices.** These come from a snapshot of agra-take-away-indiano.it, plus Just Eat for the combo deals and Indian Kebab. Delivery apps show different prices (Deliveroo and Glovo are not used). | `data/menu.json` | Check every price. Once a price is confirmed, delete that item's `"source"` field. |
| 2 | **Missing prices.** Seekh Kebab, Chana Masala, Chana Chawal, Samosa, Allo ki Tikki, Mix Pakora, Kima Nan, Sprite, Acqua frizzante and Tè alla pesca have no price yet. | `data/menu.json` (`"price": null`) | They show "Prezzo in negozio" (price in store). Add the prices, or set `"showUnpriced": false` in `site.json` to hide them. |
| 3 | **Dishes not listed.** Plain Nan, Chapati, Patate fritte, Mozzarella sticks and others appear on the delivery apps, but the official menu snapshot had no price for them. | `data/menu.json` | Add them if they are on the counter menu. |
| 4 | **Opening hours.** Public listings say Mon–Sat 12:00–23:00. Sunday is unknown. | `data/site.json` → `hours`, then set `"hoursConfirmed": true` | The page shows a "please call to confirm" note until this is set. |
| 5 | **Phone.** Google lists +39 051 991 1715. TripAdvisor lists +39 051 049 7063. | `data/site.json` + `index.html` (SEO DATA block) | 051 991 1715 is used. |
| 6 | **Direct online ordering.** The existing site agra-take-away-indiano.it looks like it runs on Just Eat's restaurant-website service, but it could not be opened during setup to test it. | `data/site.json` → `links.directOrder` | Empty, so the "Ordina online" button is hidden. Phone ordering is the main direct option. |
| 7 | **WhatsApp.** Only add it if the owner wants orders by WhatsApp. | `data/site.json` → `whatsapp` (e.g. `"+39 3xx xxx xxxx"`) | Empty, so the button is hidden. |
| 8 | **Deliveroo listing.** The Deliveroo URL (`agra-2-indian-take-away`, Centro Storico) is the one you gave me, and Deliveroo lists it as "Agra take away indiano". Its page doesn't show the street address, so tap through once to confirm it's this shop. | `data/site.json` → `links.deliveroo` | Linked. |
| 9 | **Glovo listing.** Found as "Agra Fast Food", Bologna (`agra-fast-food-bol`). | `data/site.json` → `links.glovo` | Linked. Tap through once to confirm. |
| 10 | **Google rating.** Third-party sites quote different numbers (about 4.5–4.6 from ~400 reviews), so no rating is shown. | `data/site.json` → `google.rating`, `google.reviewCount` | Hidden. Copy the exact figures from Google Maps to show them. |
| 11 | **Company name and P.IVA.** Italian law requires the VAT number on a business website. | `data/site.json` → `legalName`, `vatNumber`; also `privacy.html` | Empty. |
| 12 | **Privacy and cookie pages.** These are drafts. | `privacy.html`, `cookie.html` (yellow fields) | Have them checked. |
| 13 | **Photos.** The site currently uses a custom illustration, not photos (see section 3). | `images/` | Add real photos of Agra's food. |
| 14 | **Logo.** "Agra" plus an orange "A" is a temporary text logo, not an official one. | `index.html`, `images/favicon.svg` | Replace it if Agra has a real logo. |

---

## 2. What's inside

```
index.html          the homepage (all sections)
privacy.html        privacy policy (draft)
cookie.html         cookie policy (draft)
404.html            "page not found"
css/styles.css      all styling
js/main.js          menu rendering, language switch, mobile menu, map
js/i18n.js          every text in Italian and English
data/menu.json      ← dishes, descriptions, prices
data/site.json      ← phone, links, opening hours, settings
images/             illustration, favicon, social-share image, dish photos (images/dishes/)
fonts/              Poppins + DM Sans, hosted on the site itself (no Google Fonts requests)
robots.txt, sitemap.xml
scripts/set-domain.mjs   sets your domain in one command
netlify.toml        optional, for Netlify hosting
```

**Why plain HTML instead of Next.js?** A one-page restaurant site doesn't need a framework. With no build step the owner can edit a JSON file and re-upload it, free static hosts serve it directly, the page loads fast (about 100 KB compressed, with no third-party scripts), and nothing needs updating or patching over the years. If Agra later wants online payments or a booking system, the design can move to Next.js.

**Privacy by design:** no analytics, no tracking, no cookies set by the site. The Google map only loads when a visitor taps "Mostra la mappa", so no cookie banner is needed. If you ever add Google Analytics or similar, you'll need a consent banner.

---

## 3. How to edit

### Preview on your computer
The menu is loaded from JSON, so open the folder through a small local server, not by double-clicking `index.html`:

```bash
cd agra-site
python3 -m http.server 8000      # then open http://localhost:8000
# or: npx serve .
```

### Change a price or a dish (`data/menu.json`)
Each dish looks like this:
```json
{ "id": "chicken-biryani", "name": "Chicken Biryani", "price": 6.6, "veg": false,
  "popular": false, "image": "",
  "desc": { "it": "Riso con pollo e salsa indiana", "en": "Rice with chicken and Indian sauce" } }
```
- `price`: use a dot, not a comma (`6.6` shows as 6,60 €). Use `null` if the price is unknown.
- `veg: true` shows the green "Veg" badge and includes the dish in the "Solo vegetariano" filter.
- `popular: true` shows a "Popolare" tag. Use it only for real best-sellers.
- To **add** a dish, copy a block, change the `id` (lowercase, dashes), and keep the commas between blocks.
- To **remove** a dish, delete its block and the comma before it.
- To **reorder**, move blocks. Categories appear in the order they are listed.
- After editing, paste the file into jsonlint.com to check that no comma is missing.

### Add food photos
1. Save the photo as `.webp` or `.jpg`, square, about 400×400 px and under 80 KB (squoosh.app is free).
2. Put it in `images/dishes/`, e.g. `images/dishes/chicken-biryani.webp`.
3. In `menu.json`, set `"image": "images/dishes/chicken-biryani.webp"`.

The dish then shows with a thumbnail. Dishes without a photo show text only.

**Hero image:** to use a real photo instead of the illustration, put it at `images/hero.webp` (about 1200×1200 px, under 200 KB). Then in `index.html`, change `src="images/hero-spread.svg"` to `src="images/hero.webp"`. A photo on a dark or transparent background works best.

### Change ordering links, phone, hours (`data/site.json`)
- `links.justeat`, `links.glovo`, `links.deliveroo`: the restaurant's own listing URLs.
- `links.directOrder`: a working direct-order page (leave `""` to hide the button).
- `whatsapp`: a number like `"+39 333 1234567"` (leave `""` to hide).
- `hours`: `"open": "12:00", "close": "23:00"`. Leave both empty for a closed day, and set `"hoursConfirmed": true` once correct.
- If you change the **phone or address**, also update the `SEO DATA` block near the top of `index.html`, and the text in `index.html` and `privacy.html`.

### Change wording
All visible text is in `js/i18n.js`, in Italian (`it`) and English (`en`). The Italian text in `index.html` is what Google reads, so if you reword a headline, change it in both places.

---

## 4. Deploy (free)

Pick **one** of these. All three are free for a site like this and include HTTPS.

**A. Netlify (easiest, no account knowledge needed)**
1. Create a free account at netlify.com.
2. Go to *Add new site → Deploy manually* and drag the whole `agra-site` folder onto the page.
3. The site is live at a `*.netlify.app` address. To update it later, drag the folder again.

**B. Cloudflare Pages** (very fast in Europe): *Workers & Pages → Create → Pages → Upload assets*, then upload the folder.

**C. GitHub Pages**: push the folder to a GitHub repository, then *Settings → Pages → Deploy from branch → main / root*.

### Connect a custom domain
1. Buy a domain (e.g. a `.it`) from an Italian or EU registrar such as Aruba, Register.it or OVH. Check current prices, as they vary.
2. In Netlify or Cloudflare, go to *Domain management → Add domain* and follow the DNS instructions (usually a CNAME for `www` and an A/ALIAS record for the root domain). HTTPS is switched on automatically.
3. On your computer, set the domain in the SEO files and re-upload:
   ```bash
   node scripts/set-domain.mjs https://www.your-domain.it
   ```
   This updates `index.html` (canonical, Open Graph, structured data), `robots.txt` and `sitemap.xml`. Until you run it, they point to the placeholder `https://www.example.it`.

### After going live
- **Google Business Profile**: set the website field to the new domain. This matters most for local search.
- **Google Search Console**: add the domain and submit `https://your-domain/sitemap.xml`.
- Add the same website link on Just Eat, Glovo, Deliveroo, Instagram and Facebook if you can.
- Once hours are confirmed, you can add `openingHoursSpecification` to the SEO DATA block in `index.html`.

---

## 5. Notes
- The `claude:search` meta tag in `index.html` is only used by the Claude preview. You can delete it.
- Platform names (Just Eat, Glovo, Deliveroo) are shown as text only. No platform logos are used.
- Tested in Chromium at 390 px (phone), 820 px (tablet) and 1440 px (desktop): navigation, search, vegetarian filter, language switch, map loading and link targets, with no console errors.
