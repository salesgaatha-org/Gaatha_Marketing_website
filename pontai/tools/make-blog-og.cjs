// Renders 1200x630 share images for the blog and FAQ pages:
//   og/blogs/<slug>.png for each post, og/blogs.png and og/faqs.png.
// Run after `node pontai/build.mjs` (it reads the built pages), then build
// again so the pages point at the new images:
//   node pontai/build.mjs && node pontai/tools/make-blog-og.cjs && node pontai/build.mjs
// Needs Playwright with Chromium.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TMP = path.join(__dirname, '_og.html');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const pick = (html, re) => { const m = html.match(re); if (!m) throw new Error('not found: ' + re); return m[1] || m[0]; };
const logo = (file) => read(file).replace(/<title>.*?<\/title>/, '');

function page(css, { dark, kicker, title, right }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}
html, body { margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: ${dark ? 'radial-gradient(60% 90% at 90% 0%, rgba(18,181,166,.3), transparent 70%), #08313A' : '#EEF6F4'}; color: ${dark ? '#EEF6F4' : '#08313A'}; }
.og-dots { position: absolute; inset: 0; background-image: radial-gradient(circle, ${dark ? 'rgba(238,246,244,.12)' : 'rgba(8,49,58,.12)'} 1.2px, transparent 1.7px); background-size: 28px 28px; -webkit-mask-image: radial-gradient(ellipse 70% 80% at 20% 40%, #000, transparent 80%); }
.og-l { position: absolute; left: 72px; top: 64px; }
.og-l svg { height: 40px; width: auto; }
.og-k { position: absolute; left: 72px; top: 170px; }
.og-t { position: absolute; left: 72px; top: 222px; width: 560px; font-size: 50px; line-height: 1.08; font-weight: 700; letter-spacing: -.028em; text-wrap: balance; }
.og-u { position: absolute; left: 72px; bottom: 60px; font-size: 20px; font-weight: 500; opacity: .72; }
.og-r { position: absolute; right: 64px; top: 50%; transform: translateY(-50%); width: 470px; }
.og-r .cover { box-shadow: 0 30px 60px -30px rgba(8,49,58,.45); }
.og-q { display: flex; flex-direction: column; gap: 12px; }
.og-q .s { display: flex; align-items: center; gap: 12px; height: 64px; padding: 0 24px; border-radius: 999px; background: #fff; color: rgba(8,49,58,.6); font-size: 20px; }
.og-q .s svg { width: 22px; height: 22px; }
.og-q .q { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 22px; border-radius: 18px; background: rgba(238,246,244,.08); box-shadow: inset 0 0 0 1px rgba(238,246,244,.16); font-size: 19px; font-weight: 600; }
.og-q .q i { flex: none; width: 30px; height: 30px; border-radius: 50%; background: #12B5A6; color: #08313A; display: grid; place-items: center; font-style: normal; font-weight: 700; }
</style></head><body>
<div class="og-dots"></div>
<div class="og-l">${logo(dark ? 'brand/pont-ai-logo-dark.svg' : 'brand/pont-ai-logo.svg')}</div>
<div class="og-k">${kicker}</div>
<div class="og-t">${title}</div>
<div class="og-u">pontai.gaa-tha.com</div>
<div class="og-r">${right}</div>
</body></html>`;
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const shoot = async (html, out) => {
    fs.writeFileSync(TMP, html);
    await p.goto('file://' + TMP);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
    await p.screenshot({ path: path.join(ROOT, out) });
    console.log('wrote', out);
  };
  const cssOf = (html) => pick(html, /<style>([\s\S]*?)<\/style>/).replace(/url\(\/assets\//g, 'url(../assets/');
  const coverOf = (html) => pick(html, /<div class="cover cov-[^"]*"[\s\S]*?<\/svg><\/span><\/div><\/div>/);
  const chipOf = (html) => pick(html, /<span class="cat-chip[^"]*">[\s\S]*?<\/span>/);

  const slugs = fs.readdirSync(path.join(ROOT, 'blogs'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  for (const slug of slugs) {
    const html = read(`blogs/${slug}/index.html`);
    const title = pick(html, /<h1 class="post-h1">([\s\S]*?)<\/h1>/);
    await shoot(page(cssOf(html), { kicker: chipOf(html), title, right: coverOf(html).replace(' cover-lg', '') }), `og/blogs/${slug}.png`);
  }

  const bi = read('blogs/index.html');
  await shoot(page(cssOf(bi), { kicker: '<span class="cat-chip">PONT AI Blog</span>', title: pick(bi, /<h1 class="b-h1">([\s\S]*?)<\/h1>/), right: coverOf(bi) }), 'og/blogs.png');

  const fq = read('faqs/index.html');
  const qs = [...fq.matchAll(/<button type="button" class="acc-btn"[^>]*><span>([^<]+)<\/span>/g)].map((m) => m[1]);
  const pickQs = ['How do I automate data entry in Tally?', 'Can I post a purchase bill from a photo?', 'Is my Tally data safe?'].filter((q) => qs.includes(q));
  const search = pick(fq, /<svg class="i"[^>]*>(?:(?!<\/svg>)[\s\S])*?<circle cx="11" cy="11" r="8"[\s\S]*?<\/svg>/);
  await shoot(page(cssOf(fq), {
    dark: true,
    kicker: '<span class="cat-chip" style="background:rgba(238,246,244,.12);color:#EEF6F4">FAQs</span>',
    title: pick(fq, /<h1 class="f-h1">([\s\S]*?)<\/h1>/),
    right: `<div class="og-q"><div class="s">${search}<span>Search the questions</span></div>${pickQs.map((q) => `<div class="q"><span>${q}</span><i>+</i></div>`).join('')}</div>`,
  }), 'og/faqs.png');

  fs.unlinkSync(TMP);
  await b.close();
})();
