#!/usr/bin/env node
/* Renders the homepage film to assets/gaatha-film-{1080,720}.mp4, their AV1 twins and the .webp.
     node build/film/make.js            final render (needs Playwright and ffmpeg)
     node build/film/make.js --reel out.mp4     the tall version for Instagram, 1080 x 1920; goes with any of the options below
     node build/film/make.js --only 0-9.8,34-40   draw these seconds again and keep the other frames of the last render
     node build/film/make.js --encode           only the web files again, from the last render
     node build/film/make.js --still 12.5,20 out.jpg   single frames, to check a change (out-12.5.jpg, out-20.jpg) */
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const HERE = __dirname, ASSETS = path.join(HERE, '../../assets'), TMP = path.join(os.tmpdir(), 'gaatha-film');
const REEL = process.argv.includes('--reel') && process.argv[process.argv.indexOf('--reel') + 1], SIZE = REEL ? [1080, 1920] : [1920, 1080], FPS = 30, POSTER = 1.9, WORKERS = Math.min(4, os.cpus().length);
const run = (cmd, args) => new Promise((ok, no) => spawn(cmd, args, { stdio: 'inherit' }).on('exit', (c) => c ? no(new Error(cmd + ' failed')) : ok()));
const ff = (...a) => run('ffmpeg', ['-v', 'error', '-y', ...a]);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };

async function reelFrames() {
    const map = JSON.parse(fs.readFileSync(path.join(HERE, 'reels.json'))), todo = Object.keys(map);
    await Promise.all(Array.from({ length: WORKERS }, async () => {
        for (let k; (k = todo.shift());) {
            const dir = path.join(TMP, 'reels', k), done = path.join(dir, '255.jpg');
            if (fs.existsSync(done)) continue;
            fs.mkdirSync(dir, { recursive: true });
            const [file, from = '0'] = map[k].split('@'); await ff('-ss', from, '-i', path.join(ASSETS, 'reels', file + '.mp4'), '-t', '8.5', '-vf', `fps=30,scale='min(iw,${k === '30' ? 1280 : 720})':-2`, '-q:v', '3', path.join(dir, '%03d.jpg'));
        }
    }));
}
/* Anything in graphics/ fills the picture slots, in file-name order. */
const graphics = () => fs.readdirSync(path.join(HERE, 'graphics')).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort().map((f) => 'graphics/' + f);

async function main() {
    if (process.argv.includes('--encode')) return encode();
    await reelFrames();
    const srv = http.createServer((q, r) => {
        const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(u.startsWith('/reels/') ? TMP : u.startsWith('/posts/') ? ASSETS : HERE, u);
        if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
        r.writeHead(200, { 'content-type': TYPES[path.extname(f).toLowerCase()] || '' }); fs.createReadStream(f).pipe(r);
    });
    await new Promise((r) => srv.listen(0, r));
    const open = async () => {
        const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: SIZE[0], height: SIZE[1] } });
        p.on('pageerror', (e) => { throw e; });
        await p.addInitScript(([g, s]) => { window.GFX = g; window.SIZE = s; }, [graphics(), SIZE]);
        await p.goto(`http://localhost:${srv.address().port}/film.html`); await p.waitForFunction(() => window.ok, null, { timeout: 120000 });
        const cdp = await p.context().newCDPSession(p);
        return { b, p, shot: async (t, file) => {
            await p.evaluate((x) => seek(x), t);
            const s = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true });
            fs.writeFileSync(file, Buffer.from(s.data, 'base64'));
        } };
    };
    const i = process.argv.indexOf('--still');
    if (i > 0) { const T = process.argv[i + 1].split(','), out = process.argv[i + 2]; await Promise.all(Array.from({ length: Math.min(WORKERS, T.length) }, async () => { const w = await open(); for (let t; (t = T.shift());) await w.shot(+t, out.replace(/(\.\w+)$/, `-${t}$1`)); console.log('film', await w.p.evaluate(() => [DUR, ...PLAN.map((a) => a[0].toFixed(2))].join(' '))); await w.b.close(); })); return srv.close(); }

    const out = path.join(TMP, REEL ? 'frames-reel' : 'frames'), k0 = process.argv.indexOf('--only'), parts = k0 > 0 ? process.argv[k0 + 1].split(',').map((s) => s.split('-').map(Number)) : null;
    if (!parts) fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
    await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
        const o = await open(), n = Math.round(await o.p.evaluate(() => DUR) * FPS), want = (k) => !parts || parts.some(([a, b]) => k >= a * FPS && k < b * FPS);
        for (let k = w; k < n; k += WORKERS) if (want(k)) await o.shot((k + 0.5) / FPS, path.join(out, String(k).padStart(5, '0') + '.jpg'));
        await o.b.close();
    }));
    srv.close();
    const master = MASTER;
    await ff('-framerate', String(FPS), '-i', path.join(out, '%05d.jpg'), '-c:v', 'libx264', '-preset', 'fast', '-crf', '12', '-pix_fmt', 'yuv420p', master);
    await encode();
}
const MASTER = path.join(TMP, REEL ? 'master-reel.mp4' : 'master.mp4');
async function encode() {
    const master = MASTER;
    /* Instagram compresses again, so it gets plenty to work with. The music is made by music.py, on the beats the scenes are cut to. */
    if (REEL) { const wav = path.join(TMP, 'music.wav'); await run('python3', [path.join(HERE, 'music.py'), wav]); return ff('-i', master, '-i', wav, '-map', '0:v', '-map', '1:a', '-shortest', '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', '17', '-maxrate', '14000k', '-bufsize', '28000k', '-pix_fmt', 'yuv420p', '-g', '60', '-af', 'lowpass=17000,volume=1.4dB,aresample=192000,alimiter=limit=0.76:attack=2:release=40:level=false,volume=-0.6dB', '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', REEL); }
    /* AV1 for browsers that play it, H.264 for the rest. Ten bits and a little grain keep the soft backdrops free of bands. */
    const enc = (name, vf, codec) => ff('-i', master, ...(vf ? ['-vf', vf] : []), '-an', ...codec, '-g', '90', '-movflags', '+faststart', path.join(ASSETS, name));
    const x264 = (crf, max) => ['-c:v', 'libx264', '-preset', 'slow', '-aq-mode', '3', '-crf', String(crf), '-maxrate', max + 'k', '-bufsize', max * 2 + 'k', '-pix_fmt', 'yuv420p'];
    const av1 = (crf) => ['-c:v', 'libsvtav1', '-preset', '6', '-crf', String(crf), '-svtav1-params', 'tune=0:film-grain=5', '-pix_fmt', 'yuv420p10le'];
    const small = 'scale=1280:-2:flags=lanczos';
    await Promise.all([enc('gaatha-film-1080.mp4', '', x264(23, 4200)), enc('gaatha-film-720.mp4', small, x264(25, 1800))]);
    await Promise.all([enc('gaatha-film-1080-av1.mp4', '', av1(38)), enc('gaatha-film-720-av1.mp4', small, av1(40))]);
    await ff('-ss', String(POSTER), '-i', master, '-frames:v', '1', '-vf', 'scale=1280:-2', '-quality', '80', path.join(ASSETS, 'gaatha-film.webp'));
}
main().catch((e) => { console.error(e); process.exit(1); });
