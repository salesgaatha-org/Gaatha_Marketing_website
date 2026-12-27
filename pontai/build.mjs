#!/usr/bin/env node
/**
 * Builds the PONT AI landing page (pontai.gaa-tha.com) from src/site.mjs.
 *
 *   node pontai/build.mjs
 *
 * Writes pontai/index.html, 404.html, blogs/ (index, one folder per post,
 * feed.xml), faqs/index.html, sitemap.xml, llms.txt and llms-full.txt.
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
import { featureGroups } from './src/plans.mjs';
import * as B from './src/blog.mjs';
import { faqPage as FP, faqGroups } from './src/faqs.mjs';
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
/** Site header. On the landing page nav links are in-page anchors; elsewhere they lead back to it. */
function header({ home = true, active = '' } = {}) {
  const items = home ? S.nav : S.navContent;
  const link = (n, cls = '') => `<a href="${n.href}"${cls}${active && n.href === active ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`;
  return `<header class="site-header" data-header>
  <div class="wrap hdr">
    <a class="brand" href="${home ? '#top' : '/'}" aria-label="${esc(S.ui.homeLabel)}">${inlineLogo('brand/pont-ai-logo.svg', 'logo')}</a>
    <nav class="nav" aria-label="${esc(S.ui.mainNav)}"><ul>${items.map((n) => `<li>${link(n)}</li>`).join('')}</ul></nav>
    <div class="hdr-cta">${btnDemo('btn-sm')}
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-sheet" data-menu-open><span class="sr-only">${esc(S.ui.menu)}</span>${icon('menu')}</button>
    </div>
  </div>
</header>
<div class="sheet" id="menu-sheet" role="dialog" aria-modal="true" aria-label="${esc(S.ui.menu)}" hidden>
    <div class="sheet-top">${inlineLogo('brand/pont-ai-logo.svg', 'logo')}<button class="menu-close" type="button" data-menu-close><span class="sr-only">${esc(S.ui.closeMenu)}</span>${icon('x')}</button></div>
    <nav aria-label="${esc(S.ui.mobileNav)}"><ul>${items.map((n) => `<li>${link(n, ' data-sheet-link')}</li>`).join('')}</ul></nav>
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

function pricingSec() {
  const p = S.pricing, t = p.table;
  const mark = { ready: 'check', next: 'clock', option: 'settings', project: 'settings' };
  const block = (b) => b.lead ? `<p class="plan-lead">${esc(b.lead)}</p>` : `<div class="plan-block plan-${b.kind}">
        <p class="plan-k">${esc(b.title)}</p>${b.text ? `<p class="plan-t">${esc(b.text)}</p>` : ''}
        <ul>${b.items.map((s) => `<li>${icon(mark[b.kind])}<span>${esc(s)}</span></li>`).join('')}</ul>${b.after ? `<p class="plan-after">${esc(b.after)}</p>` : ''}
      </div>`;
  const cell = { r: `${icon('check')}${srOnly(t.ready)}`, n: `${icon('clock')}${srOnly(t.next)}`, c: `<b>${esc(t.custom)}</b>`, x: `<i aria-hidden="true"></i>${srOnly(t.none)}` };
  const cols = { live: 'rrrr', monthly: 'nnnn', next: 'xnnn', option: 'xxcc', project: 'xxxc' };
  const row = ([name, s]) => `<tr><th scope="row">${esc(name)}</th>${[...cols[s]].map((c) => `<td class="c-${c}">${cell[c]}</td>`).join('')}</tr>`;
  return `<section class="pricing" id="pricing">
  <div class="wrap">
    <div class="sec-head center">
      <h2 class="h2 split">${split(p.h2)}</h2>
      <p class="sub r">${esc(p.sub)}</p>
    </div>
    <div class="plans">${p.plans.map((x) => `<article class="plan r3${x.custom ? ' plan-custom' : ''}">
      <h3 class="plan-name">${esc(x.name)}</h3>
      <p class="plan-price"><b class="num">${esc(x.price)}</b> <span>${esc(p.per)}</span></p>
      <p class="plan-term">${esc(x.term)}</p>
      <p class="plan-save">${esc(x.saving)}</p>
      <a class="btn ${x.custom ? 'btn-primary' : 'btn-ghost'}" href="#demo-form" data-plan="${esc(x.name)}"><span>${esc(p.choose)} ${esc(x.months === 1 ? x.name.toLowerCase() : x.name)}</span></a>
      ${p.cards[x.id].map(block).join('')}
    </article>`).join('')}</div>
    <p class="plan-note plan-clock r">${icon('clock')}<span>${esc(p.legend)}</span></p>
    <p class="plan-note r">${icon('info')}<span>${esc(p.note)}</span></p>
    <div class="fx r">
      <h3 class="h3">${esc(t.title)}</h3>
      <ul class="fx-key"><li>${icon('check')}${esc(t.ready)}</li><li>${icon('clock')}${esc(t.next)}</li><li><b>${esc(t.custom)}</b>${esc(t.customNote)}</li></ul>
      ${featureGroups.map((g) => `<details class="fx-g"><summary><span>${esc(g.title)}</span><small>${g.items.length}</small>${icon('plus')}</summary>
        <table><thead><tr><th scope="col">${esc(t.feature)}</th>${t.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${g.items.map(row).join('')}</tbody></table></details>`).join('')}
    </div>
  </div>
</section>`;
}

function faqSec() {
  const f = S.faq;
  return `<section class="faq" id="faq">
  <div class="wrap faq-grid">
    <div class="sec-head"><h2 class="h2 split">${split(f.h2)}</h2><a class="btn btn-ghost faq-more" href="${f.moreHref}"><span>${esc(f.more)}</span>${icon('arrow-right')}</a></div>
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
        <form class="demo-form r" id="demo-form" novalidate data-demo-form data-to="${S.contact.email}" data-subject="${esc(f.subject)}" data-intro="${esc(f.bodyIntro)}">
          <p class="form-title">${esc(f.title)}</p>
          <div class="fgrid">
            <div class="field"><label for="df-name">${esc(f.name)}</label><input id="df-name" name="name" type="text" autocomplete="name" required aria-describedby="df-name-err"><span class="ferr" id="df-name-err" data-msg="${esc(f.requiredError)}"></span></div>
            <div class="field"><label for="df-company">${esc(f.company)}</label><input id="df-company" name="company" type="text" autocomplete="organization" required aria-describedby="df-company-err"><span class="ferr" id="df-company-err" data-msg="${esc(f.requiredError)}"></span></div>
            <div class="field"><label for="df-phone">${esc(f.phone)}</label><input id="df-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="df-phone-hint df-phone-err"><span class="fhint" id="df-phone-hint">${esc(f.phoneHint)}</span><span class="ferr" id="df-phone-err" data-msg="${esc(f.phoneError)}" data-req="${esc(f.requiredError)}"></span></div>
            <div class="field"><label for="df-role">${esc(f.role)}</label><select id="df-role" name="role">${f.roles.map((r) => `<option>${esc(r)}</option>`).join('')}</select></div>
            <div class="field field-wide"><label for="df-plan">${esc(f.plan)}</label><select id="df-plan" name="plan">${[f.planUnsure, ...S.pricing.plans.map((p) => p.name)].map((r) => `<option>${esc(r)}</option>`).join('')}</select></div>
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

function footer({ home = true } = {}) {
  const f = S.footer;
  const base = home ? '' : '/';
  const guides = B.footerPosts.map((slug) => POSTS.find((p) => p.slug === slug)).filter(Boolean);
  const col = (title, links) => `<div class="ft-col"><p class="ft-h">${esc(title)}</p><ul>${links.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="ft-top">
      <div class="ft-brand">
        <a href="${home ? '#top' : '/'}" aria-label="${esc(S.ui.homeLabel)}">${inlineLogo('brand/pont-ai-logo-dark.svg', 'logo')}</a>
        <p class="ft-tag">${esc(f.tagline)}</p>
        <p class="ft-about">${esc(f.about)}</p>
        <ul class="ft-contact">
          <li><a href="mailto:${S.contact.email}">${icon('mail')}${esc(S.contact.email)}</a></li>
          ${S.contact.phones.map((p) => `<li><a href="${p.href}">${icon('phone')}${nb(p.label)}</a></li>`).join('')}
        </ul>
      </div>
      <nav class="ft-cols" aria-label="${esc(f.navLabel)}">
        ${col(f.productTitle, f.product.map((l) => ({ label: l.label, href: l.href.startsWith('#') ? base + l.href : l.href })))}
        ${col(f.learnTitle, f.learn)}
        ${col(f.guidesTitle, guides.map((p) => ({ label: p.short || p.title, href: p.path })))}
      </nav>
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

/* ------------------------------------------------------------ blog posts */
const SITE = 'https://pontai.gaa-tha.com';
const BP = B.blogPage;
const CATS = new Map(B.categories.map((c) => [c.name, c]));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso) => { const [y, m, dd] = iso.split('-').map(Number); return `${dd} ${MONTHS[m - 1]} ${y}`; };
const slugify = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 64).replace(/-$/, '');

/** Last commit date of a file (or folder), so rebuilding alone never changes dates. */
function gitDate(rel) {
  try {
    const out = execSync(`git log -1 --format=%cs -- "${rel}"`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch (e) { /* not a git checkout */ }
  return '';
}

/** Front matter: `key: value` lines, `- item` lists, and `- q:` / `  a:` pairs. */
function parseFront(src, file) {
  const m = src.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const front = {};
  let key = null;
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    let k;
    if ((k = line.match(/^([a-z]+):\s*(.*)$/))) { key = k[1]; front[key] = k[2] === '' ? [] : k[2].trim(); continue; }
    if ((k = line.match(/^- q:\s*(.+)$/))) { front[key].push({ q: k[1].trim(), a: '' }); continue; }
    if ((k = line.match(/^\s+a:\s*(.+)$/))) { front[key][front[key].length - 1].a = k[1].trim(); continue; }
    if ((k = line.match(/^- (.+)$/))) { front[key].push(k[1].trim()); continue; }
    throw new Error(`${file}: cannot read front matter line: ${line}`);
  }
  return { front, body: m[2] };
}

/** Inline Markdown: **bold** and [links](/path/). */
const inline = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}">${t}</a>`);

function ctaBlock() {
  return `<aside class="post-cta">
  <div class="pcta-p">${pDivs('pcta-mark', 'pcta-bar', 'pcta-cur')}</div>
  <div class="pcta-copy">
    <p class="pcta-t">${esc(BP.ctaTitle)}</p>
    <p class="pcta-b">${esc(BP.ctaBody)}</p>
    <div class="actions">${btnDemo()}<a class="btn btn-ghost-dark" href="/#how-it-works"><span>${esc(BP.ctaSecondary)}</span></a></div>
  </div>
</aside>`;
}

function chatBlock(lines) {
  const msgs = lines.map((l) => {
    const m = l.match(/^(you|pontai):\s*(.+)$/i);
    if (!m) throw new Error(`chat line must start with "you:" or "pontai:": ${l}`);
    return m[1].toLowerCase() === 'you'
      ? `<div class="cx cx-you"><span class="cx-who">${esc(BP.you)}</span><p>${inline(m[2])}</p></div>`
      : `<div class="cx cx-pa"><span class="cx-badge" aria-hidden="true">${pMini()}</span><div><span class="cx-who">${esc(BP.pontai)}</span><p>${inline(m[2])}</p></div></div>`;
  });
  return `<figure class="chat-ex"><figcaption class="cx-cap">${icon('message-square')}<span>${esc(BP.example)}</span></figcaption>${msgs.join('')}</figure>`;
}

/** The Markdown subset described in pontai/README.md. */
function md(body, file) {
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const out = [], toc = [], ids = new Set();
  let para = [], words = 0;
  const flush = () => { if (para.length) { const t = para.join(' '); words += t.split(/\s+/).length; out.push(`<p>${inline(t)}</p>`); para = []; } };
  const uid = (t) => { let id = slugify(t), n = 2; while (ids.has(id)) id = `${slugify(t)}-${n++}`; ids.add(id); return id; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const t = line.trim();
    if (!t) { flush(); continue; }
    let m;
    if (/^#\s/.test(t)) throw new Error(`${file}: no h1 in the body, the title is the h1`);
    if ((m = t.match(/^##\s+(.+)$/))) { flush(); const id = uid(m[1]); toc.push({ id, text: m[1] }); words += m[1].split(/\s+/).length; out.push(`<h2 id="${id}">${inline(m[1])}</h2>`); continue; }
    if ((m = t.match(/^###\s+(.+)$/))) { flush(); words += m[1].split(/\s+/).length; out.push(`<h3 id="${uid(m[1])}">${inline(m[1])}</h3>`); continue; }
    if (t === ':::cta') { flush(); out.push(ctaBlock()); continue; }
    if ((m = t.match(/^:::(chat|note)$/))) {
      flush();
      const inner = [];
      while (++i < lines.length && lines[i].trim() !== ':::') if (lines[i].trim()) inner.push(lines[i].trim());
      if (i >= lines.length) throw new Error(`${file}: unclosed :::${m[1]}`);
      words += inner.join(' ').split(/\s+/).length;
      out.push(m[1] === 'chat' ? chatBlock(inner) : `<aside class="note">${icon('info')}<div>${inner.map((p) => `<p>${inline(p)}</p>`).join('')}</div></aside>`);
      continue;
    }
    if (/^[-*]\s/.test(t) || /^\d+\.\s/.test(t)) {
      flush();
      const ordered = /^\d+\./.test(t);
      const items = [];
      for (; i < lines.length && (ordered ? /^\d+\.\s/ : /^[-*]\s/).test(lines[i].trim()); i++) items.push(lines[i].trim().replace(/^([-*]|\d+\.)\s+/, ''));
      i--;
      words += items.join(' ').split(/\s+/).length;
      out.push(`<${ordered ? 'ol' : 'ul'}>${items.map((it) => `<li>${inline(it)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }
    if (t.startsWith('|')) {
      flush();
      const rows = [];
      for (; i < lines.length && lines[i].trim().startsWith('|'); i++) rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
      i--;
      const [headRow, sep, ...rest] = rows;
      if (!sep || !sep.every((c) => /^:?-{2,}:?$/.test(c))) throw new Error(`${file}: a table needs a |---| line under its header`);
      words += rows.flat().join(' ').split(/\s+/).length;
      out.push(`<div class="tbl" tabindex="0" role="region" aria-label="${esc(headRow.join(', '))}"><table><thead><tr>${headRow.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rest.map((r) => `<tr>${r.map((c, j) => j === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (t.startsWith(':::')) throw new Error(`${file}: unknown block ${t}`);
    para.push(t);
  }
  flush();
  return { html: out.join('\n'), toc, words };
}

function loadPosts() {
  const dir = path.join(ROOT, 'content/blogs');
  if (!fs.existsSync(dir)) return [];
  const posts = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => {
    const rel = `content/blogs/${f}`;
    const { front, body } = parseFront(read(rel), f);
    for (const k of ['title', 'description', 'category', 'date', 'summary']) if (!front[k]) throw new Error(`${f}: missing ${k}`);
    if (!CATS.has(front.category)) throw new Error(`${f}: unknown category "${front.category}"`);
    const slug = f.replace(/\.md$/, '');
    const r = md(body, f);
    return {
      ...front, slug, body,
      keywords: front.keywords || '',
      takeaways: front.takeaways || [],
      faq: front.faq || [],
      related: String(front.related || '').split(',').map((x) => x.trim()).filter(Boolean),
      path: `/blogs/${slug}/`, url: `${SITE}/blogs/${slug}/`,
      short: front.title.match(/^[^:?]+\??/)[0],
      cat: CATS.get(front.category),
      html: r.html, toc: r.toc, words: r.words, minutes: Math.max(1, Math.round(r.words / 210)),
      modified: front.updated || [gitDate(rel), front.date].sort().pop(),
      og: fs.existsSync(path.join(ROOT, `og/blogs/${slug}.png`)) ? `${SITE}/og/blogs/${slug}.png` : S.meta.ogImage,
    };
  });
  const rank = (p) => { const i = B.order.indexOf(p.slug); return i < 0 ? 1e3 : i; };
  return posts.sort((a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date));
}
const POSTS = loadPosts();

/* ------------------------------------------------------------ shared bits */
/** Decorative cover art in brand colours, built from the P's bars. */
function cover(p, cls = '') {
  const c = p.cat;
  const v = [...p.slug].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3;
  const inner = {
    tally: '<span class="cc-h"></span><span class="cc-r"><i></i><b></b></span><span class="cc-r"><i></i><b></b></span><span class="cc-r"><i></i><b></b></span><span class="cc-t"><i></i><b></b></span>',
    automation: '<span class="cc-flow"><i></i><i></i><i></i><i></i></span><span class="cc-r"><i></i><b></b></span><span class="cc-r"><i></i><b></b></span>',
    billing: '<span class="cc-h"></span><span class="cc-r"><i></i><b></b></span><span class="cc-r"><i></i><b></b></span><span class="cc-t"><i></i><b></b></span><span class="cc-tear"></span>',
    ai: '<span class="cc-b cc-bu"></span><span class="cc-b cc-ba"></span><span class="cc-b cc-ba2"></span><span class="cc-ok"></span>',
  }[c.key];
  return `<div class="cover cov-${c.key} cov-v${v}${cls ? ' ' + cls : ''}" aria-hidden="true">${pDivs('cov-p', 'cov-bar', 'cov-cur')}<div class="cov-card">${inner}<span class="cov-icon">${icon(c.icon)}</span></div></div>`;
}

const catChip = (p) => `<span class="cat-chip cat-${p.cat.key}">${icon(p.cat.icon)}${esc(p.category)}</span>`;
const postMeta = (p, { long = false } = {}) => `<p class="post-meta">${long ? `<span>${esc(BP.by)}</span>` : ''}<span>${icon('calendar')}<time datetime="${p.modified}">${long && p.modified !== p.date ? esc(BP.updated) + ' ' : ''}${fmtDate(p.modified)}</time></span><span>${icon('clock-3')}${p.minutes} ${esc(BP.minRead)}</span></p>`;

function postCard(p, { featured = false, heading = 'h3' } = {}) {
  return `<article class="bcard${featured ? ' bcard-feat' : ''}" data-cat="${p.cat.key}">
  <a class="bcard-cover" href="${p.path}" tabindex="-1" aria-hidden="true">${cover(p)}</a>
  <div class="bcard-body">
    ${featured ? `<p class="feat-k">${esc(BP.featured)}</p>` : ''}${catChip(p)}
    <${heading} class="bcard-t"><a href="${p.path}">${esc(p.title)}</a></${heading}>
    <p class="bcard-d">${esc(featured ? p.summary : p.description)}</p>
    ${postMeta(p)}
  </div>
</article>`;
}

function crumbs(list) {
  return `<nav class="crumbs" aria-label="${esc(BP.breadcrumb)}"><ol>${list.map((c, i) => `<li>${i < list.length - 1 ? `<a href="${c.href}">${esc(c.label)}</a>${icon('chevron-right')}` : `<span aria-current="page">${esc(c.label)}</span>`}</li>`).join('')}</ol></nav>`;
}
const crumbLd = (list) => ({ '@type': 'BreadcrumbList', itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: SITE + c.href })) });

function accItem(prefix, id, q, a, { copy = false } = {}) {
  return `<div class="acc-item" id="${prefix}${id}">
      <h3 class="acc-h"><button type="button" class="acc-btn" id="${prefix}${id}-q" aria-expanded="false" aria-controls="${prefix}${id}-a"><span>${esc(q)}</span><span class="acc-ic" aria-hidden="true">${icon('plus')}</span></button></h3>
      <div class="acc-a" id="${prefix}${id}-a" role="region" aria-labelledby="${prefix}${id}-q"><div class="acc-in"><p>${inline(a)}</p>${copy ? `<button type="button" class="copy-link" data-copy="${prefix}${id}" data-done="${esc(FP.copied)}">${icon('link')}<span class="sr-only">${esc(FP.copyLink)}</span></button>` : ''}</div></div>
    </div>`;
}

const ORG = { '@type': 'Organization', '@id': S.meta.publisherUrl + '/#org', name: S.meta.publisher, alternateName: 'gaa-tha', url: S.meta.publisherUrl, email: S.contact.email, telephone: S.contact.phones[0].href.replace('tel:', '') };
const WEBSITE = { '@type': 'WebSite', '@id': SITE + '/#website', url: SITE + '/', name: 'PONT AI', inLanguage: 'en-IN', publisher: { '@id': ORG['@id'] } };
const APP_REF = { '@id': S.meta.url + '#app' };
const ld = (graph) => JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');

/* ------------------------------------------------------------ document */
function jsonLd() {
  const m = S.meta;
  return ld([
    {
      '@type': 'SoftwareApplication', '@id': m.url + '#app', name: m.appName, url: m.url, description: m.description,
      applicationCategory: m.appCategory, operatingSystem: m.operatingSystem, image: m.ogImage, publisher: { '@id': ORG['@id'] },
      offers: S.pricing.plans.map((p) => ({ '@type': 'Offer', name: `PONT AI, ${p.name}`, url: m.url + '#pricing', price: p.total, priceCurrency: 'INR',
        priceSpecification: { '@type': 'UnitPriceSpecification', price: p.perMonth, priceCurrency: 'INR', valueAddedTaxIncluded: false, unitText: 'month', billingIncrement: 1, referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: 'MON' } } })),
    },
    ORG, WEBSITE,
    { '@type': 'FAQPage', '@id': m.url + '#faq', mainEntity: S.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ]);
}

/** CSS sections of pontai.css by their divider name, so content pages skip the landing page's motion styles. */
function cssSections(names) {
  const src = read('assets/pontai.css');
  const parts = src.split(/\/\* -{20,} ([^*]+?) \*\//);
  const out = [];
  for (let i = 1; i < parts.length; i += 2) if (names.includes(parts[i].trim())) out.push(parts[i + 1]);
  return out.join('\n');
}
const minify = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '\n').trim();
const LANDING_CSS = () => minify(read('assets/pontai.css'));
const CONTENT_CSS = () => minify(cssSections(['fonts', 'tokens', 'base', 'type', 'buttons', 'header', 'faq', 'footer', 'mobile cta + film']) + read('assets/content.css'));
const LANDING_BOOT = `<script>(function(d){var h=d.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches;h.classList.remove('no-js');h.classList.add('js',r?'rm':'motion');try{if(!r&&!sessionStorage.getItem('pa-intro')&&!/[?&]nointro/.test(location.search))h.classList.add('intro')}catch(e){}setTimeout(function(){if(!window.__pa)h.classList.remove('motion','intro')},3500)})(document)</script>`;
const CONTENT_BOOT = `<script>document.documentElement.classList.replace('no-js','js')</script>`;

function head({ title, description, canonical, noindex = false, ld: data = '', css = LANDING_CSS(), boot = LANDING_BOOT, og = S.meta.ogImage, ogAlt = S.meta.ogImageAlt, type = 'website', article = null, preload = ['poppins-700', 'poppins-400'] }) {
  const m = S.meta;
  return `<!doctype html>
<html lang="en-IN" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`}
<meta name="theme-color" content="${m.themeColor}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="PONT AI">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:locale" content="en_IN">
${article ? `<meta property="article:published_time" content="${article.date}">
<meta property="article:modified_time" content="${article.modified}">
<meta property="article:section" content="${esc(article.category)}">
${article.keywords.split(',').map((k) => k.trim()).filter(Boolean).map((k) => `<meta property="article:tag" content="${esc(k)}">`).join('\n')}
` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${og}">
<meta name="twitter:image:alt" content="${esc(ogAlt)}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${esc(BP.feedTitle)}" href="${SITE}/blogs/feed.xml">
${preload.map((f) => `<link rel="preload" href="/assets/fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<style>${css}</style>
${boot}
${data ? `<script type="application/ld+json">${data}</script>` : ''}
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
const contentScript = () => `<script defer src="/assets/content.js?v=${hash('assets/content.js')}"></script>`;
const mcta = () => `<div class="mcta" data-mcta>${btnDemo()}<a class="mcta-call" href="${S.contact.phones[0].href}" aria-label="${esc(S.ui.call)}">${icon('phone')}</a></div>`;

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
${pricingSec()}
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

/** Shell shared by the blog and FAQ pages. */
function contentPage({ head: h, active, body, bodyCls = '' }) {
  return `${head({ ...h, css: CONTENT_CSS(), boot: CONTENT_BOOT })}
<body class="cp${bodyCls ? ' ' + bodyCls : ''}">
<a class="skip" href="#main">${esc(S.ui.skip)}</a>
<div class="dots" aria-hidden="true"></div>
${header({ home: false, active })}
<main id="main">
${body}
</main>
${footer({ home: false })}
${mcta()}
${contentScript()}
</body>
</html>
`;
}

function ctaBand() {
  return `<div class="wrap band-wrap">${ctaBlock().replace('class="post-cta"', 'class="post-cta post-cta-band"')}</div>`;
}

/* ------------------------------------------------------------ blog index */
function blogIndexPage() {
  const list = [{ label: BP.home, href: '/' }, { label: BP.blogs, href: '/blogs/' }];
  const [feat, ...rest] = POSTS;
  const count = (c) => POSTS.filter((p) => p.cat.key === c.key).length;
  const popular = faqGroups.flatMap((g) => g.items.slice(0, 1)).slice(0, 6);
  const og = fs.existsSync(path.join(ROOT, 'og/blogs.png')) ? `${SITE}/og/blogs.png` : S.meta.ogImage;
  const data = ld([
    { '@type': 'Blog', '@id': BP.url + '#blog', url: BP.url, name: BP.feedTitle, description: BP.description, inLanguage: 'en-IN', publisher: { '@id': ORG['@id'] }, isPartOf: { '@id': WEBSITE['@id'] }, about: APP_REF,
      blogPost: POSTS.map((p) => ({ '@type': 'BlogPosting', '@id': p.url + '#article', headline: p.title, url: p.url, datePublished: p.date, dateModified: p.modified, description: p.description, image: p.og })) },
    crumbLd(list), ORG, WEBSITE,
  ]);
  const body = `<div class="b-hero">
  <div class="wrap">
    ${crumbs(list)}
    <p class="kicker">${esc(BP.kicker)}</p>
    <h1 class="b-h1">${esc(BP.h1)}</h1>
    <p class="sub">${esc(BP.sub)}</p>
    <div class="filters" role="group" aria-label="${esc(BP.filterLabel)}">
      <button type="button" class="filter" data-filter="all" aria-pressed="true">${icon('list')}<span>${esc(BP.all)}</span><small>${POSTS.length}</small></button>
      ${B.categories.filter(count).map((c) => `<button type="button" class="filter" data-filter="${c.key}" aria-pressed="false">${icon(c.icon)}<span>${esc(c.name)}</span><small>${count(c)}</small></button>`).join('\n      ')}
    </div>
  </div>
</div>
<div class="b-list">
  <div class="wrap">
    ${feat ? postCard(feat, { featured: true, heading: 'h2' }) : ''}
    <div class="bgrid">${rest.map((p) => postCard(p, { heading: 'h2' })).join('\n')}</div>
    <p class="b-empty" data-filter-empty hidden>${esc(BP.noPosts)}</p>
  </div>
</div>
<div class="wrap">
  <div class="faq-band">
    <div class="fb-copy">
      <p class="fb-t">${esc(BP.faqBandTitle)}</p>
      <p class="fb-b">${esc(BP.faqBandBody.replace('{n}', faqGroups.reduce((n, g) => n + g.items.length, 0)))}</p>
      <a class="btn btn-primary" href="/faqs/"><span>${esc(BP.faqBandCta)}</span>${icon('arrow-right')}</a>
    </div>
    <ul class="fb-qs">${popular.map((q) => `<li><a href="/faqs/#q-${q.id}">${icon('message-circle-question')}<span>${esc(q.q)}</span>${icon('arrow-up-right')}</a></li>`).join('')}</ul>
  </div>
</div>
${ctaBand()}`;
  return contentPage({ head: { title: BP.title, description: BP.description, canonical: BP.url, ld: data, og }, active: '/blogs/', body, bodyCls: 'blog-index' });
}

/* ------------------------------------------------------------ blog post */
function postPage(p) {
  const list = [{ label: BP.home, href: '/' }, { label: BP.blogs, href: '/blogs/' }, { label: p.short, href: p.path }];
  const related = p.related.map((s) => POSTS.find((x) => x.slug === s)).filter(Boolean);
  for (const x of POSTS) { if (related.length >= 3) break; if (x !== p && !related.includes(x) && x.cat === p.cat) related.push(x); }
  for (const x of POSTS) { if (related.length >= 3) break; if (x !== p && !related.includes(x)) related.push(x); }
  const faqId = 'questions';
  const toc = [...p.toc, ...(p.faq.length ? [{ id: faqId, text: BP.faqTitle }] : [])];
  const tocList = `<ol>${toc.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol>`;
  const graph = [
    {
      '@type': 'BlogPosting', '@id': p.url + '#article', headline: p.title, description: p.description, abstract: p.summary,
      image: p.og, datePublished: p.date, dateModified: p.modified, inLanguage: 'en-IN', url: p.url, mainEntityOfPage: p.url,
      articleSection: p.category, keywords: p.keywords, wordCount: p.words,
      author: { '@type': 'Organization', name: BP.author, url: SITE + '/' }, publisher: { '@id': ORG['@id'] },
      isPartOf: { '@id': BP.url + '#blog' }, about: APP_REF,
    },
    crumbLd(list), ORG, WEBSITE,
  ];
  if (p.faq.length) graph.push({ '@type': 'FAQPage', '@id': p.url + '#questions', mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '') } })) });
  const body = `<div class="progress" aria-hidden="true"><i data-progress></i></div>
<article class="post" data-article>
  <header class="post-hero">
    <div class="wrap">
      ${crumbs(list)}
      ${catChip(p)}
      <h1 class="post-h1">${esc(p.title)}</h1>
      ${postMeta(p, { long: true })}
    </div>
  </header>
  <div class="wrap post-grid">
    <div class="post-main">
      <div class="answer-box"><p class="ab-k">${icon('zap')}${esc(BP.quickAnswer)}</p><p class="ab-t">${inline(p.summary)}</p></div>
      ${cover(p, 'cover-lg')}
      ${p.takeaways.length ? `<div class="takeaways"><h2 class="tk-h">${esc(BP.takeaways)}</h2><ul>${p.takeaways.map((t) => `<li>${icon('check')}<span>${inline(t)}</span></li>`).join('')}</ul></div>` : ''}
      <details class="toc-m"><summary>${icon('list')}<span>${esc(BP.onThisPage)}</span>${icon('chevron-down')}</summary><nav aria-label="${esc(BP.onThisPage)}">${tocList}</nav></details>
      <div class="prose">
${p.html}
      </div>
      ${p.faq.length ? `<section class="post-faq" aria-labelledby="${faqId}">
        <h2 id="${faqId}" class="pf-h">${esc(BP.faqTitle)}</h2>
        <div class="acc">${p.faq.map((f, i) => accItem('faq-', i + 1, f.q, f.a)).join('')}</div>
        <p class="pf-more"><a href="/faqs/">${esc(BP.faqBandCta)}</a>${icon('arrow-right')}</p>
      </section>` : ''}
      <div class="share"><span>${esc(BP.share)}</span><button type="button" class="btn btn-ghost btn-sm" data-copy="" data-done="${esc(BP.copied)}">${icon('link')}<span class="sr-only">${esc(BP.copyLink)}</span><span aria-hidden="true">${esc(BP.copyLink)}</span></button></div>
    </div>
    <aside class="post-side">
      <div class="side-sticky">
        <nav class="toc" data-toc aria-label="${esc(BP.onThisPage)}"><p class="toc-h">${esc(BP.onThisPage)}</p>${tocList}</nav>
        <div class="side-card">
          <span class="sc-mark">${pMini()}</span>
          <p class="sc-t">${esc(BP.sideCardTitle)}</p>
          <p class="sc-b">${esc(BP.sideCardBody)}</p>
          ${btnDemo('btn-sm')}
        </div>
      </div>
    </aside>
  </div>
</article>
<section class="related" aria-labelledby="related-h">
  <div class="wrap">
    <h2 id="related-h" class="rel-h">${esc(BP.relatedTitle)}</h2>
    <div class="bgrid">${related.slice(0, 3).map((x) => postCard(x)).join('\n')}</div>
  </div>
</section>`;
  return contentPage({ head: { title: `${p.title} | PONT AI`, description: p.description, canonical: p.url, ld: ld(graph), og: p.og, ogAlt: p.title, type: 'article', article: p }, active: '/blogs/', body, bodyCls: 'blog-post' });
}

/* ------------------------------------------------------------ faq page */
function faqHubPage() {
  const list = [{ label: BP.home, href: '/' }, { label: FP.kicker, href: '/faqs/' }];
  const total = faqGroups.reduce((n, g) => n + g.items.length, 0);
  const og = fs.existsSync(path.join(ROOT, 'og/faqs.png')) ? `${SITE}/og/faqs.png` : S.meta.ogImage;
  const ids = new Set();
  for (const g of faqGroups) for (const it of g.items) { if (ids.has(it.id)) throw new Error(`faqs.mjs: duplicate id ${it.id}`); ids.add(it.id); }
  const data = ld([
    { '@type': 'FAQPage', '@id': FP.url + '#faq', url: FP.url, name: FP.title, inLanguage: 'en-IN', about: APP_REF, isPartOf: { '@id': WEBSITE['@id'] },
      mainEntity: faqGroups.flatMap((g) => g.items.map((it) => ({ '@type': 'Question', '@id': `${FP.url}#q-${it.id}`, name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } }))) },
    crumbLd(list), ORG, WEBSITE,
  ]);
  const guides = POSTS.slice(0, 4);
  const body = `<div class="f-hero">
  <div class="wrap">
    ${crumbs(list)}
    <p class="kicker">${esc(FP.kicker)}</p>
    <h1 class="f-h1">${esc(FP.h1)}</h1>
    <p class="sub">${esc(FP.sub)}</p>
    <form class="f-search" role="search">
      <label for="faq-q" class="sr-only">${esc(FP.searchLabel)}</label>
      ${icon('search')}
      <input id="faq-q" type="search" placeholder="${esc(FP.searchPlaceholder)}" autocomplete="off" data-faq-search>
      <output class="f-count" for="faq-q" data-faq-count data-one="${esc(FP.countOne)}" data-many="${esc(FP.countMany)}" aria-live="polite">${total} ${esc(FP.countMany)}</output>
    </form>
  </div>
</div>
<div class="wrap f-grid">
  <nav class="f-cats" aria-label="${esc(FP.allLabel)}">
    <ul>${faqGroups.map((g) => `<li><a href="#${g.id}" data-cat-link>${icon(g.icon)}<span>${esc(g.title)}</span><small>${g.items.length}</small></a></li>`).join('')}</ul>
  </nav>
  <div class="faq-hub">
    ${faqGroups.map((g) => `<section class="f-group" id="${g.id}" data-group aria-labelledby="${g.id}-h">
      <h2 class="f-gh" id="${g.id}-h"><span class="f-gi">${icon(g.icon)}</span>${esc(g.title)}</h2>
      <div class="acc">${g.items.map((it) => accItem('q-', it.id, it.q, it.a, { copy: true })).join('')}</div>
    </section>`).join('\n    ')}
    <div class="f-none" data-faq-none hidden>${icon('search-x')}<p>${esc(FP.noResults)}</p><a class="btn btn-ghost" href="mailto:${S.contact.email}">${icon('mail')}<span>${esc(S.contact.email)}</span></a></div>
  </div>
</div>
<div class="wrap">
  <div class="f-still">
    <div class="fs-copy">
      <h2 class="fs-t">${esc(FP.stillTitle)}</h2>
      <p class="fs-b">${esc(FP.stillBody)}</p>
      <div class="actions">${btnDemo()}<a class="btn btn-ghost-dark" href="mailto:${S.contact.email}">${icon('mail')}<span>${esc(S.contact.email)}</span></a><a class="btn btn-ghost-dark" href="${S.contact.phones[0].href}">${icon('phone')}<span>${nb(S.contact.phones[0].label)}</span></a></div>
    </div>
    <div class="fs-guides">
      <p class="fs-gh">${esc(FP.guidesTitle)}</p>
      <ul>${guides.map((p) => `<li><a href="${p.path}">${catChip(p)}<span>${esc(p.title)}</span></a></li>`).join('')}</ul>
    </div>
  </div>
</div>`;
  return contentPage({ head: { title: FP.title, description: FP.description, canonical: FP.url, ld: data, og }, active: '/faqs/', body, bodyCls: 'faq-page' });
}

function notFoundPage() {
  const n = S.notFound;
  return `${head({ title: n.title, description: S.meta.description, canonical: S.meta.url, noindex: true, css: CONTENT_CSS(), boot: CONTENT_BOOT, preload: [] })}
<body class="nf">
<a class="skip" href="#main">${esc(S.ui.skip)}</a>
<div class="dots" aria-hidden="true"></div>
<main id="main" class="nf-main">
  <a href="/" class="brand" aria-label="${esc(S.ui.homeLabel)}">${inlineLogo('brand/pont-ai-logo.svg', 'logo')}</a>
  <h1 class="h2">${esc(n.h1)}</h1>
  <p class="sub">${esc(n.sub)}</p>
  <div class="actions"><a class="btn btn-ghost" href="/">${esc(n.home)}</a><a class="btn btn-ghost" href="/blogs/">${esc(BP.blogs)}</a><a class="btn btn-ghost" href="/faqs/">${esc(FP.kicker)}</a>${btnDemo()}</div>
</main>
</body>
</html>
`;
}

/* ------------------------------------------------------------ feeds and machine-readable files */
function lastChanged() {
  return gitDate('src') && [gitDate('src'), gitDate('build.mjs'), gitDate('assets')].sort().pop() || new Date().toISOString().slice(0, 10);
}

function sitemap() {
  const d = lastChanged();
  const newest = POSTS.map((p) => p.modified).sort().pop() || d;
  const urls = [
    [S.meta.url, d, '1.0'],
    [BP.url, [d, newest].sort().pop(), '0.9'],
    [FP.url, [d, gitDate('src/faqs.mjs') || d].sort().pop(), '0.9'],
    ...POSTS.map((p) => [p.url, p.modified, '0.8']),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, lm, pr]) => `  <url>
    <loc>${u}</loc>
    <lastmod>${lm}</lastmod>
    <priority>${pr}</priority>
  </url>`).join('\n')}
</urlset>
`;
}

function rss() {
  const rfc = (iso) => new Date(iso + 'T09:00:00+05:30').toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(BP.feedTitle)}</title>
  <link>${BP.url}</link>
  <atom:link href="${SITE}/blogs/feed.xml" rel="self" type="application/rss+xml"/>
  <description>${esc(BP.description)}</description>
  <language>en-IN</language>
  <lastBuildDate>${rfc(POSTS.map((p) => p.modified).sort().pop() || lastChanged())}</lastBuildDate>
${[...POSTS].sort((a, b) => b.date.localeCompare(a.date)).map((p) => `  <item>
    <title>${esc(p.title)}</title>
    <link>${p.url}</link>
    <guid isPermaLink="true">${p.url}</guid>
    <pubDate>${rfc(p.date)}</pubDate>
    <category>${esc(p.category)}</category>
    <description>${esc(p.summary)}</description>
  </item>`).join('\n')}
</channel>
</rss>
`;
}

/** Plain text for AI assistants and answer engines (llmstxt.org). */
const plain = (s) => strip(s).replace(/\*\*/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `${t} (${u.startsWith('/') ? SITE + u : u})`);
function llms() {
  const m = S.meta;
  const facts = [
    S.hero.sub,
    ...S.features.tabs.map((t) => `${t.label}: ${t.items.join('; ')}.${t.soon ? ` Coming soon: ${t.soon.map((x) => x.label).join(', ')}.` : ''}`),
    ...S.checks.items.map((c) => `${c.title} ${c.body}`),
    ...S.checks.more.map((c) => `${c.title} ${c.body}`),
    `Security: ${S.security.sub} ${S.security.tiles.map((t) => t.title).join(' ')}`,
    `Setup: ${S.setup.sub} Needs: ${S.setup.need.map((n) => n.text).join('; ')}.`,
    `Price: ${landingAnswer('How much does PONT AI cost?')} ${S.pricing.note}`,
    `Ready today in every plan: ${featureGroups.flatMap((g) => g.items).filter(([, s]) => s === 'live').map(([n]) => n).join('; ')}.`,
    `On the way, not ready today: ${featureGroups.flatMap((g) => g.items).filter(([, s]) => s === 'monthly' || s === 'next').map(([n]) => n).join('; ')}.`,
    `Custom options (6 month and 1 year plans): ${S.pricing.cards.six[1].items.join('; ')}.`,
    `Custom projects (1 year plan), for example: ${S.pricing.cards.year[1].items.join('; ')}.`,
    `Not yet supported: ${landingAnswer('What can\'t it do yet?')}`,
  ];
  return `# PONT AI

> ${m.description}

PONT AI is a product of gaa-tha (Gaatha Global Marketing Private Limited, Gujarat, India). It connects TallyPrime to Claude, so business owners, accountants, CAs and bookkeeping firms can post checked Tally entries and get answers from their books by typing in plain words or sending a bill photo. To see it working, book a demo.

## Key facts

${facts.map((f) => `- ${f}`).join('\n')}

## Pages

- [PONT AI home](${m.url}): what PONT AI does, how it works, checks, security, setup, prices.
- [FAQs](${FP.url}): ${FP.description}
- [Blog](${BP.url}): ${BP.description}

## Guides

${POSTS.map((p) => `- [${p.title}](${p.url}): ${p.description}`).join('\n')}

## Contact

- Email: ${S.contact.email}
- Phone: ${S.contact.phones.map((p) => p.label).join(', ')}
- Book a demo: ${m.url}#demo

## Full text

- [llms-full.txt](${SITE}/llms-full.txt): every FAQ answer and every guide in plain text.
`;
}
const landingAnswer = (q) => S.faq.items.find(([x]) => x === q)[1];

function llmsFull() {
  const faqs = faqGroups.map((g) => `## ${g.title}\n\n${g.items.map((it) => `### ${it.q}\n\n${it.a}\n\nLink: ${FP.url}#q-${it.id}`).join('\n\n')}`).join('\n\n');
  const posts = POSTS.map((p) => {
    const body = p.body.replace(/^:::cta\s*$/gm, '').replace(/^:::(chat|note)\s*$/gm, '').replace(/^:::\s*$/gm, '').replace(/^you:/gim, 'You:').replace(/^pontai:/gim, 'PONT AI:').replace(/\n{3,}/g, '\n\n').trim();
    return `# ${p.title}\n\nURL: ${p.url}\nCategory: ${p.category}\nUpdated: ${p.modified}\n\nQuick answer: ${p.summary}\n\n${plain(body)}\n\n## Questions\n\n${p.faq.map((f) => `### ${f.q}\n\n${plain(f.a)}`).join('\n\n')}`;
  }).join('\n\n---\n\n');
  return `${llms()}\n---\n\n# PONT AI FAQs\n\n${faqs}\n\n---\n\n${posts}\n`;
}

/* ------------------------------------------------------------ checks */
function lint(html, name) {
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  const problems = [];
  if (/[\u2013\u2014]/.test(html)) problems.push('em or en dash found');
  if (/tallybridge/i.test(html)) problems.push('"TallyBridge" found');
  if (/free trial|\bfree\b/i.test(text)) problems.push('"free" found');
  if (/bank-grade|military-grade|100% secure|zero impact|maker-checker|approval workflow/i.test(text)) problems.push('banned claim found');
  if (name.endsWith('.html') && (html.match(/<h1[\s>]/g) || []).length !== 1) problems.push('page must have exactly one h1');
  if (problems.length) { console.error(`${name}: ${problems.join('; ')}`); process.exitCode = 1; }
}

/** Every internal link must reach a page or an anchor that exists. */
function checkLinks(files) {
  const pages = new Map();
  for (const [f, html] of Object.entries(files)) {
    if (!f.endsWith('.html')) continue;
    const route = f === '404.html' ? '/404' : '/' + f.replace(/index\.html$/, '');
    pages.set(route, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  const ok = new Set(['/blogs/feed.xml', '/llms.txt', '/llms-full.txt', '/sitemap.xml']);
  for (const [f, html] of Object.entries(files)) {
    if (!f.endsWith('.html')) continue;
    const self = f === '404.html' ? '/404' : '/' + f.replace(/index\.html$/, '');
    for (const [, href] of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      const [p, h] = href.split('#');
      const route = p || self;
      if (ok.has(route)) continue;
      if (!pages.has(route)) { console.error(`${f}: broken link ${href}`); process.exitCode = 1; continue; }
      if (h && h !== 'top' && h !== 'main' && !pages.get(route).has(h)) { console.error(`${f}: missing anchor ${href}`); process.exitCode = 1; }
    }
  }
}

/* ------------------------------------------------------------ write */
const out = {
  'index.html': page(),
  '404.html': notFoundPage(),
  'blogs/index.html': blogIndexPage(),
  ...Object.fromEntries(POSTS.map((p) => [`blogs/${p.slug}/index.html`, postPage(p)])),
  'faqs/index.html': faqHubPage(),
  'blogs/feed.xml': rss(),
  'sitemap.xml': sitemap(),
  'llms.txt': llms(),
  'llms-full.txt': llmsFull(),
};
// Remove pages of posts that no longer exist.
const blogDir = path.join(ROOT, 'blogs');
if (fs.existsSync(blogDir)) for (const d of fs.readdirSync(blogDir, { withFileTypes: true })) if (d.isDirectory() && !POSTS.some((p) => p.slug === d.name)) fs.rmSync(path.join(blogDir, d.name), { recursive: true });
for (const [f, txt] of Object.entries(out)) lint(txt, f);
// Prices live in src/site.mjs only, so a post can never show an old one.
for (const p of POSTS) if (/pricing|per month|\/\s?(mo|month|year)\b/i.test(p.body + p.summary)) { console.error(`blogs/${p.slug}: price wording found`); process.exitCode = 1; }
checkLinks(out);
for (const [f, txt] of Object.entries(out)) {
  fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true });
  fs.writeFileSync(path.join(ROOT, f), txt);
}
console.log(`pontai: wrote ${Object.keys(out).length} files (${POSTS.length} blog posts, ${faqGroups.reduce((n, g) => n + g.items.length, 0)} FAQs)`);
