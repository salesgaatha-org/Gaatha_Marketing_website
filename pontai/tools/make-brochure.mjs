/**
 * PONT AI brochure: 9 A4 pages. Each page asks one question a ten year old
 * would ask, and answers it in one big line.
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
const logo = { light: inner(read('brand/pont-ai-logo.svg')), dark: inner(read('brand/pont-ai-logo-dark.svg')) };
if (!logo.light.includes('#08313A')) [logo.light, logo.dark] = [logo.dark, logo.light];
const qr = read('tools/brochure/qr.svg');

/** Logo artwork, h = height in mm. `on` is the background it sits on. */
const logoAt = (x, y, h, on = 'light') => `<svg x="${x}" y="${y}" width="${h * 556.2 / 116}" height="${h}" viewBox="0 0 556.2 116">${logo[on]}</svg>`;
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

/** One page. `ask` is the small question on top; `say` the big answer, where <mark> is the highlight. */
const PAGES = 9;
const page = (n, bg, ask, say, art, text, { on = 'light', size = 50 } = {}) => `<section class="pg ${on}" style="background:${bg}">
<svg class="art" viewBox="0 0 210 297" aria-hidden="true">${art}${n === 1 || n === PAGES ? '' : on === 'teal' ? logoAt(20, 279.500, 6, 'light').replaceAll(TEAL, WHITE) : logoAt(20, 279.500, 6, on)}</svg>
${ask ? t(20, 19, 170, 16, ask, { wt: 600, c: { light: DEEP, dark: TEAL, teal: INK }[on], lh: 1.3 }) : ''}${say ? h(20, 29, 176, size, say, { c: on === 'dark' ? WHITE : INK, lh: 1.14 }) : ''}${text}
${n === 1 || n === PAGES ? '' : t(150, 279.800, 40, 11, `${n} of ${PAGES}`, { a: 'right', wt: 500, c: { dark: SOFT, light: GREY, teal: INK }[on] })}</section>`;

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

const lock = (fill = TEAL) => `${line('M-3.400 0v-3.600a3.400 3.400 0 0 1 6.800 0V0', fill, 1.700)}${rr(-5.400, -.6, 10.800, 8.600, 1.800, fill)}<circle cx="0" cy="3" r="1.200" fill="${INK}"/>${line('M0 3.200v2', INK, .9)}`;

/* ------------------------------------------------------------- 1. Cover */
const p1 = page(1, INK, '', '', `
  ${logoAt(20, 20, 12, 'dark')}
  ${rr(140, 19, 50, 14, 7, WARN)}${st(165, 27.800, 'First month free', 13, { fill: WHITE, w: 600, a: 'middle' })}
  ${bubble(88, 207, 102, 23, WHITE, 'dr')}${st(139, 221.300, 'Enter these 120 bills', 23, { w: 600, a: 'middle' })}
  ${bubble(20, 243, 68, 23, TEAL, 'dl')}${st(30, 257.300, 'Done.', 23, { w: 700 })}${tick(74, 254.500, 6, INK)}`,
  `${h(20, 50, 185, 76, 'Hours of<br>Tally work.<br>Done in<br><mark>minutes.</mark>', { c: WHITE, lh: 1.06, tag: 'h1' })}
   ${t(20, 173, 170, 22, 'You say it. PONT AI types it in Tally for you.', { c: WHITE, wt: 500, lh: 1.35 })}`, { on: 'dark' });

/* ------------------------------------------------------------- 2. What is it */
const p2 = page(2, MIST, 'What is PONT AI?', 'A helper that<br><mark>types in Tally</mark><br>for you.', `
  ${g(42, 188, 1.500, person())}
  ${bubble(66, 98, 96, 19, WHITE, 'dl')}${st(73, 109.800, 'Mehta Traders paid ₹5,000', 17, { w: 600 })}
  ${g(112, 188 - 64, 1.350, computer())}${line('M20 189.200H190', INK, 1.200)}`,
  [['Tally', 'is where a business writes down its money.'], ['Before,', 'someone had to type every bill by hand.'], ['Now,', 'you just tell PONT AI. It does the typing.']]
    .map(([a, b], i) => t(20, 203 + i * 21, 36, 20, a, { wt: 700, lh: 1.35, c: i === 2 ? DEEP : INK }) + t(54, 203.500 + i * 21, 138, 18, b, { lh: 1.45, wt: i === 2 ? 600 : 400 })).join(''));

/* ------------------------------------------------------------- 3. How it helps */
const p3 = page(3, WHITE, 'How does it help me?', 'It gives you<br><mark>your time back.</mark>', `
  ${rr(20, 124, 170, 42, 5, WARN)}${rr(20, 190, 15, 42, 5, TEAL)}`,
  `${t(20, 88, 170, 24, 'You have 120 bills to enter.', { wt: 600, lh: 1.3 })}
   ${t(20, 112, 170, 17, 'If you type them by hand', { c: GREY, wt: 500, lh: 1.3 })}${h(29, 132.500, 150, 66, '3 hours', { c: WHITE })}
   ${t(20, 178, 170, 17, 'If you tell PONT AI', { c: GREY, wt: 500, lh: 1.3 })}${h(41, 198.500, 150, 66, 'Minutes')}
   ${t(20, 245, 170, 20, 'So you can go home on time.', { wt: 700, lh: 1.3 })}
   ${t(20, 257, 170, 11, 'By hand, one purchase bill takes about 90 seconds. 120 bills take 3 hours.', { c: GREY })}`);

/* ------------------------------------------------------------- 4. How to use it */
const rows = [86, 144, 202];
const p4 = page(4, MIST, 'How do I use it?', 'Just like sending<br><mark>a message.</mark>', `
  ${rows.map((y) => rr(20, y, 170, 53, 6, WHITE)).join('')}
  ${bubble(97, 101, 85, 20, INK, 'dr')}${st(139.500, 113.400, 'Mehta Traders paid ₹5,000', 15, { fill: WHITE, w: 500, a: 'middle' })}
  ${g(121, 149, .840, bill(), -5)}
  ${bubble(97, 217, 85, 20, INK, 'dr')}${st(139.500, 229.400, 'Who has to pay me?', 15, { fill: WHITE, w: 500, a: 'middle' })}`,
  `${[['Type it.', 'Say what happened.'], ['Snap it.', 'Send a photo of the bill.'], ['Ask it.', 'Ask about your money.']]
    .map(([a, b], i) => h(29, rows[i] + 12, 70, 34, a) + t(29, rows[i] + 28, 64, 15, b, { c: GREY, lh: 1.35 })).join('')}
   ${t(20, 261, 172, 14, 'You do this in <b>Claude</b>, a chat app for your phone and computer.', { lh: 1.4 })}`);

/* ------------------------------------------------------------- 5. What happens */
const R = [84, 131, 178, 225];
const p5 = page(5, TINT, 'What happens next?', 'You do step 1.<br><mark>It does the rest.</mark>', `
  ${R.map((y, i) => rr(20, y, 170, 43, 6, i ? WHITE : INK)).join('')}
  ${g(146, 92, .560, bill(false), -6)}${rr(165, 90, 16, 30, 2.800, TEAL)}${rr(166.600, 93, 12.800, 22, .8, WHITE)}${g(168.600, 95.500, .220, bill(false))}<circle cx="173" cy="117.500" r="1.100" fill="${WHITE}"/>
  ${g(150, 137, .600, bill(false))}<circle cx="171" cy="151" r="8.500" fill="${WHITE}" stroke="${INK}" stroke-width="2"/>${line('M177.300 157.500l5 5', INK, 3)}${st(171, 154.400, '₹', 20, { a: 'middle', w: 700, fill: TEAL })}
  ${g(150, 184, .600, bill(false))}${tick(174, 199.500, 9)}
  ${g(143, 231, .680, computer())}`,
  [['You send a bill.', 'A photo is enough.'], ['It reads the bill.', 'Names, items, prices and GST.'], ['It checks the bill.', 'Does it match your Tally?'], ['It writes it in Tally.', 'Then it looks again, to be sure.']]
    .map(([a, b], i) => h(29, R[i] + 12, 20, 46, i + 1, { c: i ? DEEP : TEAL }) + t(50, R[i] + 10, 96, 22, a, { c: i ? INK : WHITE, wt: 700, lh: 1.25, ls: -.02 }) + t(50, R[i] + 22.500, 92, 15, b, { c: i ? GREY : SOFT, lh: 1.35 })).join(''));

/* ------------------------------------------------------------- 6. If something is wrong */
const p6 = page(6, INK, 'What if something is wrong?', 'It stops and<br><mark>asks you.</mark>', `
  ${[126, 164].map((y) => line(`M20 ${y}H190`, '#2A5A64', .5)).join('')}
  ${rr(20, 211, 170, 56, 6, INK2)}${g(41, 236, 2, lock())}`,
  `${[['A name it doesn’t know?', 'It asks which one you mean.'], ['The same bill again?', 'It won’t enter it twice.'], ['A strange price?', 'It warns you.']]
    .map(([a, b], i) => t(20, 92 + i * 38, 170, 24, a, { c: WHITE, wt: 700, lh: 1.25, ls: -.02 }) + t(20, 104 + i * 38, 170, 20, b, { c: TEAL, wt: 500, lh: 1.35 })).join('')}
   ${t(63, 218, 120, 20, 'Your Tally stays on your computer.', { c: WHITE, wt: 700, lh: 1.25, ls: -.015 })}
   ${t(63, 237, 120, 13, 'Our cloud only carries the message. It keeps no copy of your books. Claude sees what you send it and the answers you ask for.', { c: SOFT, lh: 1.45 })}`, { on: 'dark' });

/* ------------------------------------------------------------- 7. What it can do */
/* Each big word finishes a sentence: "Enter" + "120+ bills in one go". The first
   line of bubbles in each list is the large one. */
const say = [
  ['Enter', ['120+ bills in one go'], ['Sales', 'Purchases', 'Cash', 'Bank', 'Excel']],
  ['Match', ['A whole year’s bank statement'], ['Any month’s statement', 'Your entries', 'TDS']],
  ['See', ['Who owes you', 'What you owe'], ['How much is pending', 'Bills made today'], ['TDS you paid', 'Where TDS was cut']],
  ['Make', ['Sales bills with GST'], ['Sales vouchers', 'LR copies', 'Ledgers in PDF'], ['Purchase orders', 'Reports in Excel']],
];
const p7 = page(7, TEAL, 'What can it do?', 'Just say it.', '',
  `${t(20, 50, 170, 16, 'Say any of these in Claude. Most take just a few seconds.', { wt: 500 })}
   <div class="say">${say.map(([verb, ...lines]) => `<div class="row"><h3>${verb}</h3><div>${lines.map((l) => `<ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}</div></div>`).join('')}</div>
   ${t(20, 257, 172, 17, 'Thought of something else? Just ask.', { wt: 700, ls: -.01 })}
   ${t(20, 266.500, 172, 10, 'TDS work starts from the 3 months plan.', { wt: 500 })}`, { on: 'teal' });

/* ------------------------------------------------------------- 8. How to start */
const p8 = page(8, MIST, 'How do I start?', 'Ready in<br><mark>one working day.</mark>', `
  ${[0, 1, 2].map((i) => `<circle cx="28" cy="${98 + i * 25}" r="8" fill="${INK}"/>${st(28, 101.100 + i * 25, i + 1, 22, { a: 'middle', w: 700, fill: WHITE })}`).join('')}
  ${rr(20, 184, 170, 62, 6, WHITE)}
  ${[0, 1, 2, 3, 4].map((i) => tick(32.500 + (i % 2) * 78, 210.500 + Math.floor(i / 2) * 11.500, 3)).join('')}`,
  `${['We make your account.', 'We set up your Tally computer.', 'You say your first entry.'].map((a, i) => t(43, 92.500 + i * 25, 148, 24, a, { wt: 600, lh: 1.25, ls: -.02 })).join('')}
   ${t(20, 165, 170, 15, 'Our team does it with you, in about 4 to 5 hours.', { c: GREY, lh: 1.4 })}
   ${t(29, 191, 150, 20, 'Made for everyone who uses Tally', { wt: 700, lh: 1.25, ls: -.015 })}
   ${['Shops and businesses', 'Group companies', 'CAs', 'Accounting firms', 'Bookkeepers'].map((a, i) => t(38.500 + (i % 2) * 78, 206.800 + Math.floor(i / 2) * 11.500, 72, 15, a, { wt: 500, lh: 1.35 })).join('')}
   ${t(20, 254, 172, 14, '<b>You need</b> TallyPrime on Windows, internet and a Claude account.', { lh: 1.45 })}`);

/* ------------------------------------------------------------- 9. Price and contact */
const cw = 54, cx = (i) => 20 + i * 58, cy = 70;
const p9 = page(9, MIST, 'What does it cost?', 'First month <mark>free.</mark>', `
  ${pricing.plans.map((p, i) => rr(cx(i), cy, cw, 66, 6, p.best ? INK : WHITE) + (p.saving ? rr(cx(i) + 5, cy + 52, cw - 10, 9, 4.500, p.best ? TEAL : TINT) : '')).join('')}
  <rect x="0" y="186" width="210" height="111" fill="${INK}"/>
  ${rr(142, 199, 48, 48, 5, WHITE)}<svg x="147" y="204" width="38" height="38" viewBox="0 0 29 29">${inner(qr)}</svg>
  ${logoAt(20, 263, 8.500, 'dark')}`,
  `${t(20, 52, 172, 17, 'Then choose a plan. Stay longer, pay less.', { wt: 500, lh: 1.35 })}
   ${pricing.plans.map((p, i) => { const c = p.best ? WHITE : INK, m = p.best ? SOFT : GREY, x = cx(i) + 6; return `
     ${t(x, cy + 6, 44, 16, p.name, { c, wt: 600, lh: 1.25 })}
     ${t(x, cy + 14, 48, 30, p.price, { c, wt: 700, lh: 1.1, ls: -.035 })}
     ${t(x, cy + 26.500, 44, 11, 'per month + GST', { c: m, wt: 500, lh: 1.3 })}
     ${t(x, cy + 37, 46, 11, p.best ? 'Total, paid upfront' : `Total for ${p.name}`, { c: m, wt: 500, lh: 1.3 })}
     ${t(x, cy + 41.800, 44, 15, p.totalText, { c, wt: 700, lh: 1.3, ls: -.015 })}
     ${p.saving ? t(cx(i) + 5, cy + 54, cw - 10, 10.500, p.saving.replace('You save', 'Save'), { wt: 700, a: 'center', lh: 1.35 }) : ''}`; }).join('')}
   ${t(20, 144, 172, 19, `One-time setup cost: <mark>${pricing.setupCost}</mark>`, { wt: 700, lh: 1.35, ls: -.015 })}
   ${t(20, 155, 172, 14, 'If you need any customisation, it is charged on actuals.', { lh: 1.4 })}
   ${t(20, 167, 170, 10, 'GST is extra on all prices. Your Claude account is separate. Savings are for 12 months, compared with the 3 months plan.', { c: GREY, lh: 1.5 })}
   ${h(20, 196, 120, 35, 'Come, see it work.', { c: WHITE })}
   ${contact.phones.map((p, i) => t(20, 214 + i * 10.500, 110, 22, `<a href="${p.href}">${p.label}</a>`, { c: WHITE, wt: 600, lh: 1.2, ls: -.01 })).join('')}
   ${t(20, 238, 110, 15, `<a href="${contact.demoMailto}">${contact.email}</a>`, { c: TEAL, wt: 600, lh: 1.3 })}
   ${t(20, 246, 110, 15, `<a href="https://pontai.gaa-tha.com/">pontai.gaa-tha.com</a>`, { c: TEAL, wt: 600, lh: 1.3 })}
   ${t(142, 249.500, 48, 11, 'Scan to book a demo', { c: WHITE, wt: 500, a: 'center' })}
   ${t(78, 262.500, 112, 9, footer.about, { c: SOFT, lh: 1.45 })}
   ${t(20, 278, 170, 7.500, footer.smallPrint, { c: SOFT, lh: 1.45 })}`, { size: 54 });

/* ------------------------------------------------------------- document */
const faces = [400, 500, 600, 700].map((w) => `@font-face{font-family:Poppins;font-weight:${w};src:url(data:font/woff2;base64,${read(`assets/fonts/poppins-${w}.woff2`, 'base64')}) format('woff2')}`).join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>PONT AI brochure</title><style>${faces}
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Poppins,sans-serif;color:${INK};width:210mm}
.pg{position:relative;width:210mm;height:297mm;overflow:hidden;break-after:page;break-inside:avoid}.pg:last-child{break-after:auto}
.art{position:absolute;inset:0;width:210mm;height:297mm;font-family:Poppins,sans-serif}
.pg>p,.pg>h1,.pg>h2{position:absolute}b{font-weight:700}a{color:inherit;text-decoration:none}
mark{position:relative;z-index:0;background:none;color:inherit;padding:0 .12em;margin:0 -.04em}mark::before{content:'';position:absolute;z-index:-1;inset:15% 0 9%;background:#8FDDD4;border-radius:.06em}.dark mark{color:${INK}}.dark mark::before{background:${TEAL}}
.say{position:absolute;left:20mm;top:69mm;width:170mm;height:178mm;display:flex;flex-direction:column;justify-content:space-between}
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
