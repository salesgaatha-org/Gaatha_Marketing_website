#!/usr/bin/env node
/**
 * Builds the PONT AI landing page (pontai.gaa-tha.com) from src/site.mjs.
 *
 *   node pontai/build.mjs
 *
 * Writes pontai/index.html, pontai/404.html and pontai/sitemap.xml.
 * No dependencies: plain Node 18+. Copy lives in src/site.mjs; this file only
 * holds markup. Netlify serves the output at pontai.gaa-tha.com through the
 * host rules at the top of netlify.toml.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import * as S from './src/site.mjs';
import ICONS from './src/icons.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const hash = (p) => crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, p))).digest('hex').slice(0, 10);

/* ------------------------------------------------------------ helpers */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s) => String(s).replace(/\[\[|\]\]|\{\{|\}\}/g, '');
/** [[x]] teal marker, {{x}} warn emphasis. */
const rich = (s) => esc(s).replace(/\[\[(.+?)\]\]/g, '<mark class="hl">$1</mark>').replace(/\{\{(.+?)\}\}/g, '<em class="warn">$1</em>');

/** Splits a heading into masked words for the signature reveal. */
function split(s, { lines = false } = {}) {
  // Words are masked spans; punctuation that touches a word (e.g. "hand?") stays with it.
  const renderSeg = (txt) => {
    const words = [];
    let cur = null;
    for (const part of txt.split(/(\[\[.+?\]\]|\{\{.+?\}\})/g).filter(Boolean)) {
      const hl = part.startsWith('[['), warn = part.startsWith('{{');
      const body = hl || warn ? part.slice(2, -2) : part;
      const wrap = (t) => (warn ? `<em class="warn">${esc(t)}</em>` : hl ? `<span class="hl-w">${esc(t)}</span>` : esc(t));
      for (const tk of body.split(/(\s+)/)) {
        if (!tk) continue;
        if (/^\s+$/.test(tk)) { cur = null; continue; }
        if (!cur) { cur = []; words.push(cur); }
        cur.push(wrap(tk));
      }
    }
    return words.map((w) => `<span class="w"><span class="wi">${w.join('')}</span></span>`).join(' ');
  };
  if (!lines) return renderSeg(s);
  // One block line per sentence (used by the h1).
  return s.match(/[^.]+\.?/g).map((l) => `<span class="line">${renderSeg(l.trim())}</span>`).join(' ');
}

const icon = (name, cls = '') => {
  if (!ICONS[name]) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
};

/* Logo geometry (74x104 box inside a 78x115 mark). */
const BARS = [[4, 4, 60], [4, 19, 24], [51, 19, 23], [4, 34, 24], [51, 34, 23], [4, 49, 60], [4, 64, 24], [4, 79, 24], [4, 94, 24]];
const CURSOR = [35, 87, 9, 24];
const MW = 78, MH = 115;

/** The P as HTML divs, positioned in % so it scales with its box. */
const pDivs = (cls, barCls, curCls) => `<div class="${cls}" aria-hidden="true">${BARS.map(([x, y, w], i) =>
  `<span class="${barCls}" data-i="${i}" style="left:${(x / MW * 100).toFixed(3)}%;top:${(y / MH * 100).toFixed(3)}%;width:${(w / MW * 100).toFixed(3)}%;height:${(10 / MH * 100).toFixed(3)}%"></span>`).join('')}<span class="${curCls}" style="left:${(CURSOR[0] / MW * 100).toFixed(3)}%;top:${(CURSOR[1] / MH * 100).toFixed(3)}%;width:${(CURSOR[2] / MW * 100).toFixed(3)}%;height:${(CURSOR[3] / MH * 100).toFixed(3)}%"></span></div>`;

/** Inline logo SVG, decorative (the surrounding link carries the name). */
const inlineLogo = (file, cls) => read(file)
  .replace(/<title>.*?<\/title>/, '').replace(/<defs><\/defs>/, '')
  .replace(/ role="img" aria-label="PONT AI"/, ` class="${cls}" aria-hidden="true" focusable="false"`);

/** Intro logo: the P as 9 rects + cursor, each letter its own path. */
function introLogo() {
  const src = read('brand/pont-ai-logo.svg');
  const paths = [...src.matchAll(/<path d="([^"]+)" fill="(#[0-9A-Fa-f]+)"( fill-rule="evenodd")?\/>/g)];
  // paths[0] = P bars, [1] = cursor, [2..6] = O N T A I
  const letters = paths.slice(2).map((m, i) => `<path class="il" data-i="${i}" d="${m[1]}" fill="#08313A"${m[3] || ''}/>`).join('');
  const bars = BARS.map(([x, y, w], i) => `<rect class="ib" data-i="${i}" x="${x}" y="${y}" width="${w}" height="10" rx="2.5" fill="#08313A"/>`).join('');
  return `<svg class="intro-logo" viewBox="0 0 556.2 116" aria-hidden="true" focusable="false">${bars}<rect class="ic" x="${CURSOR[0]}" y="${CURSOR[1]}" width="${CURSOR[2]}" height="${CURSOR[3]}" fill="#12B5A6"/>${letters}</svg>`;
}

const L = S.ui.labels;
const nb = (s) => esc(s).replace(/ /g, '&nbsp;'); // phone numbers never wrap
const btnDemo = (cls = '') => `<a class="btn btn-primary magnetic${cls ? ' ' + cls : ''}" href="${S.contact.demoMailto}"><span>${esc(S.ui.bookDemo)}</span>${icon('arrow-right')}</a>`;
const stamp = () => `<span class="stamp">${icon('check')}<span>${esc(S.ui.verified)}</span></span>`;
const srOnly = (t) => `<span class="sr-only">${esc(t)}</span>`;

/* ---------------------------------------------------- illustrations */
function voucherCard(v, { cls = '', mini = false } = {}) {
  return `<div class="voucher${mini ? ' voucher-mini' : ''}${cls ? ' ' + cls : ''}">
  <div class="v-head v-row"><div><span class="v-type">${esc(v.type)}</span> <span class="v-no">${esc(v.number)}</span></div><span class="v-date">${esc(v.date)}</span></div>
  <div class="v-co v-row">${esc(v.company)}</div>
  <div class="v-lines">${v.lines.map((l) => `<div class="v-line v-row"><span class="v-ledger">${esc(l.ledger)}</span><span class="v-side v-${l.side.toLowerCase()}">${esc(l.side)}</span><span class="v-amt num">${esc(l.amount)}</span></div>`).join('')}</div>
  <div class="v-total v-row"><span>${esc(v.totalLabel)}</span><span class="num">${esc(v.total)}</span></div>
  <div class="v-foot v-row"><span class="v-ref">${esc(L.ref)} ${esc(v.ref)}</span>${stamp()}</div>
</div>`;
}

function chatCard() {
  const c = S.hero.chat;
  const caption = `Example: you type "${c.prompt}" and PONT AI replies: ${strip(c.reply.join(' '))}`;
  return `<figure class="chat tilt">
  <figcaption class="sr-only">${esc(caption)}</figcaption>
  <div class="chat-inner" aria-hidden="true">
    <div class="chat-head"><span class="chat-title">${esc(c.title)}</span><span class="co-pill"><span class="co-dot"></span>${esc(c.company)}</span></div>
    <div class="chat-body">
      <div class="msg msg-user hh"><p>${esc(c.prompt)}</p></div>
      <div class="msg msg-ai">
        <span class="ai-badge hh">${pMini()}</span>
        <div class="ai-text"><span class="typing hh"><i></i><i></i><i></i></span>${c.reply.map((l) => `<p class="rl hh">${rich(l)}</p>`).join('')}</div>
      </div>
      ${voucherCard({ ...S.hero.voucher, company: S.hero.voucher.company }, { mini: true, cls: 'hh' })}
    </div>
    <div class="chat-input"><span class="ci-clip">${icon('paperclip')}</span><span class="ci-text" data-placeholder="${esc(c.placeholder)}" data-prompt="${esc(c.prompt)}">${esc(c.placeholder)}</span><span class="ci-send">${icon('arrow-up')}</span></div>
    ${pDivs('hero-p', 'hp-bar', 'hp-cur')}
  </div>
</figure>`;
}

const pMini = () => `<svg viewBox="0 0 78 115" class="p-mini" aria-hidden="true" focusable="false">${BARS.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="2.5"/>`).join('')}<rect class="pm-cur" x="${CURSOR[0]}" y="${CURSOR[1]}" width="${CURSOR[2]}" height="${CURSOR[3]}"/></svg>`;

function billPhoto(cls = '') {
  const b = S.billPhoto;
  return `<div class="bill${cls ? ' ' + cls : ''}" role="img" aria-label="${esc(b.alt)}">
  <div class="bill-in" aria-hidden="true">
    <div class="bill-top"><b>${esc(b.supplier)}</b><span>${esc(L.taxInvoice)} ${esc(b.invoice)}</span><span>${esc(b.date)} · ${esc(L.billTo)} ${esc(b.billTo)}</span></div>
    <div class="bill-row bill-th"><span>${esc(L.item)}</span><span>${esc(L.qty)}</span><span>${esc(L.rate)}</span><span>${esc(L.amount)}</span></div>
    <div class="bill-row"><span>${esc(b.item)}<small>${esc(L.hsn)} ${esc(b.hsn)}</small></span><span class="num">${esc(b.qty)}</span><span class="num">${esc(b.rate)}</span><span class="num">${esc(b.amount)}</span></div>
    <div class="bill-row bill-tax"><span>${esc(b.taxLabel)}</span><span></span><span></span><span class="num">${esc(b.tax)}</span></div>
    <div class="bill-row bill-total"><span>${esc(L.total)}</span><span></span><span></span><span class="num">${esc(b.total)}</span></div>
    <div class="bill-tear"></div>
  </div>
</div>`;
}

function checksVoucher() {
  const v = S.checks.voucher;
  return `<div class="voucher voucher-big" aria-hidden="true">
  <div class="v-head v-row"><div><span class="v-type">${esc(v.type)}</span> <span class="v-no">${esc(v.number)}</span></div><span class="v-date">${esc(v.date)}</span></div>
  <div class="v-row v-party" data-t="ledger"><span class="v-k">${esc(L.party)}</span><span class="v-ledger">${esc(v.party)}</span></div>
  <div class="v-row v-sinv" data-t="ref"><span class="v-k">${esc(L.ref)}</span><span class="v-refs"><span>${esc(v.supplierInvoice)}</span><span>${esc(v.ref)}</span></span></div>
  <div class="v-row v-purch"><span class="v-k">${esc(L.ledger)}</span><span class="v-ledger">${esc(v.ledger)}</span></div>
  <div class="v-items">
    <div class="v-row v-ith"><span>${esc(L.item)}</span><span>${esc(L.qty)}</span><span>${esc(L.rate)}</span><span>${esc(L.amount)}</span></div>
    <div class="v-row v-it"><span>${esc(v.item)}</span><span class="num">${esc(v.qty)}</span><span class="num v-rate" data-t="rate">${esc(v.rate)}</span><span class="num">${esc(v.amount)}</span></div>
    <div class="v-row v-it v-gst" data-t="gst"><span>${esc(v.taxLabel)}</span><span></span><span></span><span class="num">${esc(v.tax)}</span></div>
  </div>
  <div class="v-total v-row" data-t="total"><span>${esc(v.totalLabel)}<small>${esc(v.drcr)}</small></span><span class="num">${esc(v.total)}</span></div>
  <div class="v-foot v-row" data-t="readback"><span class="v-rb">${icon('history')}${esc(v.readback)}</span>${stamp()}</div>
</div>`;
}

const tickSvg = () => `<svg class="tick" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle class="tick-ring" cx="16" cy="16" r="14.5" pathLength="1"/><path class="tick-mark" d="M10 16.5l4 4 8-9" pathLength="1"/></svg>`;

/* ------------------------------------------------------------ sections */
function header() {
  return `<header class="site-header" data-header>
  <div class="wrap hdr">
    <a class="brand" href="#top" aria-label="${esc(S.ui.homeLabel)}">${inlineLogo('brand/pont-ai-logo.svg', 'logo')}</a>
    <nav class="nav" aria-label="${esc(S.ui.mainNav)}"><ul>${S.nav.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join('')}</ul></nav>
    <div class="hdr-cta">${btnDemo('btn-sm')}
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-sheet" data-menu-open><span class="sr-only">${esc(S.ui.menu)}</span>${icon('menu')}</button>
    </div>
  </div>
</header>
<div class="sheet" id="menu-sheet" role="dialog" aria-modal="true" aria-label="${esc(S.ui.menu)}" hidden>
    <div class="sheet-top">${inlineLogo('brand/pont-ai-logo.svg', 'logo')}<button class="menu-close" type="button" data-menu-close><span class="sr-only">${esc(S.ui.closeMenu)}</span>${icon('x')}</button></div>
    <nav aria-label="${esc(S.ui.mobileNav)}"><ul>${S.nav.map((n) => `<li><a href="${n.href}" data-sheet-link>${esc(n.label)}</a></li>`).join('')}</ul></nav>
    ${btnDemo('btn-lg')}
</div>`;
}

function hero() {
  const h = S.hero;
  const thumb = S.media.teaser
    ? `<span class="film-thumb"><video class="ft-video" src="${S.media.teaserSrc}" muted loop playsinline preload="none" aria-hidden="true"></video>${icon('play')}</span>`
    : `<span class="film-thumb">${icon('play')}</span>`;
  return `<section class="hero" id="top">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="chip hr"><span class="chip-dot" aria-hidden="true"></span>${esc(h.eyebrow)}</p>
      <h1 class="display split hero-h1">${split(h.h1, { lines: true })}</h1>
      <p class="lead hr">${esc(h.sub)}</p>
      <div class="actions hr">${btnDemo()}<button class="btn btn-ghost btn-film" type="button" data-film-open>${thumb}<span>${esc(S.ui.watchFilm)}</span></button></div>
      <ul class="trust hr">${h.trust.map((t) => `<li>${icon(t.icon)}<span>${esc(t.text)}</span></li>`).join('')}</ul>
    </div>
    <div class="hero-visual">${chatCard()}</div>
  </div>
</section>`;
}

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const timerDigits = (txt) => [...txt].map((ch) => `<span class="${ch === ':' ? 'tc' : 'td'}">${ch}</span>`).join('');

function problem() {
  const p = S.problem;
  return `<section class="problem" id="problem">
  <div class="peach-layer" aria-hidden="true"></div>
  <div class="wrap">
    <p class="kicker">${esc(p.kicker)}</p>
    <h2 class="h2 split">${split(p.h2)}</h2>
    <div class="clock-stage">
      ${p.steps.map((s, i) => `<div class="cstep" data-step="${i}">
        <div class="cstep-copy">
          <div class="timer" data-seconds="${s.seconds}" role="img" aria-label="${esc(p.timerLabel)}: ${fmt(s.seconds)}">
            <span class="timer-label" aria-hidden="true">${icon('timer')}${esc(p.timerLabel)}</span>
            <span class="timer-val" aria-hidden="true">${timerDigits(fmt(s.seconds))}</span>
          </div>
          <p class="cap"><span class="cap-label">${esc(s.label)}</span>${esc(s.caption)}</p>
        </div>
        <div class="entry-card" aria-hidden="true">
          <div class="ec-head"><span>${esc(s.card.title)}</span><span class="ec-dots"><i></i><i></i><i></i></span></div>
          <div class="ec-rows"><span class="ec-focus"></span>${s.card.fields.map(([k, v]) => `<div class="er${k === 'Total' ? ' er-total' : ''}"><span class="er-k">${esc(k)}</span><span class="er-v num">${esc(v)}</span></div>`).join('')}</div>
          <div class="ec-foot"><span class="ec-save">${esc(s.card.save)}</span></div>
        </div>
      </div>`).join('')}
    </div>
    <p class="statement r">${esc(p.statement)}</p>
    <p class="big split">${split(p.big)}</p>
    <p class="small-line r">${esc(p.small)}</p>
  </div>
</section>`;
}

function answer() {
  const a = S.answer;
  const illo = (c, i) => {
    if (i === 0) return `<div class="mini-input" aria-hidden="true"><span class="mi-text">${esc(c.prompt.replace(/"/g, ''))}</span><span class="ci-send">${icon('arrow-up')}</span></div><div class="mini-result" aria-hidden="true">${icon('circle-check')}${esc(c.result)}</div>`;
    if (i === 1) return `${billPhoto('bill-sm')}<div class="mini-result" aria-hidden="true">${icon('circle-check')}${esc(c.result)}</div>`;
    return `<div class="msg msg-user sm" aria-hidden="true"><p>${esc(c.ask)}</p></div>
      <div class="ageing" role="img" aria-label="Illustrative ageing chart for Sunrise Traders: ${a.ageing.map((g) => `${g.label} days ${g.text}`).join(', ')}">${a.ageing.map((g) => `<div class="ag" aria-hidden="true"><span class="ag-k">${esc(g.label)}</span><span class="ag-bar"><i style="--v:${(g.value / 1.42).toFixed(3)}"></i></span><span class="ag-v num">${esc(g.text)}</span></div>`).join('')}</div>`;
  };
  return `<section class="answer" id="answer">
  <div class="wrap">
    <div class="sec-head center">
      <h2 class="h2 split">${split(a.h2)}</h2>
      <p class="sub r">${esc(a.sub)}</p>
    </div>
    <div class="answer-grid">${a.cards.map((c, i) => `<article class="acard tilt r3">
      <div class="acard-top"><span class="acard-icon">${icon(c.icon)}</span><h3 class="h3">${esc(c.title)}</h3></div>
      <p class="acard-prompt">${esc(c.prompt)}</p>
      <p class="acard-body">${esc(c.body)}</p>
      <div class="acard-illo">${illo(c, i)}</div>
    </article>`).join('')}</div>
  </div>
</section>`;
}

function how() {
  const h = S.how;
  return `<section class="how chapter-dark" id="how-it-works">
  <div class="wrap">
    <div class="sec-head">
      <p class="kicker">${esc(h.kicker)}</p>
      <h2 class="h2 split">${split(h.h2)}</h2>
    </div>
    <div class="flow-stage">
      <div class="flow">
        <div class="flow-track" aria-hidden="true">
          <span class="flow-line"><i class="flow-fill"></i><i class="flow-back"></i></span>
          <span class="packet"><span class="packet-dot"></span><span class="packet-label"><span class="pl-out">${esc(h.outLabel)}</span><span class="pl-back">${esc(h.backLabel)}</span></span></span>
        </div>
        <ol class="nodes">${h.nodes.map((n, i) => `<li class="node" data-node="${i}">
          <span class="node-icon">${icon(n.icon)}${i === 3 ? '<span class="ripple" aria-hidden="true"></span><span class="ripple r2" aria-hidden="true"></span>' : ''}</span>
          <h3 class="node-title">${esc(n.title)}</h3>
          <p class="node-body">${esc(n.body)}</p>
        </li>`).join('')}</ol>
      </div>
      <div class="flow-meta">
        <span class="t-chip">${icon('clock')}<span>${esc(h.timerChip)}</span><span class="t-prog" aria-hidden="true"><i></i></span></span>
        <p class="timer-cap">${esc(h.timerCaption)}</p>
      </div>
    </div>
    <p class="flow-note r">${icon('lock')}<span>${esc(h.note)}</span></p>
  </div>
</section>`;
}

function tabs(id, label, list, panel, { cls = '' } = {}) {
  return `<div class="tabs ${cls}" data-tabs>
  <div class="tablist" role="tablist" aria-label="${esc(label)}">${list.map((t, i) => `<button class="tab" role="tab" type="button" id="${id}-tab-${t.id}" aria-controls="${id}-panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${icon(t.icon)}<span>${esc(t.label)}${t.sub ? `<small>${esc(t.sub)}</small>` : ''}</span></button>`).join('')}</div>
  ${list.map((t, i) => `<div class="tabpanel" role="tabpanel" id="${id}-panel-${t.id}" aria-labelledby="${id}-tab-${t.id}" tabindex="0"${i ? ' data-inactive' : ''}>
    <h3 class="panel-title">${esc(t.label)}${t.sub ? ` (${esc(t.sub)})` : ''}</h3>
    ${panel(t, i)}
  </div>`).join('')}
</div>`;
}

function features() {
  const f = S.features;
  return `<section class="features" id="features">
  <div class="wrap">
    <div class="sec-head"><h2 class="h2 split">${split(f.h2)}</h2></div>
    ${tabs('feat', S.ui.featuresTabs, f.tabs, (t) => `<ul class="feat-grid">${t.items.map((it) => `<li class="feat">${icon('circle-check')}<span>${esc(it)}</span></li>`).join('')}</ul>
      ${t.soon ? `<div class="soon"><span class="soon-k">${esc(S.ui.comingSoon)}:</span>${t.soon.map((s) => `<span class="soon-chip">${icon(s.icon)}${esc(s.label)}</span>`).join('')}</div>` : ''}`)}
  </div>
</section>`;
}

function checksSec() {
  const c = S.checks;
  const item = (it, i) => `<li class="check" data-target="${it.target}" data-i="${i}">${tickSvg()}<div><h3 class="check-title">${esc(it.title)}</h3><p>${esc(it.body)}</p></div></li>`;
  return `<section class="checks" id="checks">
  <div class="wrap">
    <div class="sec-head center"><h2 class="h2 split">${split(c.h2)}</h2></div>
    <div class="checks-stage">
      <ol class="check-list cl-left">${c.items.slice(0, 3).map((it, i) => item(it, i)).join('')}</ol>
      <div class="checks-voucher">${checksVoucher()}</div>
      <ol class="check-list cl-right" start="4">${c.items.slice(3).map((it, i) => item(it, i + 3)).join('')}</ol>
      <svg class="check-lines" aria-hidden="true" focusable="false"></svg>
    </div>
    <div class="more-checks">${c.more.map((m) => `<div class="more r">${icon(m.icon)}<div><h3 class="check-title">${esc(m.title)}</h3><p>${esc(m.body)}</p></div></div>`).join('')}</div>
    <p class="side-note r">${icon('message-circle-question')}<span>${esc(c.note)}</span></p>
  </div>
</section>`;
}

function whoIllo(t) {
  const w = S.who;
  if (t.illo === 'phone') return `<div class="phone" aria-hidden="true"><div class="phone-notch"></div>
    <div class="msg msg-user sm"><p>${esc(w.phone.prompt)}</p></div>
    <div class="msg msg-ai sm"><span class="ai-badge">${pMini()}</span><p>${esc(w.phone.reply)}</p></div>
    <div class="ageing ageing-sm">${S.answer.ageing.map((g) => `<div class="ag"><span class="ag-k">${esc(g.label)}</span><span class="ag-bar"><i style="--v:${(g.value / 1.42).toFixed(3)}"></i></span></div>`).join('')}</div></div>`;
  if (t.illo === 'switcher') {
    const sw = w.switcher, cur = sw.steps[1];
    return `<div class="switcher" aria-hidden="true" data-switcher='${esc(JSON.stringify(sw.steps))}' data-reply="${esc(sw.reply)}">
      <div class="sw-pill"><span class="sw-label">${esc(sw.label)}</span><span class="sw-name-wrap"><span class="sw-name">${esc(cur.company)}</span></span></div>
      <div class="msg msg-user sm"><p class="sw-say">${esc(cur.say)}</p></div>
      <div class="msg msg-ai sm"><span class="ai-badge">${pMini()}</span><p><b class="sw-co">${esc(cur.company)}:</b> ${esc(sw.reply)}</p></div>
      <ul class="sw-list">${sw.steps.map((s, i) => `<li${i === 1 ? ' class="on"' : ''}>${icon('building-2')}<span>${esc(s.company)}</span></li>`).join('')}</ul>
    </div>`;
  }
  if (t.illo === 'clients') return `<div class="clients" aria-hidden="true">${w.clients.map((c, i) => `<div class="cl-row${i === 1 ? ' on' : ''}">${icon(i === 1 ? 'lock' : 'building-2')}<span>${esc(c)}</span>${i === 1 ? `<em>${esc(w.clientsActive)}</em>` : ''}</div>`).join('')}</div>`;
  if (t.illo === 'roles') return `<div class="roles" aria-hidden="true">${w.roles.map((r) => `<div class="role-row"><span class="role-badge">${esc(r.role)}</span><span>${esc(r.can)}</span></div>`).join('')}</div>`;
  const s = w.service;
  return `<div class="voucher voucher-mini svc" aria-hidden="true">
    <div class="v-head v-row"><div><span class="v-type">${esc(L.sales)}</span> <span class="v-no">${esc(s.party)}</span></div></div>
    <div class="v-co v-row">${esc(L.to)} ${esc(s.customer)}</div>
    <div class="v-line v-row"><span class="v-ledger">${esc(s.line)}</span><span></span><span class="v-amt num">${esc(s.amount)}</span></div>
    <div class="v-line v-row"><span class="v-ledger">${esc(s.tax)}</span><span></span><span class="v-amt num">${esc(s.taxAmount)}</span></div>
    <div class="v-total v-row"><span>${esc(L.total)}</span><span class="num">${esc(s.total)}</span></div>
    <div class="v-foot v-row"><span class="soon-chip">${esc(s.note)}</span>${stamp()}</div>
  </div>`;
}

function who() {
  const w = S.who;
  return `<section class="who" id="who">
  <div class="wrap">
    <div class="sec-head"><h2 class="h2 split">${split(w.h2)}</h2></div>
    ${tabs('who', S.ui.whoTabs, w.tabs, (t) => `<div class="who-panel">
      <div class="who-copy">
        <p class="pain">${esc(t.pain)}</p>
        <p class="fit">${esc(t.fit)}</p>
        <ul class="bullets">${t.bullets.map((b) => `<li>${icon('check')}<span>${esc(b)}</span></li>`).join('')}</ul>
      </div>
      <div class="who-illo">${whoIllo(t)}</div>
    </div>`, { cls: 'tabs-who' })}
    <p class="muted-line">${esc(w.soon)}</p>
  </div>
</section>`;
}

function security() {
  const s = S.security;
  return `<section class="security chapter-dark" id="security">
  <div class="wrap">
    <div class="sec-head">
      <p class="kicker">${esc(s.kicker)}</p>
      <h2 class="h2 split">${split(s.h2)}</h2>
      <p class="sub r">${esc(s.sub)}</p>
    </div>
    <ul class="tiles">${s.tiles.map((t) => `<li class="tile">
      <span class="tile-icon">${icon(t.icon, 'draw')}</span>
      <h3 class="tile-title">${esc(t.title)}</h3>
      <p>${esc(t.body)}</p>
    </li>`).join('')}</ul>
    <p class="sec-note r">${icon('info')}<span>${esc(s.note)}</span></p>
  </div>
</section>`;
}

function proof() {
  const p = S.proof;
  const visual = (c) => {
    if (c.kind === 'photo') return `<div class="pc-photo">${billPhoto('bill-xs')}</div>`;
    if (c.kind === 'pdf') return `<div class="pdf-stack" aria-hidden="true"><span></span><span></span><span class="pdf-front">${icon('file-text')}<b>${esc(L.pdf)}</b><small>${esc(c.pages)}</small><small>${esc(c.entries)}</small></span></div>`;
    return `<div class="pc-voucher">${voucherCard(S.hero.voucher, { mini: true })}</div>`;
  };
  return `<section class="proof" id="proof">
  <div class="wrap">
    <div class="sec-head center">
      <h2 class="h2 split">${split(p.h2)}</h2>
      <p class="sub r">${esc(p.line)}</p>
    </div>
    <div class="proof-grid">${p.cards.map((c) => `<article class="pcard tilt r3">
      <div class="pc-ask"><span class="pc-k">${esc(p.promptLabel)}</span><p class="pc-prompt">${c.kind === 'photo' ? icon('image') : icon('message-square')}<span>${c.kind === 'photo' ? esc(c.prompt) : '"' + esc(c.prompt) + '"'}</span></p></div>
      ${visual(c)}
      <div class="pc-did"><span class="pc-k">${esc(p.resultLabel)}</span><p class="pc-result">${esc(c.result)}</p>${c.detail ? `<p class="pc-detail">${esc(c.detail)}</p>` : ''}</div>
      <div class="pc-foot">${stamp()}</div>
    </article>`).join('')}</div>
  </div>
</section>`;
}

function setup() {
  const s = S.setup;
  return `<section class="setup" id="setup">
  <div class="wrap">
    <div class="sec-head">
      <h2 class="h2 split">${split(s.h2)}</h2>
      <p class="sub r">${esc(s.sub)}</p>
    </div>
    <div class="timeline">
      <span class="tl-line" aria-hidden="true"><i></i></span>
      <ol class="tl-steps">${s.steps.map((st, i) => `<li class="tl-step" data-i="${i}"><span class="tl-dot">${icon(st.icon)}</span><span class="tl-n">${esc(L.step)} ${i + 1}</span><p>${esc(st.text)}</p></li>`).join('')}</ol>
    </div>
    <div class="need r">
      <h3 class="h3">${esc(s.needTitle)}</h3>
      <ul>${s.need.map((n) => `<li>${icon(n.icon)}<span>${esc(n.text)}</span></li>`).join('')}</ul>
    </div>
  </div>
</section>`;
}

function faqSec() {
  const f = S.faq;
  return `<section class="faq" id="faq">
  <div class="wrap faq-grid">
    <div class="sec-head"><h2 class="h2 split">${split(f.h2)}</h2></div>
    <div class="acc">${f.items.map(([q, a], i) => `<div class="acc-item">
      <h3 class="acc-h"><button type="button" class="acc-btn" id="faq-q-${i}" aria-expanded="false" aria-controls="faq-a-${i}"><span>${esc(q)}</span><span class="acc-ic" aria-hidden="true">${icon('plus')}</span></button></h3>
      <div class="acc-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}"><div class="acc-in"><p>${esc(a)}</p></div></div>
    </div>`).join('')}</div>
  </div>
</section>`;
}

function cta() {
  const c = S.cta, f = c.form;
  return `<section class="cta" id="demo">
  <div class="wrap">
    <div class="cta-panel">
      <div class="cta-copy">
        <h2 class="h2 split">${split(c.h2)}</h2>
        <p class="sub r">${esc(c.sub)}</p>
        <div class="actions r">${btnDemo('btn-lg')}</div>
        <ul class="contact-big r">
          <li><a href="mailto:${S.contact.email}">${icon('mail')}<span>${esc(S.contact.email)}</span></a></li>
          ${S.contact.phones.map((p) => `<li><a href="${p.href}">${icon('phone')}<span>${nb(p.label)}</span></a></li>`).join('')}
        </ul>
        <form class="demo-form r" novalidate data-demo-form data-to="${S.contact.email}" data-subject="${esc(f.subject)}" data-intro="${esc(f.bodyIntro)}">
          <p class="form-title">${esc(f.title)}</p>
          <div class="fgrid">
            <div class="field"><label for="df-name">${esc(f.name)}</label><input id="df-name" name="name" type="text" autocomplete="name" required aria-describedby="df-name-err"><span class="ferr" id="df-name-err" data-msg="${esc(f.requiredError)}"></span></div>
            <div class="field"><label for="df-company">${esc(f.company)}</label><input id="df-company" name="company" type="text" autocomplete="organization" required aria-describedby="df-company-err"><span class="ferr" id="df-company-err" data-msg="${esc(f.requiredError)}"></span></div>
            <div class="field"><label for="df-phone">${esc(f.phone)}</label><input id="df-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="df-phone-hint df-phone-err"><span class="fhint" id="df-phone-hint">${esc(f.phoneHint)}</span><span class="ferr" id="df-phone-err" data-msg="${esc(f.phoneError)}" data-req="${esc(f.requiredError)}"></span></div>
            <div class="field"><label for="df-role">${esc(f.role)}</label><select id="df-role" name="role">${f.roles.map((r) => `<option>${esc(r)}</option>`).join('')}</select></div>
          </div>
          <button class="btn btn-ghost-dark" type="submit">${icon('send')}<span>${esc(f.submit)}</span></button>
          <p class="form-note">${esc(f.note)}</p>
        </form>
      </div>
      <div class="cta-visual" aria-hidden="true">
        <div class="fold-stage">
          <div class="answer-card">${c.answerLines.map((l, i) => `<div class="al" data-i="${i}"><span class="al-bar"></span><span class="al-text">${esc(l)}</span></div>`).join('')}</div>
          ${pDivs('fold-p', 'fb', 'fc')}
        </div>
        <p class="tagline-type"><span class="tt-text" data-text="${esc(c.tagline)}">${esc(c.tagline)}</span><span class="tt-cursor"></span></p>
      </div>
    </div>
  </div>
</section>`;
}

function footer() {
  const f = S.footer;
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="ft-top">
      <div class="ft-brand">
        <a href="#top" aria-label="${esc(S.ui.homeLabel)}">${inlineLogo('brand/pont-ai-logo-dark.svg', 'logo')}</a>
        <p class="ft-tag">${esc(f.tagline)}</p>
        <p class="ft-about">${esc(f.about)}</p>
      </div>
      <ul class="ft-contact">
        <li><a href="mailto:${S.contact.email}">${icon('mail')}${esc(S.contact.email)}</a></li>
        ${S.contact.phones.map((p) => `<li><a href="${p.href}">${icon('phone')}${nb(p.label)}</a></li>`).join('')}
      </ul>
    </div>
    <!-- TODO(legal): uncomment once the lawyer's pages exist.
    <ul class="ft-legal"><li><a href="/privacy">Privacy policy</a></li><li><a href="/terms">Terms</a></li></ul>
    -->
    <p class="ft-small">${esc(f.smallPrint)}</p>
    <p class="ft-copy">© ${new Date().getFullYear()} ${esc(f.copyright)}</p>
  </div>
</footer>`;
}

function extras() {
  const m = S.media;
  const film = m.film
    ? `<video class="film-video" controls playsinline preload="none"${m.poster ? ` poster="${m.posterSrc}"` : ''} data-src="${m.filmSrc}"></video>`
    : `<div class="film-soon">${pMini()}<p>${esc(S.ui.filmComingSoon)}</p>${btnDemo()}</div>`;
  return `<div class="mcta" data-mcta>${btnDemo()}<a class="mcta-call" href="${S.contact.phones[0].href}" aria-label="${esc(S.ui.call)}">${icon('phone')}</a></div>
<dialog class="film-modal" aria-label="${esc(S.ui.filmTitle)}" data-film>
  <button class="film-close" type="button" data-film-close><span class="sr-only">${esc(S.ui.close)}</span>${icon('x')}</button>
  <div class="film-frame">${film}</div>
</dialog>`;
}

/* ------------------------------------------------------------ document */
function jsonLd() {
  const m = S.meta;
  const graph = [
    {
      '@type': 'SoftwareApplication',
      '@id': m.url + '#app',
      name: m.appName,
      url: m.url,
      description: m.description,
      applicationCategory: m.appCategory,
      operatingSystem: m.operatingSystem,
      image: m.ogImage,
      publisher: { '@id': m.publisherUrl + '/#org' },
    },
    { '@type': 'Organization', '@id': m.publisherUrl + '/#org', name: m.publisher, alternateName: 'gaa-tha', url: m.publisherUrl, email: S.contact.email, telephone: S.contact.phones[0].href.replace('tel:', '') },
    {
      '@type': 'FAQPage',
      '@id': m.url + '#faq',
      mainEntity: S.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

function head({ title, description, canonical, noindex = false, ld = '' }) {
  const m = S.meta;
  // The stylesheet is inlined: one request fewer before first paint on a one-page site.
  const css = read('assets/pontai.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();
  return `<!doctype html>
<html lang="en-IN" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow, max-image-preview:large">`}
<meta name="theme-color" content="${m.themeColor}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PONT AI">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${m.ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(m.ogImageAlt)}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${m.ogImage}">
<meta name="twitter:image:alt" content="${esc(m.ogImageAlt)}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/poppins-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
<script>(function(d){var h=d.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches;h.classList.remove('no-js');h.classList.add('js',r?'rm':'motion');try{if(!r&&!sessionStorage.getItem('pa-intro')&&!/[?&]nointro/.test(location.search))h.classList.add('intro')}catch(e){}setTimeout(function(){if(!window.__pa)h.classList.remove('motion','intro')},3500)})(document)</script>
${ld ? `<script type="application/ld+json">${ld}</script>` : ''}
</head>`;
}

function scripts() {
  const js = `/assets/pontai.js?v=${hash('assets/pontai.js')}`;
  const v = (f) => `/assets/vendor/${f}?v=${hash('assets/vendor/' + f)}`;
  return `<script defer src="${v('gsap.min.js')}"></script>
<script defer src="${v('ScrollTrigger.min.js')}"></script>
<script defer src="${v('lenis.min.js')}"></script>
<script defer src="${js}"></script>`;
}

function page() {
  return `${head({ title: S.meta.title, description: S.meta.description, canonical: S.meta.url, ld: jsonLd() })}
<body>
<a class="skip" href="#main">${esc(S.ui.skip)}</a>
<div class="intro-overlay" aria-hidden="true">${introLogo()}</div>
<div class="dots" aria-hidden="true"></div>
${header()}
<main id="main">
${hero()}
${problem()}
${answer()}
${how()}
${features()}
${checksSec()}
${who()}
${security()}
${proof()}
${setup()}
${faqSec()}
${cta()}
</main>
${footer()}
${extras()}
${scripts()}
</body>
</html>
`;
}

function notFoundPage() {
  const n = S.notFound;
  return `${head({ title: n.title, description: S.meta.description, canonical: S.meta.url, noindex: true })}
<body class="nf">
<a class="skip" href="#main">${esc(S.ui.skip)}</a>
<div class="dots" aria-hidden="true"></div>
<main id="main" class="nf-main">
  <a href="/" class="brand" aria-label="${esc(S.ui.homeLabel)}">${inlineLogo('brand/pont-ai-logo.svg', 'logo')}</a>
  <h1 class="h2">${esc(n.h1)}</h1>
  <p class="sub">${esc(n.sub)}</p>
  <div class="actions"><a class="btn btn-ghost" href="/">${esc(n.home)}</a>${btnDemo()}</div>
</main>
</body>
</html>
`;
}

function lastChanged() {
  // Date of the last commit touching the page, so rebuilding alone never changes the sitemap.
  try {
    const out = execSync('git log -1 --format=%cs -- src build.mjs assets', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch (e) { /* not a git checkout */ }
  return new Date().toISOString().slice(0, 10);
}

function sitemap() {
  const d = lastChanged();
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${S.meta.url}</loc>
    <lastmod>${d}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
}

/* ------------------------------------------------------------ checks */
function lint(html, name) {
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const problems = [];
  if (/\u2014/.test(html)) problems.push('em dash found');
  if (/tallybridge/i.test(html)) problems.push('"TallyBridge" found');
  if (/(₹|Rs\.?)\s?\d+(\.\d+)?\s?\/\s?(mo|month|year)|pricing|free trial|\bfree\b/i.test(text)) problems.push('pricing language found');
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) problems.push('page must have exactly one h1');
  if (problems.length) { console.error(`${name}: ${problems.join('; ')}`); process.exitCode = 1; }
}

const out = { 'index.html': page(), '404.html': notFoundPage(), 'sitemap.xml': sitemap() };
for (const [f, html] of Object.entries(out)) {
  if (f.endsWith('.html')) lint(html, f);
  fs.writeFileSync(path.join(ROOT, f), html);
  console.log(`pontai: wrote ${f} (${(html.length / 1024).toFixed(1)} KB)`);
}
