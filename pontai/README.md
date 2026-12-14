# PONT AI landing page (pontai.gaa-tha.com)

A one-page static site plus a 404, living in this folder of the gaa-tha
marketing repo and deployed by the same Netlify site.

## Edit the copy

All words on the page live in **`src/site.mjs`**. Change them there, then
rebuild:

```bash
node pontai/build.mjs
```

That writes `index.html`, `404.html` and `sitemap.xml` in this folder (commit
them). The build has no dependencies (Node 18 or newer). It also refuses
copy that breaks the house rules: it flags em dashes, "TallyBridge", pricing
words and anything other than exactly one `h1`.

Inline markup in the copy: `[[words]]` gives the teal marker highlight and
`{{words}}` the red emphasis (problem section only).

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
| `src/site.mjs` | All copy, contact details, media flags |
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

- On the host `pontai.gaa-tha.com`, `/` serves `pontai/index.html`, and
  `/assets`, `/brand`, `/media`, the icons, `robots.txt` and `sitemap.xml`
  map into this folder. Any other path gets `pontai/404.html`.
- On the main domain, `gaa-tha.com/pontai` redirects to the subdomain, and
  `src/`, `tools/`, the build script and these notes are never served.

One-time setup, outside the repo:

1. **Cloudflare DNS:** `CNAME pontai → gaathar.netlify.app`, proxy **off**
   (grey cloud).
2. **Netlify:** Domain management → add `pontai.gaa-tha.com` as a domain
   alias, then wait for HTTPS to cover it.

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

Also see `CLAIMS.md`.
