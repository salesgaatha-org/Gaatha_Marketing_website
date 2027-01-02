/**
 * PONT AI brochure: 14 A4 pages. One idea a page, in words a ten year old knows.
 *
 *   node pontai/tools/make-brochure.mjs      (needs Playwright)
 *
 * Writes pontai/brochure/pont-ai-brochure.pdf. Prices, contact details and the
 * company lines come from src/site.mjs, so change them there and rebuild.
 * tools/brochure/ holds the font (Inter, OFL), the icons (Lucide, ISC) and the QR code.
 */
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pricing, contact, footer } from '../src/site.mjs';

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p, enc = 'utf8') => readFileSync(join(root, p), enc);

const ICONS = JSON.parse(read('tools/brochure/icons.json'));
const ic = (n) => { if (!ICONS[n]) throw new Error(`No icon: ${n}`); return `<svg class="i" viewBox="0 0 24 24">${ICONS[n]}</svg>`; };
const tile = (n, c = 'teal') => `<span class="tile ${c}">${ic(n)}</span>`;
const logo = (on) => read(`brand/pont-ai-logo${on === 'dark' ? '-dark' : ''}.svg`).replace('<svg ', '<svg class="logo" ');
const tick = `<span class="tick">${ic('check')}</span>`;
const you = (t) => `<p class="say">${t}</p>`;
const list = (a) => a.map((x) => `<li>${x}</li>`).join('');
/* The brochure writes the name as "Pont AI" in running text. */
const name = (t) => t.replaceAll('PONT AI', 'Pont AI');

const page = (cls, html) => `<section class="pg ${cls}">${html}</section>`;

/* ------------------------------------------------------------- pages */
const pages = [
  page('w mid cover', `${logo('light')}
    <h1>Just talk<br>to your<br><em>Tally.</em></h1><p class="lead">It does the work.</p>
    <div class="chat">${you('Sold 200 packets to Ravi Stores')}<p class="ans">${tick}Done. The bill is in Tally.</p></div>
    <p class="pill">Your first month is free</p>`),

  page('ink calc', `<h2>First came<br>the calculator.</h2>
    <ul class="ages"><li>${ic('calculator')}Calculator</li><li>${ic('monitor')}Computer</li><li>${ic('smartphone')}Smartphone</li><li class="ai">${ic('sparkles')}AI</li></ul>
    <p class="lead">Each time, someone said <em>“later.”</em><br>Each time, someone else went ahead.</p>`),

  page('g mid what', `<h2>What is<br>Pont AI?</h2><p class="lead">In French, “pont” means <b>bridge.</b></p>
    <svg class="bridge" viewBox="0 0 150 32"><path d="M3 29Q75-26 147 29" fill="none" stroke="#12B5A6" stroke-width="2.600"/><path d="M27 29V13.500M51 29V4.800M75 29V1.800M99 29V4.800M123 29V13.500" stroke="#12B5A6" stroke-width="1.200"/><path d="M3 29.500H147" stroke="#08313A" stroke-width="2.600" stroke-linecap="round"/></svg>
    <div class="ends"><div>${tile('users-round', 'orange')}<b>You</b><span>speak</span></div><div>${read('brand/pont-ai-icon.svg').replace('<svg ', '<svg class="app" ')}</div><div>${tile('book-open', 'slate')}<b>Tally</b><span>remembers</span></div></div>
    <p class="big">You say it in simple words.<br>Pont AI does it in Tally.</p><p class="lead">English, Hindi or Gujarati.</p>
    <p class="small">You chat in Claude, an AI app for your phone and computer.</p>`),

  /* By hand, the 120 bills figure is the website's 90 seconds a purchase bill. The rest are examples. */
  page('w time', `<h2>It gives you<br><em>your time back.</em></h2>
    <div class="race"><div class="r head"><span></span><span>By hand</span><span>With Pont AI</span></div>
    ${[['receipt-indian-rupee', 'orange', 'Enter 120 bills', '3 hours', 'Minutes'],
       ['landmark', 'purple', 'Match a year’s bank statement', 'Hours', 'Minutes'],
       ['percent', 'pink', 'Match your TDS', 'Hours', 'Minutes'],
       ['wallet', 'green', 'See who has to pay you', 'Minutes', 'Seconds'],
       ['file-text', 'blue', 'Make a customer’s full account', 'Minutes', 'Seconds'],
       ['chart-line', 'inkt', 'See today’s sales', 'Minutes', 'Seconds']]
      .map(([i, c, a, x, y]) => `<div class="r"><span class="job">${tile(i, c)}<b>${a}</b></span><span class="old">${x}</span><span class="new">${y}</span></div>`).join('')}</div>
    <p class="big left">So you can go home on time.</p>
    <p class="small left">120 bills at 90 seconds each is 3 hours. The other times are examples. Yours depend on your work.</p>`),

  page('g', `<p class="kick">Say it</p><h2>One line.<br>One bill.</h2>
    ${you('Make a bill for Ravi Stores.<br>200 packets of biscuits.')}
    <div class="card bill"><p class="top"><span>Sales bill</span><span class="ok">${ic('check')}In Tally</span></p><h3>Ravi Stores</h3>
      <dl><div><dt>Biscuits, 200 × ₹32</dt><dd>₹6,400</dd></div><div><dt>GST 5%</dt><dd>₹320</dd></div><div class="tot"><dt>Total</dt><dd>₹6,720</dd></div></dl></div>
    <p class="lead left">It found the price. It added the GST.<br><b>You only said the name and the number.</b></p>`),

  page('w mid show', `<p class="kick">Show it</p><h2>Click a photo.<br>Typing finished.</h2>
    <div class="three">${[['clipboard-list', 'blue', 'Customer’s<br>order'], ['receipt-indian-rupee', 'orange', 'Supplier’s<br>bill'], ['landmark', 'purple', 'Bank<br>statement']].map(([i, c, a]) => `<div class="card">${tile(i, c)}<b>${a}</b></div>`).join('')}</div>
    <span class="down">${ic('arrow-down')}</span><p class="done">${tick}Entered in Tally</p>
    <p class="lead">Photo, PDF or Excel. It reads them all.</p>`),

  page('g', `<p class="kick">Ask it</p><h2>Ask like<br>you ask a friend.</h2>
    ${you('Who has to pay me?')}
    <div class="card bill"><dl><div><dt>Ravi Stores</dt><dd>₹48,200</dd></div><div><dt>Asha Traders</dt><dd>₹31,500</dd></div><div><dt>City Mart</dt><dd>₹12,300</dd></div><div class="tot"><dt>Total</dt><dd>₹92,000</dd></div></dl></div>
    <ul class="asks">${list(['How much profit?', 'How much GST?', 'What sells the most?', 'What stock is left?', 'How many bills today?', 'Where was TDS cut?'])}</ul>`),

  page('w jobs', `<h2>One helper.<br><em>All these jobs.</em></h2>
    <div class="six">${[
      ['store', 'green', 'Sell', ['Sales bills with GST', 'Sales orders', 'Sales vouchers', 'Delivery notes', 'Goods returned to you', 'New customers']],
      ['shopping-cart', 'orange', 'Buy', ['Supplier bills', 'Purchase orders', 'Orders still pending', 'Goods that came', 'Goods you send back', 'New suppliers']],
      ['wallet', 'purple', 'Money', ['Money in', 'Money out', 'Cash and bank entries', 'Who has to pay you', 'How late they are', 'Who you have to pay']],
      ['git-compare', 'blue', 'Match', ['Any month’s bank statement', 'The whole year’s statement', 'Your entries', 'Supplier bill with its order', 'TDS you paid', 'Where TDS was cut']],
      ['chart-line', 'pink', 'Know', ['Bills made today', 'Your profit', 'Your GST', 'Stock left', 'What sells the most', 'Any old bill, found fast']],
      ['printer', 'inkt', 'Make', ['LR copies', 'One customer’s full account', 'Many accounts in one PDF', 'Sales and purchase lists', 'GST summary', 'Reports in Excel']],
    ].map(([i, c, a, l]) => `<div class="card">${`<h3>${tile(i, c)}${a}</h3>`}<ul>${list(l)}</ul></div>`).join('')}</div>
    <p class="big left">Even 120+ bills in one go.</p><p class="small left">TDS work starts from the 3 months plan.</p>`),

  page('ink care', `<h2>Fast.<br>And <em>careful.</em></h2>
    <ul class="rows">${[['tag', 'Right price', 'Taken from your price list'], ['percent', 'Right GST', 'Worked out for you'], ['copy-x', 'No double bills', 'Same order won’t go in twice'], ['badge-check', 'Checks again', 'Reads every bill after saving'], ['trash-2', 'Never deletes', 'It can’t remove a bill'], ['message-circle', 'Asks you first', 'When something is not clear']]
      .map(([i, a, b]) => `<li>${tile(i, 'dim')}<div><b>${a}</b><span>${b}</span></div></li>`).join('')}</ul>`),

  page('g safe', `<div class="shield">${ic('shield-check')}</div><h2>Your data is<br><em>safe with you.</em></h2>
    <div class="two">${[['hard-drive', 'Stays on your computer', 'Our cloud keeps no copy of your Tally.'],
      ['lock', 'Locked on the way', 'Every message travels encrypted.'],
      ['door-closed-locked', 'No open doors', 'Nothing on your network is opened to the internet.'],
      ['user-check', 'Only your people', 'The boss sees everything. The team sees only what it needs.'],
      ['building-2', 'Companies kept apart', 'One company’s books stay away from another’s.'],
      ['history', 'Everything is noted', 'Who asked, when, and what was entered.'],
      ['map-pin', 'Runs in India', 'Our cloud is on Amazon (AWS) in Mumbai.'],
      ['scan-search', 'Security tested', 'Checked by an independent security tester.']]
      .map(([i, a, b]) => `<div class="card">${tile(i, 'deep')}<div><b>${a}</b><span>${b}</span></div></div>`).join('')}</div>
    <p class="small">Claude sees only what you send it and the answers you ask for.</p>`),

  page('w made', `<p class="kick">Made for you</p><h2>Your business.<br>Your Pont AI.</h2><p class="lead left">Every business is different. We can build it your way.</p>
    <div class="two tall">${[['list-checks', 'blue', 'Your order style', 'Rates, codes and batch numbers fill themselves.'], ['printer', 'orange', 'Your own paper', 'Order sheets come out as a PDF, in your format.'], ['scale', 'green', 'Your goods in', 'Weight and batch noted. With or without an order.'], ['warehouse', 'purple', 'Your stock moves', 'Material used, samples given, goods shifted.'], ['shield-check', 'pink', 'Your rules', '“Warn me.” “Ask me first.” “Stop this.”'], ['chart-line', 'inkt', 'Your reports', 'The numbers you want, by a name you choose.']]
      .map(([i, c, a, b]) => `<div class="card">${tile(i, c)}<b>${a}</b><span>${b}</span></div>`).join('')}</div>`),

  page('g mid shops', `<h2>Two shops.<br>Same street.</h2>
    <div class="vs"><div>${ic('moon')}<h3>Shop A</h3><p>Types every bill.</p><p>Waits for reports.</p><p>Finds mistakes later.</p><p>Shuts late.</p></div><div class="b">${ic('sun')}<h3>Shop B</h3><p>Says it. Done.</p><p>Asks. Knows.</p><p>Checks as it goes.</p><p>Goes home.</p></div></div>
    <h2>Which one<br><em>will win?</em></h2>`),

  page('w start', `<p class="kick">How to start</p><h2>Ready in<br><em>one working day.</em></h2>
    <ol class="steps">${[['user-plus', 'We make your account', 'You tell us your name and company.'], ['download', 'We set up your Tally computer', 'Our team does it with you.'], ['message-circle', 'You say your first entry', 'And see it come up in Tally.']]
      .map(([i, a, b], n) => `<li><span class="n">${n + 1}</span><div><b>${a}</b><span>${b}</span></div>${tile(i, 'soft')}</li>`).join('')}</ol>
    <p class="lead left">It takes about 4 to 5 hours.</p>
    <h3 class="need">You only need</h3>
    <div class="three">${[['monitor', 'blue', 'TallyPrime<br>on Windows'], ['wifi', 'green', 'Internet'], ['sparkles', 'orange', 'A Claude<br>account']].map(([i, c, a]) => `<div class="card">${tile(i, c)}<b>${a}</b></div>`).join('')}</div>`),

  page('g price', `<p class="kick">What it costs</p><h2>First month <em>free.</em></h2><p class="lead left">Then choose a plan. Stay longer, pay less.</p>
    <div class="plans">${pricing.plans.map((p) => `<div class="card${p.best ? ' best' : ''}"><h3>${p.name}</h3><p class="amt">${p.price}</p><p class="per">${pricing.per}</p><p class="per tt">${p.best ? 'Total, paid upfront' : `Total for ${p.name}`}</p><p class="sum">${p.totalText}</p>${p.saving ? `<p class="save">${p.saving.replace('You save', 'Save')}</p>` : ''}</div>`).join('')}</div>
    <div class="extra"><div>${tile('calendar-check', 'deep')}<p><b>One-time setup: ${pricing.setupCost}</b><span>Paid once. Same for every plan.</span></p></div><div>${tile('settings', 'deep')}<p><b>Customisation</b><span>Charged on actuals.</span></p></div></div>
    <p class="small left">GST is extra on all prices. Your Claude account is separate. Savings are for 12 months, compared with the 3 months plan.</p>
    <div class="talk"><div><h2>The AI game has started.<br><em>Play now.</em></h2>
      <p class="ph">${contact.phones.map((p) => `<a href="${p.href}">${p.label}</a>`).join('<br>')}</p>
      <p class="web"><a href="${contact.demoMailto}">${contact.email}</a><br><a href="https://pontai.gaa-tha.com/">pontai.gaa-tha.com</a></p></div>
      <div class="qr"><span>${read('tools/brochure/qr.svg')}</span>See it live.<br>Scan for a demo.</div>
      <div class="end">${logo('dark')}<p>${name(footer.about)}<br>Names and numbers in this guide are examples. ${name(footer.smallPrint)}</p></div></div>`),
];

/* Every page after the cover: logo on the top left, "2 of 14" on the top right. */
const numbered = pages.map((p, i) => i === 0 ? p : p.replace('">', `"><div class="bar">${logo(p.startsWith('<section class="pg ink') ? 'dark' : 'light')}<span>${i + 1} of ${pages.length}</span></div>`));

/* ------------------------------------------------------------- styles */
const font = (w, f, r) => `@font-face{font-family:Inter;font-weight:${w};src:url(data:font/woff2;base64,${read(`tools/brochure/fonts/${f}-${w}.woff2`, 'base64')}) format('woff2');unicode-range:${r}}`;
const css = `${[400, 500, 600, 700].map((w) => font(w, 'inter', 'U+0-20B8,U+20BA-FFFF') + font(w, 'inter-rupee', 'U+20B9')).join('')}
@page{size:210mm 297mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}ul,ol{list-style:none}a{color:inherit;text-decoration:none}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:Inter,sans-serif;color:#1D1D1F;width:210mm;line-height:1.35;--grey:#66666C;--teal:#0B8F83}
.pg{width:210mm;height:297mm;padding:27mm 18mm 15mm;overflow:hidden;break-after:page;display:flex;flex-direction:column;position:relative}.pg:last-child{break-after:auto}
.w{background:#fff}.g{background:#F4F4F7}.ink{background:#08313A;color:#fff;--grey:#B4C8CB;--teal:#2DD4C3}
.mid{text-align:center;align-items:center}.left{text-align:left}
h1{font-size:84pt;line-height:1.02;letter-spacing:-.045em;font-weight:700}h2{font-size:50pt;line-height:1.07;letter-spacing:-.04em;font-weight:700}h3{font-size:22pt;letter-spacing:-.025em;font-weight:700;line-height:1.2}
em{font-style:normal;color:var(--teal)}b{font-weight:600}
.lead{font-size:19pt;color:var(--grey);letter-spacing:-.012em}.lead b{color:#1D1D1F}.big{font-size:22pt;font-weight:600;letter-spacing:-.02em}.small{font-size:11.500pt;color:var(--grey);line-height:1.45}
.kick{font-size:17pt;font-weight:600;color:var(--teal);margin-bottom:3mm}
.i{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block;flex:none}
.logo{height:13mm;display:block}
.bar{position:absolute;top:10mm;left:18mm;right:18mm;display:flex;justify-content:space-between;align-items:center;font-size:12.500pt;font-weight:600;color:var(--grey);line-height:1}.bar .logo{height:6.500mm}
.tile{width:14mm;height:14mm;border-radius:3.400mm;display:grid;place-items:center;color:#fff;font-size:22pt;flex:none}
.orange{background:#F58A07}.blue{background:#0A7CF0}.purple{background:#8553EE}.pink{background:#F0325A}.green{background:#22A94B}.slate{background:#86868B}.inkt{background:#08313A}.teal{background:#12B5A6}.deep{background:#DDF1EE;color:#0B7F75}.soft{background:#E8F5F3;color:#0B7F75}.dim{background:#0F424D;color:#2DD4C3}
.tick{width:1.500em;height:1.500em;border-radius:50%;background:#22A94B;color:#fff;display:inline-grid;place-items:center;flex:none}.tick .i{width:.850em;height:.850em;stroke-width:3}
.card{background:#fff;border-radius:6mm}.w .card{background:#F4F4F7}
.say{align-self:flex-end;background:#08313A;color:#fff;font-size:20pt;font-weight:500;letter-spacing:-.015em;padding:5mm 7mm;border-radius:7mm 7mm 1.500mm 7mm;text-align:left}
.ans{align-self:flex-start;background:#E9E9EC;font-size:20pt;font-weight:500;letter-spacing:-.015em;padding:5mm 7mm;border-radius:7mm 7mm 7mm 1.500mm;display:flex;gap:3.500mm;align-items:center}
/* 1 */ .cover{padding-top:24mm}.cover h1{margin:25mm 0 9mm}.cover .lead{font-size:23pt}.chat{align-self:stretch;display:flex;flex-direction:column;gap:5mm;margin-top:20mm}.pill{margin-top:auto;font-size:16pt;font-weight:600;color:#0B7F75;background:#DDF1EE;padding:3.400mm 8mm;border-radius:20mm}
/* 2 */ .calc{padding-top:34mm}.ages{margin:20mm 0 auto}.ages li{display:flex;align-items:center;gap:6mm;font-weight:600;letter-spacing:-.025em}.ages li:nth-child(1){font-size:27pt;color:#7F979C;margin-bottom:10mm}.ages li:nth-child(2){font-size:35pt;color:#A4B7BB;margin-bottom:11mm}.ages li:nth-child(3){font-size:45pt;color:#D0DBDD;margin-bottom:14mm}.ages .ai{background:#12B5A6;color:#fff;font-size:88pt;line-height:1;padding:10mm 14mm;border-radius:9mm;width:max-content;font-weight:700}.ages .ai .i{stroke-width:1.800}.calc .lead{font-size:21pt;line-height:1.5;padding-bottom:12mm}
/* 3 */ .what{padding-top:31mm}.what h2{margin-bottom:5mm}.bridge{width:150mm;margin-top:12mm}.ends{display:flex;justify-content:space-between;width:172mm;margin:4mm 0 auto}.ends>div{width:46mm;display:flex;flex-direction:column;align-items:center}.ends .tile{width:25mm;height:25mm;border-radius:6mm;font-size:38pt;margin-bottom:4mm}.ends b{font-size:22pt;letter-spacing:-.02em}.ends span:last-child{font-size:17pt;color:var(--grey)}.app{width:32mm;height:32mm;margin-top:3mm}.what .big{font-size:25pt;line-height:1.4;margin-bottom:6mm}.what .small{margin-top:16mm;font-size:13pt}
/* 4 */ .time h2{margin-bottom:10mm}.race{flex:1;display:flex;flex-direction:column}.r{display:grid;grid-template-columns:1fr 32mm 39mm;align-items:center;gap:3mm;flex:1;border-top:.3mm solid #E3E3E8}.head{flex:none;border:0;font-size:12.500pt;font-weight:600;color:var(--grey);padding-bottom:2mm;text-align:center}.job{display:flex;align-items:center;gap:4.500mm;font-size:17pt;letter-spacing:-.018em;line-height:1.25}.old{text-align:center;font-size:18pt;font-weight:600;color:#86868B;text-decoration:line-through;text-decoration-thickness:.5mm;text-decoration-color:#D4472F}.new{text-align:center;background:#12B5A6;color:#08313A;font-size:20pt;font-weight:700;letter-spacing:-.02em;border-radius:5mm;padding:4.200mm 0}.time .big{margin:7mm 0 2mm;font-size:25pt}
/* 5, 7 */ .pg>.say{margin:12mm 0 7mm}.bill{padding:9mm 10mm}.bill .top{display:flex;justify-content:space-between;align-items:center;font-size:15pt;color:var(--grey);margin-bottom:3mm}.ok{display:flex;align-items:center;gap:2mm;background:#DCF3E2;color:#14702F;font-weight:600;padding:1.800mm 4.500mm;border-radius:9mm}.ok .i{stroke-width:3}.bill h3{font-size:30pt;margin-bottom:5mm}dl div{display:flex;justify-content:space-between;font-size:20pt;padding:5mm 0;border-top:.3mm solid #E3E3E8;letter-spacing:-.015em}dl dd{font-weight:500}.bill>dl:first-child div:first-child{border:0}dl .tot{font-size:25pt;font-weight:700;padding-bottom:0}.tot dd{font-weight:700}.bill+.lead{margin-top:auto;padding-bottom:14mm;font-size:21pt;line-height:1.5}
.asks{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:9mm}.asks li{background:#DDF1EE;color:#08313A;font-size:16.500pt;font-weight:600;text-align:center;padding:5mm 2mm;border-radius:12mm;letter-spacing:-.015em}
/* 6 */ .show h2{margin-bottom:16mm}.three{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;align-self:stretch}.three .card{padding:10mm 4mm;display:flex;flex-direction:column;align-items:center;gap:6mm;text-align:center;font-size:18pt;line-height:1.3;letter-spacing:-.015em}.show .tile{width:25mm;height:25mm;border-radius:6mm;font-size:38pt}.down{font-size:46pt;color:#12B5A6;margin:13mm 0}.done{display:flex;align-items:center;gap:5mm;background:#DCF3E2;font-size:30pt;font-weight:700;letter-spacing:-.03em;padding:7mm 14mm 7mm 9mm;border-radius:20mm}.show .lead{margin-top:auto;padding-bottom:14mm}
/* 8 */ .jobs{padding-top:25mm}.jobs h2{font-size:42pt;margin-bottom:6mm}.six{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:4mm;flex:1}.six .card{padding:4.800mm 6.500mm}.six h3{display:flex;align-items:center;gap:4mm;font-size:23pt;margin-bottom:2.600mm}.six .tile{width:12mm;height:12mm;font-size:19pt;border-radius:3mm}.six li{font-size:13.500pt;line-height:1.36;letter-spacing:-.01em}.jobs .big{margin:5mm 0 .5mm}
/* 9 */ .care{padding-top:33mm}.rows{flex:1;display:flex;flex-direction:column;margin-top:12mm}.rows li{flex:1;display:flex;align-items:center;gap:7mm;border-top:.3mm solid #1F505B}.rows li:first-child{border:0}.rows .tile{width:18mm;height:18mm;border-radius:4.500mm;font-size:28pt}.rows b{display:block;font-size:23pt;letter-spacing:-.025em}.rows div span{font-size:17pt;color:var(--grey)}
/* 10 */ .shield{width:24mm;height:24mm;border-radius:6mm;background:#0B8F83;color:#fff;font-size:40pt;display:grid;place-items:center;margin-bottom:6mm}.safe h2{margin-bottom:9mm}.two{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:4.500mm;flex:1}.safe .card{padding:5mm;display:flex;gap:4mm;align-items:flex-start}.safe .card b{display:block;font-size:15pt;line-height:1.25;letter-spacing:-.018em;margin:1mm 0 1.500mm}.safe .card div span{font-size:13pt;line-height:1.38;color:var(--grey);display:block}.safe>.small{margin-top:6mm;font-size:13pt}
/* 11 */ .made h2{margin-bottom:4mm}.tall{margin-top:9mm}.tall .card{padding:7mm;display:flex;flex-direction:column}.tall .tile{width:17mm;height:17mm;border-radius:4mm;font-size:26pt;margin-bottom:5mm}.tall b{font-size:19pt;letter-spacing:-.02em;margin-bottom:1.500mm}.tall .card>span:last-child{font-size:15pt;line-height:1.4;color:var(--grey)}
/* 12 */ .shops{padding-top:33mm;justify-content:space-between;padding-bottom:30mm}.vs{display:grid;grid-template-columns:1fr 1fr;gap:6mm;align-self:stretch}.vs>div{background:#E6E6EB;border-radius:8mm;padding:12mm 4mm;color:#55555B;font-size:18pt;line-height:2.050;letter-spacing:-.015em}.vs .i{font-size:34pt;margin:0 auto 5mm}.vs h3{font-size:28pt;color:#1D1D1F;margin-bottom:3mm}.vs .b{background:#0B7F75;color:#fff}.vs .b h3{color:#fff}
/* 13 */ .steps{margin:10mm 0 6mm;display:flex;flex-direction:column;gap:4.500mm}.steps li{display:flex;align-items:center;gap:6mm;background:#F4F4F7;border-radius:6mm;padding:6.500mm 7mm}.steps .n{font-size:34pt;font-weight:700;color:#0B8F83;width:11mm;letter-spacing:-.04em;line-height:1}.steps div{flex:1}.steps b{display:block;font-size:20pt;letter-spacing:-.022em}.steps div span{font-size:15pt;color:var(--grey)}.steps .tile{width:16mm;height:16mm;font-size:25pt}.need{margin:auto 0 5mm;font-size:25pt}.start .three .card{padding:8mm 3mm;gap:4mm;font-size:16pt;height:52mm}.start .three .tile{width:16mm;height:16mm;font-size:25pt}
/* 14 */ .price{padding-top:25mm}.price .lead{margin-top:2.500mm}.plans{display:grid;grid-template-columns:repeat(3,1fr);gap:4.500mm;margin-top:7mm}.plans .card{padding:6mm;height:67mm;display:flex;flex-direction:column}.plans h3{font-size:16pt;font-weight:600}.amt{font-size:30pt;font-weight:700;letter-spacing:-.045em;line-height:1.2}.per{font-size:11.500pt;color:var(--grey);font-weight:500}.tt{margin-top:3.500mm}.sum{font-size:16pt;font-weight:700;letter-spacing:-.02em}.save{margin-top:auto;background:#DDF1EE;color:#08313A;font-size:10.500pt;font-weight:700;text-align:center;border-radius:9mm;padding:1.900mm 0;letter-spacing:-.02em}.best{background:#08313A;color:#fff;--grey:#B4C8CB}.best .save{background:#2DD4C3}
.extra{display:grid;grid-template-columns:1fr 1fr;gap:4.500mm;margin:6mm 0 4mm}.extra>div{display:flex;gap:4mm;align-items:center}.extra b{display:block;font-size:15pt;letter-spacing:-.02em}.extra p span{font-size:11.500pt;color:var(--grey)}.price>.small{font-size:9.500pt}
.talk{position:absolute;left:0;right:0;bottom:0;height:112mm;background:#08313A;color:#fff;--teal:#2DD4C3;padding:11mm 18mm 0;display:grid;grid-template-columns:1fr 42mm;grid-template-rows:auto 1fr;gap:0 8mm}.talk h2{font-size:25pt;line-height:1.15}.ph{font-size:23pt;font-weight:600;letter-spacing:-.02em;line-height:1.32;margin-top:5mm}.web{font-size:15pt;font-weight:600;color:#2DD4C3;line-height:1.45;margin-top:2.500mm}.qr{font-size:11.500pt;font-weight:500;text-align:center;line-height:1.4}.qr span{display:block;background:#fff;border-radius:5mm;padding:4.500mm;margin-bottom:2.500mm}.qr svg{display:block;width:100%}.end{grid-column:1/-1;display:grid;grid-template-columns:38mm 1fr;gap:7mm;align-items:center;font-size:7.500pt;line-height:1.5;color:#B4C8CB}.end .logo{height:auto;width:38mm}`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Pont AI: just talk to your Tally</title><style>${css}</style></head><body>${numbered.join('\n')}</body></html>`;
if (/[\u2013\u2014]/.test(pages.join(''))) throw new Error('House rule: no em or en dashes in the brochure.');

const { chromium } = require('playwright');
mkdirSync(join(root, 'brochure'), { recursive: true });
const browser = await chromium.launch();
const tab = await browser.newPage();
await tab.setContent(html, { waitUntil: 'load' });
await tab.evaluate(() => document.fonts.ready);
/* Nothing may spill past the page or out of its card. */
const spill = await tab.evaluate(() => [...document.querySelectorAll('.pg')].flatMap((p, i) => {
  const b = p.getBoundingClientRect();
  const out = [...p.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > b.bottom - 15 || r.right > b.right - 30 || r.left < b.left + 30) && !e.closest('.talk'); });
  const cards = [...p.querySelectorAll('.card')].filter((c) => c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1);
  return [...out, ...cards].map((e) => `page ${i + 1}: ${e.tagName}.${e.getAttribute('class')} ${e.textContent.slice(0, 40)}`);
}));
if (spill.length) { console.error(spill.join('\n')); process.exitCode = 1; }
await tab.pdf({ path: join(root, 'brochure/pont-ai-brochure.pdf'), preferCSSPageSize: true, printBackground: true, tagged: true });
await browser.close();
console.log('Wrote pontai/brochure/pont-ai-brochure.pdf');
