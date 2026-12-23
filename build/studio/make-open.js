#!/usr/bin/env node
/* The laptop on the homepage that opens as you scroll. Draws two sets of frames, wide and tall,
   to assets/home/open/.   node build/studio/make-open.js [--look out.png | --only t] */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), { chromium } = require('playwright'), serve = require('./serve');
const N = 40, OUT = path.join(__dirname, '../../assets/home/open'), TMP = path.join(__dirname, 'out'), look = process.argv[2] === '--look' ? process.argv[3] : null;
(async () => {
    const { url, close } = await serve(); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
    const sets = [['w', look ? [640, 360] : [1520, 856]], ['t', look ? [270, 480] : [720, 1280]]], shots = [], jobs = [];
    for (const [k, z] of sets) for (const i of look ? [0, 8, 15, 22, 30, 39] : [...Array(N).keys()]) jobs.push([k, z, i]);
    const only = process.argv[2] === '--only' && process.argv[3]; /* one set, split in two so it takes half as long */
    const run = async (k, z, list) => {
        const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: z[0], height: z[1] } }); p.on('pageerror', (e) => console.error(e.message));
        await p.addInitScript((x) => { window.PIC = 'x-open'; window.SIZE = x; }, z); await p.goto(url + '/build/studio/pics.html'); await p.waitForFunction(() => window.ok, null, { timeout: 60000 });
        for (const i of list) { await p.evaluate(([u, n]) => { frame(u); draw(n); }, [i / (N - 1), look ? 8 : 18]); const f = path.join(TMP, `open-${k}${String(i).padStart(2, '0')}.png`); await p.screenshot({ path: f, timeout: 90000 }); shots.push([k, i, f]); }
        await b.close();
    };
    await Promise.all(look ? sets.map(([k, z]) => run(k, z, jobs.filter((j) => j[0] === k).map((j) => j[2]))) : (only ? [[only, 0], [only, 1]] : [['w', 0], ['w', 1], ['t', 0]]).map(([k, m]) => run(k, sets.find((s) => s[0] === k)[1], jobs.filter((j) => j[0] === k && ((k === 't' && !only) || j[2] % 2 === m)).map((j) => j[2]))));
    close(); const ff = (...a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a]); if (r.status) throw new Error(String(r.stderr)); };
    if (look) { const w = shots.filter((s) => s[0] === 'w').sort((a, b) => a[1] - b[1]), t = shots.filter((s) => s[0] === 't').sort((a, b) => a[1] - b[1]), all = w.concat(t); ff(...all.flatMap((s) => ['-i', s[2]]), '-filter_complex', `${all.map((_, i) => `[${i}]`).join('')}xstack=inputs=12:fill=white:layout=${all.map((_, i) => (i < 6 ? `${(i % 3) * 644}_${Math.floor(i / 3) * 364}` : `${(i - 6) * 274}_730`)).join('|')}`, '-frames:v', '1', look); return; }
    for (const [k, i, f] of shots) ff('-i', f, ...(k === 'w' ? ['-vf', 'crop=iw:855:0:0'] : []), '-quality', '80', '-preset', 'photo', path.join(OUT, `${k}${String(i).padStart(2, '0')}.webp`));
    console.log(shots.length, 'frames');
})();
