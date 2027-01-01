/**
 * PONT AI brochure: 9 A4 pages, one teal line running through all of them.
 *
 *   node pontai/tools/make-brochure.mjs      (needs Playwright)
 *
 * Writes pontai/brochure/pont-ai-brochure.pdf. Prices, contact details and the
 * company lines come from src/site.mjs, so change them there and rebuild.
 * All positions are millimetres on a 210 x 297 page.
 */
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pricing, contact, footer } from '../src/site.mjs';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const read = (p, enc = 'utf8') => readFileSync(join(root, p), enc);

/* ------------------------------------------------------------- tokens */
const INK = '#08313A', INK2 = '#0F424D', MIST = '#EEF6F4', TEAL = '#12B5A6', WARN = '#D4472F';
const PEACH = '#FAE8DF', WHITE = '#FFFFFF', TINT = '#D3EEEA', GREY = '#4B6A71', SOFT = '#B9D0CF';
const SKIN = '#B9754F', DEEP = '#0A7F74'; // DEEP: teal dark enough for text on light pages
const pt = (n) => n * 0.35278;

/* ------------------------------------------------------------- helpers */
const inner = (svg) => svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<title>.*?<\/title>/, '');
const markArt = inner(read('brand/pont-ai-mark.svg'));
const logo = { light: inner(read('brand/pont-ai-logo.svg')), dark: inner(read('brand/pont-ai-logo-dark.svg')) };
if (!logo.light.includes('#08313A')) [logo.light, logo.dark] = [logo.dark, logo.light];
const qr = read('tools/brochure/qr.svg');

/** Logo artwork, h = height in mm. `on` is the background it sits on. */
const logoAt = (x, y, h, on = 'light') => `<svg x="${x}" y="${y}" width="${h * 556.2 / 116}" height="${h}" viewBox="0 0 556.2 116">${logo[on]}</svg>`;
const mark = (x, y, h) => `<svg x="${x}" y="${y}" width="${h * 78 / 115}" height="${h}" viewBox="0 0 78 115">${markArt}</svg>`;
/** SVG text, size in points. */
const st = (x, y, s, size, { fill = INK, w = 500, a = 'start', ls = 0 } = {}) => `<text x="${x}" y="${y}" font-size="${pt(size)}" fill="${fill}" font-weight="${w}" text-anchor="${a}" letter-spacing="${ls}">${s}</text>`;
const rr = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const line = (d, stroke = TEAL, w = 2.4, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const g = (x, y, s, art, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${art}</g>`;
const tick = (x, y, r, bg = TEAL, fg = WHITE) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/>${line(`M${x - r * .42} ${y + r * .04}l${r * .3} ${r * .32}l${r * .56} ${-r * .64}`, fg, r * .24)}`;
/** HTML text block. */
const t = (x, y, w, size, html, { c = INK, wt = 400, lh = 1.45, a = 'left', ls = 0, tag = 'p' } = {}) =>
  `<${tag} style="left:${x}mm;top:${y}mm;width:${w}mm;font-size:${size}pt;color:${c};font-weight:${wt};line-height:${lh};text-align:${a};letter-spacing:${ls}em">${html}</${tag}>`;
const h = (x, y, w, size, html, o = {}) => t(x, y, w, size, html, { wt: 700, lh: 1.04, ls: -0.032, tag: 'h2', ...o });

const page = (n, bg, art, text, { foot = 'light' } = {}) => `<section class="pg" style="background:${bg}">
<svg class="art" viewBox="0 0 210 297" aria-hidden="true">${art}${foot === 'teal' ? logoAt(20, 281.4, 5.4, 'light').replaceAll(TEAL, WHITE) : foot ? logoAt(20, 281.4, 5.4, foot) : ''}</svg>${text}
${foot ? t(130, 281.8, 60, 9, `<a href="https://pontai.gaa-tha.com/">pontai.gaa-tha.com</a>`, { a: 'right', wt: 500, c: { dark: SOFT, light: GREY, teal: INK }[foot] }) : ''}</section>`;

/* ------------------------------------------------------------- pictures */
/** Speech bubble with a tail. tail: 'dl' | 'dr' | '' */
const bubble = (x, y, w, hh, fill, tail = '') => `${rr(x, y, w, hh, 4, fill)}${tail === 'dl' ? `<path d="M${x + 7} ${y + hh - 1}v7l7-7z" fill="${fill}"/>` : ''}${tail === 'dr' ? `<path d="M${x + w - 7} ${y + hh - 1}v7l-7-7z" fill="${fill}"/>` : ''}`;

/** Supplier bill, 40 x 52, origin top left. */
const bill = (detail = true) => {
  let zig = 'M0 2a2 2 0 0 1 2-2h36a2 2 0 0 1 2 2v48';
  for (let i = 0; i < 8; i++) zig += `l-2.5 ${i % 2 ? -2.4 : 2.4}l-2.5 ${i % 2 ? 2.4 : -2.4}`.slice(0, i < 8 ? undefined : 0);
  return `<path d="${zig}z" fill="${WHITE}" stroke="${SOFT}" stroke-width=".35"/>
  ${detail ? st(4, 7.4, 'Krishna Distributors', 7.6, { w: 700 }) : rr(4, 5, 22, 2.6, 1.3, INK)}
  ${rr(4, 10.2, 17, 1.5, .75, SOFT)}${rr(4, 13.2, 12, 1.5, .75, SOFT)}
  ${line('M4 18.6h32', SOFT, .35)}
  ${rr(4, 22, 14, 1.9, .95, INK)}${rr(28, 22, 8, 1.9, .95, INK)}${rr(4, 27, 11, 1.9, .95, SOFT)}${rr(30, 27, 6, 1.9, .95, SOFT)}
  ${line('M4 33h32', SOFT, .35)}
  ${detail ? st(4, 40.5, 'Total', 7.6, { w: 600 }) + st(36, 40.5, '₹6,66,225', 8.6, { w: 700, a: 'end' }) : rr(4, 37, 9, 2.6, 1.3, INK) + rr(23, 37, 13, 2.6, 1.3, TEAL)}`;
};

/** Desktop computer showing Tally, 56 x 50, origin top left. */
const computer = (done = true) => `
  ${rr(20, 36, 16, 9, 0, SOFT)}${rr(12, 44, 32, 3.4, 1.7, INK)}
  ${rr(0, 0, 56, 38, 3.4, INK)}${rr(2.4, 2.4, 51.2, 33.2, 1.6, WHITE)}
  <path d="M2.4 9.6V4a1.6 1.6 0 0 1 1.6-1.6h48A1.6 1.6 0 0 1 53.6 4v5.6z" fill="${TINT}"/>
  ${st(5, 7.7, 'Tally', 9, { w: 700 })}
  ${[0, 1, 2].map((i) => rr(5.4, 14 + i * 6, [17, 13, 20][i], 2.2, 1.1, i === 1 ? SOFT : INK) + rr(31, 14 + i * 6, [9, 7, 9][i], 2.2, 1.1, i === 1 ? SOFT : TEAL)).join('')}
  ${done ? tick(46.4, 28, 5.2) : ''}`;

/** Simple person, feet at 0,0, about 50 high. */
const person = ({ shirt = WARN, phone = true, hair = 'short' } = {}) => `
  ${rr(-6.4, -19, 5.6, 19, 1.6, INK)}${rr(.8, -19, 5.6, 19, 1.6, INK)}${rr(-8, -2.6, 7.4, 2.9, 1.4, INK2)}${rr(.8, -2.6, 7.4, 2.9, 1.4, INK2)}
  <path d="M-9.4-30a6 6 0 0 1 6-6h6.8a6 6 0 0 1 6 6v14.5h-18.8z" fill="${shirt}"/>
  ${rr(-2, -39, 4, 5, 1, SKIN)}
  ${line('M-7.6-31.4v11.6', shirt, 4.4)}<circle cx="-7.6" cy="-17" r="2.2" fill="${SKIN}"/>
  <circle cx="0" cy="-43.6" r="6.6" fill="${SKIN}"/>
  ${hair === 'short' ? `<path d="M-6.9-43.2c-.6-5.400 2.600-8.400 7-8.400s7.400 2.700 6.900 7.400c-1.500-.7-2.300-1.900-2.600-3.300c-2.800 1.800-6.400 2.100-9 1.500c-.9.700-1.600 1.600-2.300 2.800z" fill="${INK}"/>` : `<path d="M-7.200-36c-1.300-9 .2-15.600 7.200-15.600s8.500 6.600 7.200 15.600c-1.300.6-2.400.5-3 0c1.500-3 1.600-7.400.600-10.400c-3 1.700-6.400 1.900-9 1.300c-.8 3-.9 6.300 0 9.100c-.9.500-2 .5-3 0z" fill="${INK}"/>`}
  <circle cx="-1.500" cy="-43" r=".75" fill="${INK}"/><circle cx="3.300" cy="-43" r=".75" fill="${INK}"/>${line('M-1.200-40.200c1.100 1.300 2.900 1.300 4 0', INK, .6)}
  ${phone ? `${line('M7.400-31.400L10.600-23.600L16-27.400', shirt, 4.4)}${rr(14.800, -35.400, 5.600, 10, 1.100, INK)}${rr(15.500, -34.300, 4.200, 7.400, .4, TINT)}<circle cx="16.600" cy="-26.600" r="2.200" fill="${SKIN}"/>` : `${line('M7.600-31.400v11.600', shirt, 4.4)}<circle cx="7.600" cy="-17" r="2.200" fill="${SKIN}"/>`}`;

/** Little cart that rolls along the line. Wheels touch y = 0. */
const cart = (art) => `${art}${rr(-9, -6.4, 18, 2.4, 1.2, INK)}<circle cx="-5" cy="-2.4" r="2.4" fill="${INK}"/><circle cx="5" cy="-2.4" r="2.4" fill="${INK}"/><circle cx="-5" cy="-2.4" r=".8" fill="${MIST}"/><circle cx="5" cy="-2.4" r=".8" fill="${MIST}"/>`;

const lock = (fill = TEAL) => `${line('M-3.400 0v-3.600a3.400 3.400 0 0 1 6.800 0V0', fill, 1.700)}${rr(-5.400, -.6, 10.800, 8.600, 1.800, fill)}<circle cx="0" cy="3" r="1.200" fill="${INK}"/>${line('M0 3.200v2', INK, .9)}`;

/* ------------------------------------------------------------- 1. Cover */
const p1 = page(1, INK, `
  ${logoAt(20, 20, 13, 'dark')}
  ${line('M175.300 124V150a16 16 0 0 1-16 16H25a16 16 0 0 0-16 16V300')}
  ${rr(172, 108.400, 6.600, 17.400, 0, TEAL)}
  <g transform="rotate(6 148 230)">
    ${rr(104, 158, 84, 176, 11, '#041F25')}${rr(107.400, 161.400, 77.200, 170, 8, MIST)}
    ${rr(134, 165.400, 24, 4.200, 2.100, '#041F25')}
    ${st(113, 180.500, 'New chat', 10, { w: 600 })}${line('M107.400 185h77.200', SOFT, .3)}
    ${rr(117, 191, 62, 14, 4, INK)}${st(148, 199.700, 'cash deposit 5 lakh city bank', 9.400, { fill: WHITE, a: 'middle' })}
    ${rr(112, 212, 9, 9, 2.300, INK)}<svg x="113.800" y="213.200" width="5.600" height="6.700" viewBox="0 0 78 115">${markArt.replaceAll('#08313A', MIST)}</svg>
    ${st(125, 218.400, 'Done. It’s in Tally.', 12, { w: 700 })}
    ${rr(112, 226, 67, 46, 4, WHITE)}
    ${st(117, 234.500, 'Contra', 9.500, { w: 700 })}${st(174, 234.500, 'No. 4', 9, { a: 'end', fill: GREY })}
    ${line('M117 238.500h57', SOFT, .3)}
    ${st(117, 245.500, 'City Bank Ltd', 9)}${st(174, 245.500, '₹5,00,000', 9, { a: 'end', w: 600 })}
    ${st(117, 252.500, 'Cash', 9)}${st(174, 252.500, '₹5,00,000', 9, { a: 'end', w: 600 })}
    ${line('M117 256.500h57', SOFT, .3)}
    ${tick(120, 264.300, 3)}${st(125.400, 265.600, 'Checked and correct', 9.500, { w: 600 })}
  </g>`,
  `${h(20, 50, 185, 70, 'Type it.<br>Snap it.<br>Tally’s done.', { c: WHITE, lh: 1.02, tag: 'h1', ls: -.035 })}
   ${t(20, 186, 82, 19, 'PONT AI is the helper that writes your Tally entries for you.', { c: WHITE, wt: 500, lh: 1.38 })}
   ${t(20, 268, 74, 11, 'Works with TallyPrime', { c: SOFT, wt: 500 })}`, { foot: '' });

/* ------------------------------------------------------------- 2. The bridge */
const deck = 184, mh = 70, mw = mh * 78 / 115, mx = 105 - mw / 2, my = deck - mh * 111 / 115;
const k = mh / 115;
const cablesL = [9, 24, 39, 54, 69, 84, 99].map((y, i) => line(`M${mx + 4 * k} ${my + y * k}L${30 + i * 7.500} ${deck}`, INK, .45)).join('');
const cablesR = [[64, 9], [74, 24], [74, 39], [64, 54], [28, 69], [28, 84]].map(([x, y], i) => i < 4 ? line(`M${mx + x * k} ${my + y * k}L${180 - i * 9.500} ${deck}`, INK, .45) : '').join('');
const p2 = page(2, MIST, `
  <rect x="0" y="${deck}" width="210" height="32" fill="${TINT}"/>
  ${[0, 1, 2].map((r) => line(Array.from({ length: 9 }, (_, i) => `${i ? '' : `M${58 + r * 5} ${194 + r * 7}`}q2.600-3 5.200 0t5.200 0`).join(''), WHITE, .9)).join('')}
  <path d="M0 ${deck}h52l-8 32H0z" fill="${INK}"/><path d="M210 ${deck}h-52l8 32H210z" fill="${INK}"/>
  ${cablesL}${cablesR}${mark(mx, my, mh)}
  ${line(`M9-3V${deck - 8}a8 8 0 0 0 8 8H193a8 8 0 0 1 8 8V300`, TEAL)}
  ${g(28, deck - 1.300, .92, person())}
  ${bubble(18, 104, 50, 20, WHITE, 'dl')}${st(23, 112.500, '“cash deposit', 10.500, { w: 600 })}${st(23, 118.600, '5 lakh city bank”', 10.500, { w: 600 })}
  ${g(68, deck - 1.300, 1, cart(`${rr(-7.500, -18.600, 15, 11, 2.400, WARN)}${line('M-4.400-14.800h8.800M-4.400-11.400h5.600', WHITE, 1.200)}`))}
  ${g(139, deck - 1.300, 1, cart(`${rr(-6.500, -22, 13, 16, 1.400, WHITE, `stroke="${SOFT}" stroke-width=".3"`)}${line('M-3.800-18h7.600M-3.800-15h5', INK, 1)}${tick(2.400, -10.400, 2.500)}`))}
  ${g(154, deck - 1.300 - 38.400, .81, computer())}`,
  `${h(20, 24, 172, 52, 'Think of it<br>as a bridge.')}
   ${t(20, 68, 150, 15, 'You are on one side. Tally is on the other.<br>PONT AI carries your words across.', { c: GREY })}
   ${[['You say it', 'Just like telling a friend what happened today.'], ['PONT AI checks it', 'It makes sure the names and numbers are right.'], ['Tally has it', 'The entry is in your accounts. You typed nothing in Tally.']]
    .map(([a, b], i) => t(20 + i * 59, 224, 53, 15, a, { wt: 700, lh: 1.2, ls: -.015 }) + t(20 + i * 59, 231.500, 51, 11, b, { c: GREY, lh: 1.45 })).join('')}
   ${t(20, 258, 170, 11, '<b>Where do you say it?</b> In Claude, an AI chat app for your phone and computer. PONT AI connects Claude to TallyPrime.', { c: INK, lh: 1.5 })}`);

/* ------------------------------------------------------------- 3. Old way, new way */
const note = (x, y, r, n, a, b = '') => `<g transform="translate(${x} ${y}) rotate(${r})">${rr(-18, -9, 36, 18, 2, WHITE)}${st(-14, 1.400, n, 15, { w: 700, fill: WARN })}${st(-6.500, b ? -1.200 : 1.200, a, 9.500, { w: 600 })}${b ? st(-6.500, 3.600, b, 9.500, { w: 600 }) : ''}</g>`;
const p3 = page(3, PEACH, `
  <defs><linearGradient id="mess" gradientUnits="userSpaceOnUse" x1="0" y1="28" x2="0" y2="74"><stop offset="0" stop-color="${TEAL}"/><stop offset="1" stop-color="${WARN}"/></linearGradient><linearGradient id="calm" gradientUnits="userSpaceOnUse" x1="0" y1="154" x2="0" y2="182"><stop offset="0" stop-color="${WARN}"/><stop offset="1" stop-color="${TEAL}"/></linearGradient></defs>
  <rect x="0" y="162" width="210" height="135" fill="${TINT}"/>
  ${line('M201-3V56C201 78 176 66 160 72S120 104 148 104S168 74 132 78S72 110 96 112S118 78 84 78S22 70 22 92S60 116 70 98S40 76 34 106S46 142 74 140S96 114 78 118S76 150 112 146S140 116 122 120S124 152 160 146S190 110 168 112S150 140 178 140S196 153 176 153H100', 'url(#mess)')}
  ${line('M101 153H17a8 8 0 0 0-8 8V238a8 8 0 0 0 8 8H193a8 8 0 0 1 8 8V300', 'url(#calm)')}
  ${note(40, 87, -5, 1, 'Open the', 'voucher')}${note(84, 92, 4, 2, 'Find the', 'bank')}${note(128, 86, -3, 3, 'Pick', 'cash')}${note(172, 93, 5, 4, 'Type the', 'amount')}
  ${note(54, 131, 3, 5, 'Count the', 'notes')}${note(106, 133, -4, 6, 'Check the', 'total')}${note(158, 130, 3, 7, 'Save')}
  ${g(34, 246, .9, person())}
  ${bubble(56, 205, 58, 24, WHITE, '')}<path d="M57 214l-5 4.500l7 2z" fill="${WHITE}"/>${st(62, 215.500, '“cash deposit', 13, { w: 700 })}${st(62, 222.800, '5 lakh city bank”', 13, { w: 700 })}
  ${g(136, 246 - 47.400, 1, computer())}`,
  `${t(20, 19, 100, 13, 'Today', { c: WARN, wt: 600 })}
   ${h(20, 26, 168, 44, 'You do 7 steps.')}
   ${t(20, 46, 130, 14, 'Just to write down one cash deposit.', { c: GREY })}
   ${t(20, 171, 100, 13, 'With PONT AI', { c: DEEP, wt: 600 })}
   ${h(20, 178, 170, 44, 'You say 1 line.')}
   ${t(20, 256, 168, 14, 'That’s all. It is written in Tally and checked, in under 30 seconds.', { c: GREY })}`);

/* ------------------------------------------------------------- 4. Three things */
const rows = [60, 133, 206];
const ageing = [['0 to 30 days', 1.42, '₹1,42,000'], ['31 to 60 days', .865, '₹86,500'], ['61 to 90 days', .382, '₹38,200'], ['Over 90 days', .12, '₹12,000']];
const p4 = page(4, WHITE, `
  ${line('M201-3V44a8 8 0 0 1-8 8H17a8 8 0 0 0-8 8V300')}
  ${rows.map((y) => `<circle cx="9" cy="${y + 15}" r="4" fill="${WHITE}" stroke="${TEAL}" stroke-width="2.200"/>`).join('')}
  ${rows.map((y, i) => rr(100, y, 90, 67, 6, [TINT, PEACH, MIST][i])).join('')}
  ${rr(108, 76, 74, 15, 7.500, WHITE)}${st(114, 85.100, 'cash deposit 5 lakh city bank', 10.300, { w: 500 })}
  ${'1234567890'.split('').map((_, i) => rr(108 + i * 7.500, 99, 6, 6, 1.400, WHITE)).join('')}${'123456789'.split('').map((_, i) => rr(111.700 + i * 7.500, 106.800, 6, 6, 1.400, WHITE)).join('')}${rr(125, 114.600, 40, 6, 1.400, WHITE)}
  ${g(112, 138.500, 1.020, bill(), -6)}
  ${rr(146, 139, 32, 58, 5, INK)}${rr(148, 143, 28, 45, 1.500, WHITE)}<circle cx="162" cy="192.400" r="2.400" fill="${WHITE}"/>
  ${g(153, 150, .460, bill(false))}
  ${line('M151 152v-5h5M168 147h5v5M173 179v5h-5M156 184h-5v-5', TEAL, 1.100)}
  ${bubble(122, 212, 60, 17, INK, 'dr')}${st(127, 219.200, 'What does Sunrise', 10, { fill: WHITE, w: 500 })}${st(127, 224.600, 'Traders owe us?', 10, { fill: WHITE, w: 500 })}
  ${rr(108, 234, 66, 34, 4, WHITE)}${st(113, 242, '₹2,78,700', 14, { w: 700 })}
  ${ageing.map(([l, v, a], i) => st(113, 248.700 + i * 5, l, 7.500, { fill: GREY }) + rr(134, 246.800 + i * 5, 17 * v / 1.42, 2, 1, TEAL) + st(170, 248.700 + i * 5, a, 7.500, { a: 'end', w: 600 })).join('')}`,
  `${h(20, 22, 172, 44, 'You can do 3 things.')}
   ${[['Type it.', 'Write it like a message to a friend.', 'Money in, money out, sales bills, returns and orders.'],
      ['Snap it.', 'Take a photo of the bill. It reads it for you.', 'Supplier bills, bank statements and Excel sheets.'],
      ['Ask it.', 'Ask a question. Your books answer.', 'Who owes you, balances, ledgers and GST summary.']]
    .map(([a, b, c], i) => h(20, rows[i] + 7, 78, 38, a) + t(20, rows[i] + 24, 72, 14, b, { wt: 500, lh: 1.35 }) + t(20, rows[i] + 45, 72, 11, `<b style="color:${INK}">Good for</b><br>${c}`, { c: GREY, lh: 1.45 })).join('')}`);

/* ------------------------------------------------------------- 5. Follow one bill */
const S = [[48, 88], [162, 127], [48, 166], [162, 205], [48, 244]];
const stop = (i, art) => `<circle cx="${S[i][0]}" cy="${S[i][1]}" r="22" fill="${WHITE}" stroke="${TEAL}" stroke-width="2.200"/>${art}`;
const p5 = page(5, TINT, `
  ${line(`M9-3V80a8 8 0 0 0 8 8H48V99.500a8 8 0 0 0 8 8H154a8 8 0 0 1 8 8V138.500a8 8 0 0 1-8 8H56a8 8 0 0 0-8 8V177.500a8 8 0 0 0 8 8H154a8 8 0 0 1 8 8V216.500a8 8 0 0 1-8 8H56a8 8 0 0 0-8 8V255.500a8 8 0 0 0 8 8H193a8 8 0 0 1 8 8V300`)}
  ${stop(0, `${g(33, 76, .5, bill(false), -6)}${rr(50, 74, 14, 26, 2.400, INK)}${rr(51.400, 76.400, 11.200, 19.400, .8, TINT)}${g(53.200, 79, .19, bill(false))}<circle cx="57" cy="98" r="1" fill="${WHITE}"/>${line('M46 72l-2-3M51 70.500v-3.600M56 71l1.600-3', WARN, 1.100)}`)}
  ${stop(1, `${g(148, 111.500, .62, bill(false))}<circle cx="169" cy="126" r="8.500" fill="${WHITE}" stroke="${INK}" stroke-width="2"/>${line('M175.300 132.500l5 5', INK, 3)}${st(169, 129.400, '₹', 20, { a: 'middle', w: 700, fill: TEAL })}`)}
  ${stop(2, `${g(31, 153, .44, bill(false))}${line('M50.500 166h3', WARN, 1.400)}<path d="M55.500 155.500c4-1.500 6-1 7.500.5v20c-1.500-1.500-3.500-2-7.500-.5z" fill="${INK}" transform="translate(-.3 0)"/>${rr(55, 154.500, 11, 22, 1.600, INK)}${line('M58 160h5M58 164h5M58 168h3', WHITE, 1)}${tick(51.800, 156, 3.200)}${tick(51.800, 176, 3.200)}`)}
  ${stop(3, g(145, 190.500, .600, computer()))}
  ${stop(4, `${bubble(33, 232, 30, 18, INK, 'dl')}${st(38, 243.600, 'Done', 12.500, { w: 700, fill: WHITE })}${tick(56, 241.800, 3.600)}`)}`,
  `${h(20, 20, 172, 44, 'Follow one bill.')}
   ${t(20, 40, 150, 15, 'From a photo to Tally, in under 30 seconds.', { c: GREY })}
   ${[['You take a photo.', 'Send it in the chat.'],
      ['It reads the bill.', 'Who sent it, what you bought, how many, the price and the GST.'],
      ['It checks your books.', 'Do the names match? Is the price right? Does it add up?'],
      ['It writes it in Tally.', 'The purchase entry goes in by itself.'],
      ['It looks again.', 'It reads the entry back from Tally, then tells you it’s done.']]
    .map(([a, b], i) => { const L = i % 2 === 0; const x = L ? 78 : 36; const y = S[i][1] - 15; return `<div class="num" style="left:${x}mm;top:${y}mm">${i + 1}</div>` + t(x + 14, y + .5, 88, 18, a, { wt: 700, lh: 1.2, ls: -.02 }) + t(x + 14, y + 9.500, L ? 92 : 82, 12, b, { c: GREY, lh: 1.4 }); }).join('')}`);

/* ------------------------------------------------------------- 6. Careful and safe */
const chip = (x, y, w, s, bg, c) => rr(x, y, w, 12, 3, bg) + st(x + w / 2, y + 7.500, s, 11, { fill: c, w: 600, a: 'middle' });
const p6 = page(6, INK, `
  ${rr(112, 207, 78, 57, 0, INK2)}<path d="M112 207L151 172l39 35z" fill="${INK2}"/>
  ${line('M201-3V199a8 8 0 0 1-8 8H190L151 172L112 207V264H193a8 8 0 0 1 8 8V300', TEAL)}${line('M190 207V264', TEAL)}
  ${g(121, 215, .86, computer(false))}
  ${g(177, 247.400, 1.050, lock())}
  ${rr(118, 255.800, 66, 2.400, 1, SOFT)}${rr(122, 257, 2.400, 6, 0, SOFT)}${rr(177.600, 257, 2.400, 6, 0, SOFT)}
  ${chip(20, 68, 32, 'Sunrise Trader', WARN, WHITE)}${line('M54.500 74h5M57.700 72l2 2l-2 2', SOFT, .9)}${chip(62, 68, 34, 'Sunrise Traders', WHITE, INK)}
  ${g(108, 64, .36, bill(false))}${tick(122, 80, 3)}${g(130, 64, .36, `<g opacity=".55">${bill(false)}</g>`)}<circle cx="144" cy="80" r="3" fill="${WARN}"/>${line('M142.900 78.900l2.200 2.200M145.100 78.900l-2.200 2.200', WHITE, .8)}
  ${chip(20, 119, 20, '₹47', WHITE, INK)}${line('M43 125h6.500M47.500 123l2 2l-2 2', SOFT, .9)}${chip(53, 119, 24, '₹470 ?', WARN, WHITE)}
  ${chip(108, 119, 38, '₹6,34,500 × 5%', INK2, WHITE)}${st(150.500, 126.600, '=', 13, { fill: WHITE, w: 600 })}${chip(157, 119, 25, '₹31,725', WHITE, INK)}`,
  `${h(20, 22, 172, 44, 'Not sure?<br>It asks you first.', { c: WHITE })}
   ${[['A name it doesn’t know?', 'It stops and shows you the closest names in Tally. You pick.'],
      ['The same bill twice?', 'It won’t enter it again.'],
      ['A price that looks odd?', 'It warns you.'],
      ['Totals and GST?', 'Worked out from your own Tally, not guessed by AI.']]
    .map(([a, b], i) => { const x = 20 + (i % 2) * 88, y = 85 + Math.floor(i / 2) * 50; return t(x, y, 80, 15, a, { c: TEAL, wt: 700, lh: 1.25, ls: -.015 }) + t(x, y + 8.500, 76, 13, b, { c: WHITE, lh: 1.45 }); }).join('')}
   ${h(20, 176, 86, 32, 'Your books<br>stay home.', { c: WHITE, lh: 1.08 })}
   ${t(20, 204, 80, 13, 'Your Tally stays on your own computer. Our cloud only carries the message. It keeps no copy of your books.', { c: WHITE, lh: 1.5 })}
   ${t(20, 246, 80, 11, 'Claude sees what you send it and the answers you ask for.', { c: SOFT, lh: 1.5 })}`, { foot: 'dark' });

/* ------------------------------------------------------------- 7. Just say it */
/* The line from page 6 opens up and fills this page, then narrows again on page 8.
   Each big word finishes a sentence: "Enter" + "120+ bills in one go". The first
   line of bubbles in each list is the large one. */
const say = [
  ['Enter', ['120+ bills in one go'], ['Sales', 'Purchases', 'Cash', 'Bank', 'Excel']],
  ['Match', ['A whole year’s bank statement'], ['Any month’s statement', 'Your entries', 'TDS']],
  ['See', ['Who owes you', 'What you owe'], ['How much is pending', 'Bills made today'], ['TDS you paid', 'Where TDS was cut']],
  ['Make', ['Sales bills with GST'], ['Sales vouchers', 'LR copies', 'Ledgers in PDF'], ['Purchase orders', 'Reports in Excel']],
];
const p7 = page(7, TEAL, '', `${h(20, 22, 172, 52, 'Just say it.')}
   ${t(20, 44, 170, 15, 'Say any of these in Claude. Most take just a few seconds.', { wt: 500 })}
   <div class="say">${say.map(([verb, ...lines]) => `<div class="row"><h3>${verb}</h3><div>${lines.map((l) => `<ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}</div></div>`).join('')}</div>
   ${t(20, 262, 172, 15, 'Thought of something else? Just ask.', { wt: 700, ls: -.01 })}
   ${t(20, 270, 172, 9, 'TDS work starts from the 3 months plan.', { wt: 500 })}`, { foot: 'teal' });

/* ------------------------------------------------------------- 8. Who and how to start */
const gY = 150;
const win = (x, y, w = 5, hh = 6, f = TINT) => rr(x, y, w, hh, .8, f);
const shop = (x, w, top, c) => `${rr(x, top, w, gY - top, 1, WHITE)}${rr(x + 3, top + 14, w * .42, 11, .8, TINT)}${rr(x + w * .62, top + 13, w * .26, gY - top - 13, .8, INK)}${Array.from({ length: 6 }, (_, i) => `<path d="M${x - 1.500 + i * (w + 3) / 6} ${top + 2}h${(w + 3) / 6}v6a${(w + 3) / 12} ${(w + 3) / 12} 0 0 1-${(w + 3) / 6} 0z" fill="${i % 2 ? WHITE : c}" stroke="${c}" stroke-width=".3"/>`).join('')}`;
const p8 = page(8, MIST, `
  <circle cx="172" cy="82" r="9" fill="${PEACH}"/>
  ${shop(21, 28, 118, WARN)}
  ${rr(57, 96, 14, 54, 1, INK)}${rr(72, 108, 13, 42, 1, TEAL)}${[0, 1, 2, 3, 4].map((i) => win(59.400, 100 + i * 9, 3.800, 5) + win(65, 100 + i * 9, 3.800, 5)).join('')}${[0, 1, 2, 3].map((i) => win(74.200, 112 + i * 9, 3.400, 5, WHITE) + win(79.400, 112 + i * 9, 3.400, 5, WHITE)).join('')}
  ${rr(91, 112, 28, 38, 1, WHITE)}${rr(89, 109, 32, 4.600, 1, INK)}${rr(97, 117, 16, 10, 1.400, WARN)}${st(105, 124.300, 'CA', 14, { a: 'middle', w: 700, fill: WHITE })}${win(94, 131, 6, 8)}${win(110, 131, 6, 8)}${rr(102, 134, 6, 16, .8, INK)}
  ${rr(126, 88, 28, 62, 1, TEAL)}${[0, 1, 2].map((r) => [0, 1].map((c) => `${rr(129.500 + c * 11.500, 93 + r * 14, 9.500, 10, 1, WHITE)}<circle cx="${134.250 + c * 11.500}" cy="${97 + r * 14}" r="1.900" fill="${SKIN}"/><path d="M${130.900 + c * 11.500} ${103 + r * 14}a3.350 3 0 0 1 6.700 0z" fill="${[WARN, INK][(r + c) % 2]}"/>`).join('')).join('')}${rr(136, 137, 8, 13, .8, INK)}
  ${rr(161, 106, 28, 44, 1, WHITE)}<path d="M158.500 107L175 96l16.500 11z" fill="${INK}"/>${[0, 1].map((r) => `${line(`M164 ${122 + r * 13}h22`, SOFT, 1)}${[0, 1, 2, 3, 4, 5].map((i) => rr(165 + i * 3.400, 113.500 + r * 13 + (i % 3), 2.700, 8 - (i % 3), .4, [TEAL, INK, WARN, TINT, INK, TEAL][(i + r * 2) % 6])).join('')}`).join('')}${rr(171, 139, 8, 11, .8, INK)}
  ${line(`M201-3V${gY - 8}a8 8 0 0 1-8 8H17a8 8 0 0 0-8 8V223a8 8 0 0 0 8 8H193a8 8 0 0 1 8 8V300`, TEAL)}
  ${[0, 1, 2].map((i) => `<circle cx="${26 + i * 59}" cy="231" r="6" fill="${INK}"/>${st(26 + i * 59, 233.200, i + 1, 15, { a: 'middle', w: 700, fill: WHITE })}`).join('')}`,
  `${h(20, 22, 172, 44, 'Use Tally?<br>It’s made for you.')}
   ${[['Business owners', 'Your shop or company'], ['Many companies', 'Each kept apart'], ['CAs', 'One chat for all clients'], ['Accounting firms', 'Your whole team'], ['Bookkeepers', 'Faster, still checked']]
    .map(([a, b], i) => t(17.500 + i * 35, 156, 35, 10, a, { wt: 700, a: 'center', lh: 1.25 }) + t(19.500 + i * 35, 161.500, 31, 9.500, b, { c: GREY, a: 'center', lh: 1.35 })).join('')}
   ${h(20, 186, 172, 34, 'Ready in one working day.')}
   ${t(20, 202.500, 170, 14, 'Our team sets it up with you, in about 4 to 5 hours.', { c: GREY })}
   ${[['We make your account', 'You just tell us your name and company.'], ['We install PONT AI', 'On the computer where Tally runs.'], ['You say your first entry', 'And see it appear in Tally.']]
    .map(([a, b], i) => t(20 + i * 59, 240, 54, 12.500, a, { wt: 700, lh: 1.25, ls: -.01 }) + t(20 + i * 59, 246, 50, 11, b, { c: GREY, lh: 1.4 })).join('')}
   ${t(20, 264, 172, 11, '<b>You need</b> TallyPrime on a Windows computer, internet, and a Claude account.')}`);

/* ------------------------------------------------------------- 9. Price and contact */
const base = 148, scale = 88 / pricing.plans[0].perMonth;
const colW = 40, gap = 3.300;
const cols = pricing.plans.map((p, i) => ({ ...p, x: 20 + i * (colW + gap), hh: p.perMonth * scale }));
const colC = [[WHITE, INK, GREY], [TINT, INK, GREY], [TEAL, INK, INK], [INK, WHITE, SOFT]];
const p9 = page(9, MIST, `
  ${cols.map((p, i) => `<path d="M${p.x} ${base}v${-p.hh + 5}a5 5 0 0 1 5-5h${colW - 10}a5 5 0 0 1 5 5V${base}z" fill="${colC[i][0]}"/>`).join('')}
  <rect x="0" y="180" width="210" height="117" fill="${INK}"/>
  ${line('M201-3V212a8 8 0 0 1-8 8H190', TEAL)}
  ${rr(142, 196, 48, 48, 5, WHITE)}<svg x="147" y="201" width="38" height="38" viewBox="0 0 29 29">${inner(qr)}</svg>
  ${logoAt(20, 262, 8.500, 'dark')}`,
  `${h(20, 20, 172, 44, 'Simple pricing.')}
   ${t(20, 39, 92, 14, 'Stay longer, pay less each month.', { c: GREY })}
   ${cols.map((p, i) => { const y = base - p.hh; const [, c, m] = colC[i]; return `
     ${p.saving ? t(p.x, y - [0, 11.300, 12.500, 16][i], colW, [0, 10, 11, 14][i], `Save <b>${p.saving.match(/₹[\d,]+/)[0]}</b><br>a year`, { a: 'center', lh: 1.25, wt: 500 }) : ''}
     ${t(p.x + 4.500, y + 5, 33, 13, p.name, { c, wt: 600, lh: 1.2 })}
     ${t(p.x + 4.500, y + 12, 36, 23, p.price, { c, wt: 700, lh: 1.1, ls: -.035 })}
     ${t(p.x + 4.500, y + 21.800, 35, 9, 'per month + GST', { c: m, wt: 500, lh: 1.3 })}
     ${t(p.x + 4.500, base - 21, 34, 9, `${p.months === 1 ? 'You pay' : `For ${p.name}`}${p.best ? ',<br>paid upfront' : ''}`, { c: m, wt: 500, lh: 1.3 }).replace(`top:${base - 21}mm`, `top:${base - (p.best ? 20.300 : 16.200)}mm`)}
     ${t(p.x + 4.500, base - 11.500, 34, 14, p.totalText, { c, wt: 700, lh: 1.2, ls: -.02 })}`; }).join('')}
   ${t(20, 152.500, 170, 9.500, `GST is extra on all prices. A one-time setup cost applies to every plan. Full customisation is only on the 6 months and 1 year plans, and is charged on actuals. Your Claude account is separate and not part of these prices. Yearly savings are compared with 12 months on the 1 month plan.`, { c: GREY, lh: 1.5 })}
   ${h(20, 192, 120, 35, 'Come, see it work.', { c: WHITE, lh: 1.04 })}
   ${contact.phones.map((p, i) => t(20, 212 + i * 10.500, 110, 22, `<a href="${p.href}">${p.label}</a>`, { c: WHITE, wt: 600, lh: 1.2, ls: -.01 })).join('')}
   ${t(20, 236, 110, 15, `<a href="${contact.demoMailto}">${contact.email}</a>`, { c: TEAL, wt: 600, lh: 1.3 })}
   ${t(20, 244, 110, 15, `<a href="https://pontai.gaa-tha.com/">pontai.gaa-tha.com</a>`, { c: TEAL, wt: 600, lh: 1.3 })}
   ${t(142, 246.500, 48, 10, 'Scan to book a demo', { c: WHITE, wt: 500, a: 'center' })}
   ${t(78, 261.500, 112, 9, footer.about, { c: SOFT, lh: 1.45 })}
   ${t(20, 277, 170, 7.500, footer.smallPrint, { c: SOFT, lh: 1.45 })}`, { foot: '' });

/* ------------------------------------------------------------- document */
const faces = [400, 500, 600, 700].map((w) => `@font-face{font-family:Poppins;font-weight:${w};src:url(data:font/woff2;base64,${read(`assets/fonts/poppins-${w}.woff2`, 'base64')}) format('woff2')}`).join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>PONT AI brochure</title><style>${faces}
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Poppins,sans-serif;color:${INK};width:210mm}
.pg{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page;break-inside:avoid}.pg:last-child{break-after:auto}
.art{position:absolute;inset:0;width:210mm;height:297mm;font-family:Poppins,sans-serif}
.pg>p,.pg>h1,.pg>h2,.num{position:absolute}b{font-weight:700}a{color:inherit;text-decoration:none}
.num{font-size:34pt;font-weight:700;line-height:1;color:${DEEP};letter-spacing:-.04em;width:13mm}
.say{position:absolute;left:20mm;top:65mm;width:170mm;height:184mm;display:flex;flex-direction:column;justify-content:space-between}
.row{display:flex;align-items:flex-start}.row h3{width:45mm;flex:none;font-size:38pt;font-weight:700;letter-spacing:-.035em;line-height:1;padding-top:.6mm}
.row ul{list-style:none;padding:0;display:flex;gap:2.6mm}.row ul+ul{margin-top:2.6mm}
.row li{background:${WHITE};font-size:13pt;font-weight:500;line-height:1.2;padding:2.6mm 4mm;border-radius:5mm 5mm 5mm 1mm;white-space:nowrap}
.row ul:first-child li{background:${INK};color:${WHITE};font-size:17pt;font-weight:600;letter-spacing:-.015em;padding:3.4mm 5.4mm}
</style></head><body>${[p1, p2, p3, p4, p5, p6, p7, p8, p9].join('\n')}</body></html>`;

const bad = html.replace(/base64,[^)]+/g, '').match(/[–—]/);
if (bad) throw new Error('House rule: no em or en dashes in the brochure.');

const { chromium } = require('playwright');
const out = join(root, 'brochure');
mkdirSync(out, { recursive: true });
if (process.env.BROCHURE_HTML) writeFileSync(process.env.BROCHURE_HTML, html);
const browser = await chromium.launch();
const tab = await browser.newPage();
await tab.setContent(html, { waitUntil: 'load' });
await tab.evaluate(() => document.fonts.ready);
await tab.pdf({ path: join(out, 'pont-ai-brochure.pdf'), preferCSSPageSize: true, printBackground: true, tagged: true });
await browser.close();
console.log('Wrote pontai/brochure/pont-ai-brochure.pdf');
