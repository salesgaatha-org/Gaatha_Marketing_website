# PONT AI site (pontai.gaa-tha.com)

A static site living in this folder of the gaa-tha marketing repo and
deployed by the same Netlify site: the landing page, a blog
(`/blogs/`), an FAQ page (`/faqs/`) and a 404.

## Edit the copy

All words on the page live in **`src/site.mjs`**. Change them there, then
rebuild:

```bash
node pontai/build.mjs
```

That writes `index.html`, `404.html`, `blogs/`, `faqs/`, `sitemap.xml`,
`llms.txt` and `llms-full.txt` in this folder (commit them). The build has no
dependencies (Node 18 or newer). It also refuses copy that breaks the house
rules: it flags em and en dashes, "TallyBridge", the word "free" (except the first month offer), prices in blog posts, banned claims
("bank-grade", "100% secure" and so on), anything other than exactly one `h1`,
and any internal link that points at a page or anchor that doesn't exist.

Inline markup in the copy: `[[words]]` gives the teal marker highlight and
`{{words}}` the red emphasis (problem section only).

## Change a price

Prices live in one place: `plans` in `src/site.mjs`. Change `perMonth` there and
rebuild. The cards, totals, savings, FAQ answer, search data and `llms.txt` all
follow.

The two lines under the cards (setup cost and customisation) are `pricing.terms`
in the same file. The FAQ answer repeats them, so change both together.

## Write a blog post

Posts are Markdown files in **`content/blogs/<slug>.md`**. The file name is
the address: `content/blogs/excel-to-tally.md` becomes
`pontai.gaa-tha.com/blogs/excel-to-tally/`. Copy an existing post and keep
its shape.

Every post answers its question with PONT AI. Never teach readers how to do
it themselves with ChatGPT or Claude (no prompts, no do-it-yourself steps),
never explain how PONT AI is built inside (no agents, connections, ports or
encryption details), and don't write "what to look for in any tool"
checklists. Tally tips stay only where they help PONT AI match first time.

```
---
title: How to automate Tally: a practical guide to faster, checked entries
description: 140 to 158 characters for Google, main phrase near the start.
category: Tally
keywords: automate tally, tally automation, ai for tally
date: 2026-12-14
summary: A 40 to 60 word direct answer, shown as the "Quick answer" box.
takeaways:
- Short takeaway.
related: how-to-use-claude-for-accounting, excel-to-tally, is-ai-safe-for-accounting
faq:
- q: A question people ask?
  a: A 1 to 3 sentence answer.
---
Body in Markdown: ## and ### headings, paragraphs, - and 1. lists,
**bold**, [links](/blogs/slug/), | tables |, and three blocks:

:::chat
you: cash deposit 5 lakh city bank
pontai: Done. Contra voucher no. 4 posted in ABC International Pvt Ltd.
:::

:::note
A short tip.
:::

:::cta
```

- `category` is one of the names in `src/blog.mjs` (Tally, Accounting
  automation, Billing, AI for accounting).
- Add `updated: YYYY-MM-DD` when you revise a post; otherwise the date of the
  file's last commit is used.
- Order on the blog page and the footer's "Popular guides" are set in
  `src/blog.mjs`. New posts not listed there appear after the listed ones,
  newest first.
- Each post gets a share image if `og/blogs/<slug>.png` exists. Make them
  with `node pontai/build.mjs && node pontai/tools/make-blog-og.cjs && node pontai/build.mjs`
  (needs Playwright). Without one, the post uses the main `og.png`.
- Same rules as the landing page: only claims that `src/site.mjs` supports,
  no pricing, no em dashes, invented names only (`DEMO_NAMES`).

## Edit the FAQs

All questions on `/faqs/` live in **`src/faqs.mjs`**, grouped by topic. Each
question has an `id` that becomes its link (`/faqs/#q-<id>`), so keep the id
when you reword a question. Answers marked `landing(...)` reuse the landing
page's FAQ answer word for word.

## Search engines and AI assistants (SEO, AEO, GEO)

What the build produces for them, all from the same sources:

- A canonical URL, description, Open Graph and Twitter tags on every page;
  `article:` tags on posts.
- Structured data (JSON-LD): `SoftwareApplication`, `Organization` and
  `WebSite` on the home page; `Blog` on `/blogs/`; `BlogPosting`,
  `BreadcrumbList` and `FAQPage` on each post; `FAQPage` with all questions
  on `/faqs/`.
- `sitemap.xml` with every page and its last-changed date, and an RSS feed
  at `/blogs/feed.xml`.
- `llms.txt` (a short summary and every page link for AI assistants) and
  `llms-full.txt` (every FAQ answer and every guide in plain text).
- `robots.txt` that allows every crawler, AI crawlers named explicitly.
- Answer-first writing: each post opens with a "Quick answer", each heading
  is a question and its first lines answer it.

After each deploy that adds pages, submit `https://pontai.gaa-tha.com/sitemap.xml`
in Google Search Console and Bing Webmaster Tools (one-time setup: verify the
domain in each).

## Run it locally

The page uses root paths (`/assets/...`), so serve this folder as the web root:

```bash
cd pontai && python3 -m http.server 4173
```

Open http://localhost:4173. Add `?nointro` to skip the logo intro. The intro
also plays only once per browser session.

## Files

| Path | What it is |
|---|---|
| `src/site.mjs` | All landing page copy, contact details, media flags |
| `src/blog.mjs` | Blog page copy, categories, post order |
| `src/faqs.mjs` | Every question on the FAQ page |
| `content/blogs/` | The blog posts (Markdown) |
| `blogs/`, `faqs/` | Built pages (do not edit by hand) |
| `og/` | Share images for the blog and FAQ pages, made by `tools/make-blog-og.cjs` |
| `llms.txt`, `llms-full.txt` | Built summaries for AI assistants |
| `assets/content.css`, `assets/content.js` | Styles and the small script for the blog and FAQ pages (no animation libraries) |
| `src/icons.mjs` | The Lucide line icons the page uses (inner SVG only) |
| `build.mjs` | Turns the copy into HTML; every illustration is built in code |
| `assets/pontai.css` | Styles (inlined into the page at build time) |
| `assets/pontai.js` | Interactions and motion |
| `assets/vendor/` | GSAP 3.15 + ScrollTrigger, Lenis 1.3 (self-hosted) |
| `assets/fonts/` | Poppins 300 to 700, Latin subset plus the ₹ sign |
| `brand/` | Logo (light and dark), icon, mark |
| `media/` | Where the film goes (see below) |
| `og.png`, `tools/` | Social card (1200x630) and its source. Rebuild with `node pontai/tools/make-og.cjs` (needs Playwright) |
| `CLAIMS.md` | Claims the team must recheck before launch |

## Deploy

Nothing extra to run. The repo's GitHub Actions workflow
(`.github/workflows/deploy.yml`) runs `node pontai/build.mjs` on every push to
`main`, then deploys the whole repo to Netlify.

Routing happens in `netlify.toml`, in the block at the top of the redirects:

- On the host `pontai.gaa-tha.com`, `/` serves `pontai/index.html`;
  `/blogs/`, `/blogs/<slug>/` and `/faqs/` serve the built pages; and
  `/assets`, `/brand`, `/media`, `/og`, the icons, `robots.txt`,
  `sitemap.xml`, `llms.txt`, `llms-full.txt` and `/blogs/feed.xml` map into
  this folder. `/blog`, `/faq`, `/FAQs` and `/FAQ` redirect to the canonical
  addresses. Any other path gets `pontai/404.html`.
- On the main domain, `gaa-tha.com/pontai` redirects to the subdomain, and
  `src/`, `tools/`, the build script and these notes are never served.

One-time setup, outside the repo:

1. **Cloudflare DNS:** `CNAME pontai → gaathar.netlify.app`, proxy **off**
   (grey cloud).
2. **Netlify:** Domain management → add `pontai.gaa-tha.com` as a domain
   alias, then wait for HTTPS to cover it.

## Brochure

`brochure/pont-ai-brochure.pdf` is a 14 page A4 brochure: one idea per page,
in words a ten year old understands. Its words and layout live in
`tools/make-brochure.mjs`, its font, icons and QR code in `tools/brochure/`;
prices and contact details come from `src/site.mjs`. After changing either, rebuild it (needs Playwright):

```bash
node pontai/tools/make-brochure.mjs
```

## Motion and accessibility

- Signature moments: logo intro (first visit per session), the P's bars
  becoming the hero prompt, the pinned problem clock, the pinned bridge
  journey, the pinned checks around the voucher, the set-up timeline, and
  the answer card folding back into the P.
- The pinned and horizontal sequences run at 900 px and wider. Below that,
  each one is a simpler stacked version.
- With `prefers-reduced-motion`, there is no intro, no pinning, no smooth
  scrolling and no typing; sections just fade in.
- Without JavaScript, every section shows its finished state.
- Tabs follow the ARIA tabs pattern (arrow keys, Home, End). FAQ items are
  buttons with `aria-expanded`.

## Film

Add the files to `media/` and switch the flags on in `src/site.mjs`:

- `media.film`: `media/pont-ai-film.mp4`, opened by "Watch the film"
  (until then the modal says the film is on its way)
- `media.teaser`: `media/pont-ai-teaser.mp4`, about 8 s, muted loop inside the button
- `media.poster`: `media/pont-ai-film-poster.jpg`, 1280x720

## Open TODOs

| Tag | Where | What |
|---|---|---|
| `TODO(media)` | `src/site.mjs` → `media` | Add the film, the 8 s teaser and a poster frame, then set the flags |
| `TODO(legal)` | `src/site.mjs` → `footer`, `build.mjs` footer | Privacy policy and Terms links, commented out until the pages exist |
| `TODO(content)` | `src/site.mjs` → `security.tiles[3]` | Penetration test wording and date (tile body is a placeholder) |
| `TODO(content)` | `src/site.mjs` → `cta.sub` | Confirm the demo length (20 minutes) |
| `TODO(content)` | `src/site.mjs` → `who.roles` | How Super Admin differs from Admin |
| `TODO(content)` | `src/site.mjs` → `faq.h2` | FAQ heading ("Questions, answered.") was not in the brief |

Also see `CLAIMS.md`, which lists claims in the blog posts to confirm as well.
