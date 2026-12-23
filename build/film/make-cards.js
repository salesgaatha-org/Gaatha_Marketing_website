#!/usr/bin/env node
/* Draws the moving pieces on the homepage cards to assets/cards/<name>.{mp4,webp} and their AV1 twins.
     node build/film/make-cards.js                 all of them
     node build/film/make-cards.js yantra pal      only these
     node build/film/make-cards.js --look 0.3 out.png yantra pal   one frame of each on a contact sheet */
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const HERE = __dirname, OUT = path.join(HERE, '../../assets/cards'), TMP = path.join(os.tmpdir(), 'gaatha-cards'), FPS = 30;
/* size, samples per frame, and the moment used for the still */
const CARDS = { yantra: [1080, 1080, 14, 2], chhaap: [1080, 1080, 14, 3.4], gati: [1080, 1080, 14, 0.8], dukaan: [1080, 1080, 12, 1.7], pal: [1080, 1080, 14, 0.4], shilp: [1080, 1080, 12, 2.1], setu: [1600, 900, 14, 0] };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const ff = (...a) => new Promise((ok, no) => spawn('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }).on('exit', (c) => c ? no(new Error('ffmpeg failed')) : ok()));
const pool = async (n, list, f) => { const q = list.slice(); await Promise.all(Array.from({ length: Math.min(n, q.length) }, async () => { for (let x; (x = q.shift()) !== undefined;) await f(x); })); };

(async () => {
    const srv = http.createServer((q, r) => { const f = path.join(HERE, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || '' }); fs.createReadStream(f).pipe(r); });
    await new Promise((r) => srv.listen(0, r));
    const open = async (name) => { const [w, h] = CARDS[name], b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => { console.error(name, e.message); process.exit(1); });
        await p.addInitScript(([n, s]) => { window.CARD = n; window.SIZE = s; }, [name, [w, h]]); await p.goto(`http://localhost:${srv.address().port}/cards.html`); await p.waitForFunction(() => window.ok, null, { timeout: 120000 }); const cdp = await p.context().newCDPSession(p);
        return { b, dur: await p.evaluate(() => DUR), shot: async (t, n, file) => { await p.evaluate(([x, k]) => seek(x, k), [t, n]); const s = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true }); fs.writeFileSync(file, Buffer.from(s.data, 'base64')); } }; };
    const arg = process.argv.slice(2), look = arg[0] === '--look' ? arg.splice(0, 3) : null, names = arg.length ? arg : Object.keys(CARDS); fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
    if (look) {
        const at = look[1].split(',').map(Number), files = []; await pool(4, names, async (n) => { const w = await open(n); for (const f of at) await w.shot(f * w.dur, 8, path.join(TMP, `look-${n}-${f}.jpg`)); await w.b.close(); }); names.forEach((n) => at.forEach((f) => files.push(path.join(TMP, `look-${n}-${f}.jpg`)))); srv.close();
        const cols = Math.min(4, files.length), rows = Math.ceil(files.length / cols); return ff(...files.flatMap((f) => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=480:480:force_original_aspect_ratio=decrease,pad=480:480[a${i}]`).join(';') + ';' + files.map((_, i) => `[a${i}]`).join('') + (files.length > 1 ? `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * 484}_${Math.floor(i / cols) * 484}`).join('|')}:fill=white` : 'null'), '-frames:v', '1', look[2]);
    }
    const jobs = []; for (const n of names) { const d = path.join(TMP, n); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
    const W = Math.min(4, os.cpus().length), left = Object.fromEntries(names.map((n) => [n, W]));
    /* every worker takes its share of each card, so the cards finish one by one */
    await Promise.all(Array.from({ length: W }, async (_, k) => { for (const n of names) { const w = await open(n), N = Math.round(w.dur * FPS); for (let i = k; i < N; i += W) await w.shot(i / FPS, CARDS[n][2], path.join(TMP, n, String(i).padStart(4, '0') + '.jpg')); if (k === 0) await w.shot(CARDS[n][3], 24, path.join(TMP, n + '.jpg')); await w.b.close(); if (!--left[n]) console.log('drawn', n); } }));
    srv.close();
    await pool(2, names, async (n) => { const src = ['-framerate', String(FPS), '-i', path.join(TMP, n, '%04d.jpg')], vf = ['-vf', n === 'setu' ? 'scale=1440:-2:flags=lanczos' : 'scale=960:-2:flags=lanczos'], end = ['-an', '-movflags', '+faststart'];
        await ff(...src, ...vf, '-c:v', 'libsvtav1', '-preset', '5', '-crf', '40', '-svtav1-params', 'tune=0:film-grain=4', '-pix_fmt', 'yuv420p10le', ...end, path.join(OUT, n + '-av1.mp4'));
        await ff(...src, ...vf, '-c:v', 'libx264', '-preset', 'slow', '-aq-mode', '3', '-crf', '25', '-pix_fmt', 'yuv420p', ...end, path.join(OUT, n + '.mp4'));
        await ff('-i', path.join(TMP, n + '.jpg'), ...vf, '-quality', '80', path.join(OUT, n + '.webp')); });
    names.forEach((n) => console.log(n, ['-av1.mp4', '.mp4', '.webp'].map((x) => (fs.statSync(path.join(OUT, n + x)).size / 1024).toFixed(0) + ' KB').join('  ')));
})().catch((e) => { console.error(e); process.exit(1); });
