#!/usr/bin/env node
/* ==========================================================================
   gaa-tha — video optimiser

   Reels and website films are uploaded at full camera quality (up to ~100 MB
   each). This script gives every one of them what the public pages need:

     assets/reels/<file>.webp        a still, shown instantly
     assets/reels/<file>.mp4         a short, silent, light loop for the card
     assets/reels/<file>-full.mp4    a web-weight full version with sound, only
                                     when the original is too heavy or uses a
                                     codec browsers can't play (e.g. HEVC)
     assets/websites/<file>.webp     a still for each website film

   …and records them in content/videos.json, which build.js uses to write the
   real work into reels.html and websites.html (cards + VideoObject schema).

   The deploy workflow runs it on every publish. Files already processed are
   skipped, so a normal publish costs nothing. Original uploads are never
   touched. Needs ffmpeg; without it the site still works from the originals.

   Usage:  node build/media.js
           GAATHA_MEDIA_CACHE=/dir node build/media.js   # reuse downloads
   ========================================================================== */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const run = promisify(execFile);

const ROOT = path.resolve(__dirname, '..');
const DB_URL = 'https://gaatha-b9ee5-default-rtdb.asia-southeast1.firebasedatabase.app';
const SITE_URL = 'https://gaa-tha.com';
const MANIFEST = path.join(ROOT, 'content', 'videos.json');
// Optional hand-written titles and preferred still (seconds) per upload.
const NOTES = fs.existsSync(path.join(ROOT, 'content', 'video-notes.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'video-notes.json'), 'utf8')) : {};
const CACHE = process.env.GAATHA_MEDIA_CACHE || fs.mkdtempSync(path.join(os.tmpdir(), 'gaatha-media-'));
const WORKERS = Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2)));

const PREVIEW_SECONDS = 9;
const HEAVY_BITS = 4.2e6;   // originals above this get a web-weight full version

const isHttp = (u) => /^https?:\/\//i.test(String(u || ''));
const isVideo = (u) => /\.(mp4|mov|webm|m4v)(\?|$)/i.test(String(u || ''));
const stemOf = (u) => decodeURIComponent(path.basename(new URL(u).pathname)).replace(/\.[a-z0-9]+$/i, '').replace(/[^\w-]+/g, '-');
const exists = (rel) => !!rel && fs.existsSync(path.join(ROOT, rel));

async function getJSON(node) {
  const res = await fetch(`${DB_URL}/${node}.json`);
  if (!res.ok) throw new Error(`${node}: HTTP ${res.status}`);
  return res.json();
}
async function download(url) {
  if (url.startsWith(`${SITE_URL}/assets/`)) {
    const local = path.join(ROOT, new URL(url).pathname);
    if (fs.existsSync(local)) return local;
  }
  const file = path.join(CACHE, path.basename(new URL(url).pathname));
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return file;
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1000) throw new Error('empty file');
  fs.writeFileSync(file, buf);
  return file;
}
async function probe(file) {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', file]);
  const j = JSON.parse(stdout);
  const v = (j.streams || []).find((s) => s.codec_type === 'video');
  if (!v) throw new Error('no video stream');
  const rot = Math.abs(Number(((v.side_data_list || []).find((x) => x.rotation != null) || {}).rotation || 0)) % 180 === 90;
  return {
    codec: v.codec_name, pix: v.pix_fmt,
    width: rot ? v.height : v.width, height: rot ? v.width : v.height,
    duration: Number(j.format.duration), bitrate: Number(j.format.bit_rate) || 0,
    audio: (j.streams || []).some((s) => s.codec_type === 'audio')
  };
}
const ff = (args) => run('ffmpeg', ['-y', '-loglevel', 'error', '-threads', '2'].concat(args), { maxBuffer: 1 << 26 });
const X264 = ['-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];

/* Upload time: the file name carries a millisecond stamp; anything else uses now. */
const uploadedAt = (stem, rec) => {
  const ms = Number((stem.match(/^(1\d{12})/) || [])[1] || rec.createdAt || rec.timestamp || Date.now());
  const d = new Date(isNaN(ms) ? Date.parse(rec.createdAt) : ms);
  return (isNaN(d) ? new Date() : d).toISOString().slice(0, 10);
};

async function processOne(kind, id, rec, prev) {
  const src = String(rec.video || rec.videoUrl || '').trim();
  const base = {
    id, src,
    category: String(rec.category || (kind === 'reel' ? 'reels' : '')).toLowerCase(),
    company: String(rec.company || '').trim(), title: String(rec.title || '').trim(),
    link: String(rec.link || rec.websiteUrl || rec.instagramUrl || '').trim(),
    order: Number(rec.order) || 0
  };
  if (!isHttp(src) || !isVideo(src)) return Object.assign(base, { broken: true });
  if (prev && prev.src === src && !prev.broken && exists(prev.poster) && exists(prev.preview) && (!prev.full || exists(prev.full))) {
    return Object.assign({}, prev, base);
  }
  const stem = stemOf(src);
  const dir = kind === 'reel' ? 'assets/reels' : 'assets/websites';
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
  let file, meta;
  try { file = await download(src); meta = await probe(file); } catch (e) {
    console.log(`  ! ${base.company || id}: ${e.message.split('\n')[0]} — skipped`);
    return Object.assign(base, { broken: true });
  }
  const own = src.startsWith(`${SITE_URL}/${dir}/`);   // film already lives in the repo
  const out = Object.assign(base, {
    width: meta.width, height: meta.height, duration: Math.round(meta.duration),
    uploaded: uploadedAt(stem, rec), poster: `${dir}/${stem}.webp`, preview: `${dir}/${stem}.mp4`
  });
  const w = kind === 'reel' ? (meta.width > meta.height ? 720 : 480) : 960;
  const scale = `scale='min(${w},iw)':-2:flags=lanczos`;
  // Poster: the most representative frame of the opening seconds, never a black first frame.
  const at = (NOTES[stem] || {}).posterAt;
  if (at != null) await ff(['-ss', String(at), '-i', file, '-vf', scale, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '74', path.join(ROOT, out.poster)]);
  else await ff(['-ss', kind === 'reel' ? '0.6' : '1.5', '-t', kind === 'reel' ? '6' : '1', '-i', file, '-vf', `thumbnail=${kind === 'reel' ? 150 : 20},${scale}`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '74', path.join(ROOT, out.poster)]);
  if (kind === 'reel') {
    await ff(['-t', String(PREVIEW_SECONDS), '-i', file, '-an', '-vf', `${scale},fps=24`].concat(X264, ['-preset', 'fast', '-crf', '30', '-maxrate', '650k', '-bufsize', '1300k', path.join(ROOT, out.preview)]));
    const playable = meta.codec === 'h264' && meta.pix === 'yuv420p' && /\.mp4(\?|$)/i.test(src);
    if (!playable || meta.bitrate > HEAVY_BITS) {
      out.full = `${dir}/${stem}-full.mp4`;
      const fw = meta.width > meta.height ? 1280 : 720;
      await ff(['-i', file, '-vf', `scale='min(${fw},iw)':-2:flags=lanczos`].concat(X264, ['-preset', 'fast', '-crf', '25', '-maxrate', '1900k', '-bufsize', '3800k', '-c:a', 'aac', '-b:a', '112k', path.join(ROOT, out.full)]));
    }
  } else if (!own) {
    await ff(['-t', '60', '-i', file, '-an', '-vf', `${scale},fps=25`].concat(X264, ['-preset', 'fast', '-crf', '29', '-maxrate', '900k', '-bufsize', '1800k', path.join(ROOT, out.preview)]));
  }
  console.log(`  ✓ ${kind} ${base.company || id} — ${out.full ? 'poster, preview, full' : 'poster, preview'}`);
  return out;
}

// Saved after every file, so an interrupted run picks up where it stopped.
const progress = { reels: [], websites: [] };
const saveProgress = () => fs.writeFileSync(MANIFEST, JSON.stringify(progress, null, 2) + '\n');

async function pool(jobs) {
  const out = new Array(jobs.length); let i = 0;
  await Promise.all(Array.from({ length: WORKERS }, async () => { while (i < jobs.length) { const n = i++; out[n] = await jobs[n](); } }));
  return out;
}

(async () => {
  try { await run('ffmpeg', ['-version']); } catch (e) { console.log('ffmpeg not found — videos left as they are.'); return; }
  const prev = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : { reels: [], websites: [] };
  const next = {};
  for (const [node, kind] of [['reels', 'reel'], ['websites', 'site']]) {
    const live = await getJSON(node);
    if (!live) { next[node] = prev[node] || []; continue; }   // empty or unreadable: keep what we have
    const known = new Map((prev[node] || []).map((x) => [x.id, x]));
    progress.reels = next.reels || prev.reels || []; progress.websites = prev.websites || [];
    progress[node] = [...known.values()];
    const done = (x) => { if (x) { progress[node] = progress[node].filter((y) => y.id !== x.id).concat(x); saveProgress(); } return x; };
    next[node] = (await pool(Object.keys(live).map((id) => () => processOne(kind, id, live[id] || {}, known.get(id)).then(done).catch((e) => {
      console.log(`  ! ${id}: ${e.message.split('\n')[0]} — the original will be used`);   // never block a publish
      return known.get(id) || null;
    })))).filter(Boolean).sort((a, b) => a.order - b.order);
  }
  // Drop generated reel files whose upload was removed in the admin panel.
  const keep = new Set(next.reels.flatMap((r) => [r.poster, r.preview, r.full]).filter(Boolean).map((p) => path.basename(p)));
  const reelDir = path.join(ROOT, 'assets/reels');
  if (fs.existsSync(reelDir)) fs.readdirSync(reelDir).forEach((f) => { if (/^1\d{12}.*\.(mp4|webp)$/.test(f) && !keep.has(f)) fs.unlinkSync(path.join(reelDir, f)); });
  fs.writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + '\n');
  const ok = (l) => l.filter((x) => !x.broken).length;
  console.log(`Videos: ${ok(next.reels)} reels, ${ok(next.websites)} websites ready; ${next.reels.length + next.websites.length - ok(next.reels) - ok(next.websites)} unusable upload(s) hidden.`);
})().catch((e) => { console.error('Video step failed: ' + e.message); process.exit(1); });
