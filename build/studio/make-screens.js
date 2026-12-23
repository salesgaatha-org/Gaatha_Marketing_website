#!/usr/bin/env node
/* Draws every device screen in screens.html to build/studio/out/s-<name>.jpg. Usage: node make-screens.js [names…] */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), serve = require('./serve');
(async () => {
    const { url, close } = await serve(), out = path.join(__dirname, 'out'), b = await chromium.launch(); fs.mkdirSync(out, { recursive: true });
    const one = await b.newPage(); await one.goto(url + '/build/studio/screens.html?n=list'); const all = (await one.locator('body').innerText()).trim().split(/\s+/), names = process.argv.length > 2 ? process.argv.slice(2) : all, q = names.slice();
    await Promise.all([1, 2, 3, 4].map(async () => { for (let n; (n = q.shift());) { const m = /^(m|r)-/.test(n), p = await b.newPage({ viewport: m ? { width: 393, height: 869 } : { width: 1440, height: 901 }, deviceScaleFactor: m ? 2 : 1.25 }); p.on('pageerror', (e) => console.error(n, e.message)); await p.goto(`${url}/build/studio/screens.html?n=${n}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${out}/s-${n}.jpg`, quality: 92 }); await p.close(); } }));
    await b.close(); close(); console.log(names.length, 'screens');
})();
