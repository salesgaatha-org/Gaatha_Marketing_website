# gaa-tha content

Everything under `content/` is the source of truth for the generated pages.
`node build/build.js` renders it into static HTML (services, case studies,
hubs, 404, sitemap, llms.txt, llms-full.txt) plus a clean Markdown copy of
every service, practice and blog page at the same URL + `.md` (linked from
each page with `rel="alternate" type="text/markdown"` and from llms.txt, for AI
assistants), and syncs the shared header/footer into the hand-written pages. Nothing on the live site depends on client-side JS to
show text — crawlers and AI tools get finished HTML.

Admin overrides (images, metrics, quotes, publish toggles) live in Firebase
under `cms/…` and are merged on top of these files at build time. The admin
panel is `content-admin.html`.

## Files

| Path | What |
|---|---|
| `site.json` | Brand facts, contact, socials, stats, `knowsAbout` topics — used by schema and llms.txt |
| `groups.json` | The service practices (seven core + Outsourcing & White-Label, which has its own nav item via `ownNav`) (hubs at `/services/<group>`) |
| `services/<slug>.json` | One record per service page (`/services/<slug>`) |
| `case-studies/<slug>.json` | One record per case study (`/work/<slug>`) |
| `clients.json` | Client roster: logo, industry, show-on-logo-wall |
| `posts.json` | Registry of blog posts (existing + generated) for "related reading" |
| `blog/<slug>.json` | Generated posts (drafts stay `published: false`) |
| `faqs-commerce.json` | FAQ groups 08–11 — commerce, case studies, websites/Shopify/apps, AI/automation/ERP (rendered into faq.html and llms-full.txt) |

## Service record

```jsonc
{
  "slug": "meta-ads-agency",          // URL: /services/meta-ads-agency
  "group": "growth-marketing",         // key in groups.json
  "order": 3,                          // position inside the group
  "published": true,                   // false = not rendered, not in sitemap
  "name": "Meta Ads Agency",           // H1 — the exact keyword phrase
  "shortName": "Meta ads",             // menus, cards, chips
  "promise": "…",                      // one line under the name on cards
  "intro": "…",                        // 40–60 words, answer-first, self-contained
  "glance": { "bestFor": "…", "timeline": "…", "model": "…", "channels": "…" },
  "whatIs": ["definition-first paragraph", "second short paragraph"],
  "included": ["6–10 deliverable bullets"],
  "steps": [{ "title": "…", "text": "…" }],      // exactly 5
  "deliverables": ["tangible outputs"],
  "tools": ["text chips only — never third-party logos"],
  "pricing": "one line, no prices",
  "faq": [{ "q": "…", "a": "…" }],                // 5–8, answer-first, 2–4 sentences
  "related": ["slug", "slug", "slug", "cross-group-slug"],
  "reading": ["blog-seo-aeo-geo-guide"],          // 2–3 keys from posts.json
  "existingPage": "/reels",                       // optional: the craft page it extends
  "images": {                                     // files live in assets/services/ and assets/og/services/
    "hero": { "src": "/assets/services/<slug>-hero.webp", "width": 1600, "height": 893, "srcset": "…-hero-800.webp 800w, …-hero.webp 1600w" },
    "card": { "src": "/assets/services/<slug>-card.webp", "width": 960, "height": 717 },
    "og":   { "src": "/assets/og/services/<slug>.jpg", "width": 1200, "height": 630 }
  },                                              // an admin-set slot overrides just that slot
  "meta": { "title": "≤60 chars", "description": "≤155 chars" },
  "updated": "2026-09-25"
}
```

Optional `international` block — adds a "For US & UK agencies and brands" section
(`#international`) to the service page, its FAQs to the page FAQ and FAQPage schema,
and US/UK/CA/AU to the Service schema's areaServed. The shared terms (hours, NDA,
non-solicitation, pilot, payment) come from `groups.json → outsourcing.terms`, so
they are edited in one place:

```jsonc
"international": {
  "title": "White-label Shopify development for US and UK agencies and brands",
  "text": "two sentences",
  "points": ["3–4 service-specific bullets"],
  "faq": [{ "q": "…", "a": "…" }],   // 2, phrased the way US/UK buyers ask
  "guide": "outsource-shopify-development-to-india"   // blog slug
}
```

The outsourcing practice (`/services/outsourcing`) owns no pages of its own: its
`services` list points at existing service pages (`#international`), and `ownNav`
gives it its own top-level menu item instead of a mega-menu column.

Blog `category` must match a filter chip on `blog.html`: Marketing, Branding &
Design, AI & Creative, Search & AI, Commerce, Shopify, Websites & Apps, AI &
Software, B2B & Manufacturing, Case Stories.

Blog posts take the same image object as `image` (cover, `assets/blog/`) plus an
`ogImage` path (`assets/og/blog/`); without an image the `cover: "cov-*"` colour
block shows instead. Pages with no image of their own share `site.json → ogImage`
(`assets/og-default.jpg`).

Case studies pull in automatically: any published case whose `services`
array contains this slug is shown in the Proof block (max 3).

## Case-study record

```jsonc
{
  "slug": "charliee",
  "published": false,                  // stays off until the client approves
  "featured": false,
  "client": "charliee",                // key in clients.json (logo comes from there)
  "headline": "outcome headline (H1)",
  "summary": "one line",
  "answer": "40–60 words, answer-first: who we are to this brand and what we run",
  "industry": "FMCG / packaged snacks",
  "location": "Gujarat & Mumbai",
  "duration": "TODO-DATA",
  "channels": "…",
  "filters": ["websites-shopify", "performance-ads"],   // /work filter chips
  "services": ["shopify-development", "…"],             // service slugs used
  "metrics": [{ "label": "Website orders", "value": "TODO-DATA" }],
  "challenge": ["para", "para"],
  "workstreams": [{ "title": "Shopify website", "text": "…" }],
  "results": ["para"],
  "quote": { "text": "", "name": "", "role": "" },      // hidden while empty
  "gallery": 6,                                          // number of 4:5 slots
  "galleryNotes": ["Blinkit growth dashboard", "…"],     // label per gallery slot
  "faq": [{ "q": "…", "a": "…" }],                      // optional; adds FAQPage schema
  "video": "",                                           // optional embed URL
  "images": { "hero": "", "card": "", "og": "" },        // admin-managed media ids/urls
  "meta": { "title": "…", "description": "…" },
  "updated": "2026-09-25"
}
```

Any value equal to `TODO-DATA` (or an empty string) is treated as unfilled:
the field is hidden on the page rather than rendered.

## Honesty rules

- No invented numbers, quotes, logos or client claims.
- Metrics stay `TODO-DATA` until the team fills them from real reports.
- Third-party platform names are text, never logos.

## People, countries, sources and visitor numbers

- `authors.json`: the two founders. `writes` lists the guides Getansh signs; everything else is signed by the entry with `"default": true`. Each person gets a page at `/team/<slug>`.
- `countries/*.json`: the US and UK pages (`/services/outsourcing-usa`, `/services/outsourcing-uk`). Say plainly where a client is: New Rave is in Canada.
- `sources` on a guide (`blog/*.json`, `posts.json`): `title`, `publisher`, `url`. Any figure that is not our own needs one, or it does not go in.
- `website-screens.json`: `sections` and `faq` are the longer text on each client website page.
- "Read next" on every guide is chosen by the build, which makes sure each guide is linked from at least three others.
- `/gaatha-track.js` is Google Analytics (the ID is the first line). It records page views, `generate_lead` (form sent), `contact` (phone, email, WhatsApp taps) and `ai_visit` (which AI assistant sent the visitor). It never sends what is typed in the form, and sets no analytics cookies in the UK, EEA or Switzerland. If this changes, update `/privacy`.
- Style and script links get a `?v=` mark from the build. Cloudflare keeps `.css` and `.js` for four hours, so without it a returning visitor sees a new page in an old stylesheet.
