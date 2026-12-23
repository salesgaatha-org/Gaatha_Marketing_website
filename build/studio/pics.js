/* The pictures on the site, one small photo shoot each. window.PIC picks the shot, window.SIZE its size; see make-pics.js. */
import { T, TAU, W, H, cl, mix, DARK, LIGHT, gold, std, flat, slab, card, wire, tex, backdrop, shot, jobs, expose, finish, R, relief } from '../film/kit.js';
import * as p from './props.js';
const { mesh, at, laptop, phone, display, tablet, panel, src, url, reelSrc } = p;
await Promise.all(['700 20px Arc', '600 20px Han', '760 20px Arc'].map((f) => document.fonts.load(f)));
const j = async (f) => (await fetch(f)).json(), land = await j('land.json'), abc = await j('letters.json'), logoD = await (await fetch('../film/logo.path')).text();

const TH = { paper: [0xffffff, 0xf4efe5], white: [0xffffff, 0xdfe0e5], warm: [0xfff8ea, 0xe9d5b2], gold: [0xfbc558, 0xe39312], sand: [0xf6eee0, 0xd6c4a6], mist: [0xf3f6f9, 0xc3ced9], rose: [0xfdf0ea, 0xe6c4b4], sage: [0xf1f5ee, 0xc2cfbd], dark: [0x2b2c32, 0x060607], ember: [0x40280f, 0x090605] };
let v, s, c, l;
/* a seamless studio: wall and floor in one tone, one soft key light, a floor that only catches shadows */
function stage(th = 'white', cam = [0, 1.6, 10], look = [0, 1, 0], o = {}) {
    /* a variant: the same set in another colour, seen from a little to the side */
    const V = window.VAR; if (V) { th = V[0] || th; const a = V[1] || 0, x = cam[0] - look[0], z = cam[2] - look[2], k = V[2] || 1; cam = [look[0] + (x * Math.cos(a) + z * Math.sin(a)) * k, look[1] + (cam[1] - look[1]) * k, look[2] + (z * Math.cos(a) - x * Math.sin(a)) * k]; }
    v = shot(o.fov || 24); ({ s, c } = v); const dk = th === 'dark' || th === 'ember'; s.environment = dk ? DARK : LIGHT; s.environmentIntensity = o.env ?? (dk ? 1.05 : 0.62); s.environmentRotation.set(0, o.turn || 0, 0); backdrop(s, TH[th][0], TH[th][1], 0.5, o.cy ?? 0.56);
    if (!o.air) { const f = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ color: dk ? 0x000000 : th === 'gold' ? 0x5a2c00 : 0x2b2118, opacity: dk ? 0.7 : 0.3 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f); }
    l = new T.DirectionalLight(o.lc || 0xfffaf2, o.key ?? (dk ? 1.5 : 1.75)); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const r = o.r || 5; Object.assign(l.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 40 }); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.02; s.add(l, l.target); l.at = o.light || [-4, 8, 5]; l.wide = o.soft ?? 2.1; l.target.position.set(...look);
    if (dk) { const e = new T.DirectionalLight(0xffc27a, o.rim ?? 1.6); e.position.set(6, 5, -6); s.add(e); }
    /* the card crop is narrower, so step back until the same width fits */
    const sh = window.SHIFT, z = sh ? sh[2] : Math.max(1, (o.fit || 1.62) / (W / H)); if (sh) { c.setViewOffset(W, H, -sh[0] * W, -sh[1] * H, W, H); s.children.find((x) => x.set).material.uniforms.c.value.set(0.5 + sh[0], (o.cy ?? 0.56) - sh[1]); } c.position.set(...look.map((q, i) => q + (cam[i] - q) * z)); v.look.set(...look); v.lens = o.lens ?? 0.045; if (o.focus) v.focus = new T.Vector3(...o.focus);
}
const add = (...a) => (s.add(...a), a[0]);
const RL = { farsan: '1797870596160-wdnjn47y2p', gst: '1797870452031-y7jpt04i67b', tech: '1797870397732-3qd2dnnkrba', sew: '1797870955010-v2k8j5yp85h', chikki: '1797870567047-r1a2uar2xog', food: '1797871062830-pqgdrc5ijwe', aathrr: '1797871485241-pudbj8xbdo9', kitcoz: '1797870771725-hvt58ih61l', shop: '1797871456783-coy9dlpvb4', gift: '1797871623359-x7o9vpdyw2h', ugc: '1797871434165-xkg8hixilx', navratri: '1797871603122-0ynx667f99na' };
const reel = (k) => reelSrc(RL[k]), scr = (k, f) => url(`/assets/websites/screens/${k}/${f}.webp`);
/* a phone standing free, y is the middle of it */
const ph = (sr, x, y, z, ry = 0, rx = 0, rz = 0, k = 1.6) => add(at(phone(sr), x, y, z, ry, rx, rz, k));
const pa = (n, w, h, b, x, y, z, ry = 0, rx = 0) => add(at(panel(src(n), w, h, b), x, y, z, ry, rx));
/* a client's design as a standing board, w wide, its foot on the floor */
const post = (n, x, z, ry, w, y = 0) => { const t = url(`/assets/posts/${n}.webp`), g = p.sheet(t, 1, 1.243, 0.035, 0.03), q = g.children[1].material; q.emissive.set(0xffffff); q.emissiveMap = q.map; q.emissiveIntensity = 0.3; q.clearcoat = 0; return add(at(g, x, y + 0.6215 * w, z, ry, 0, 0, w)); };
/* a laptop with room for a phone beside it */
const duo = (a, b, th, o = {}) => { stage(th, [0.4, 1.55, 8.9], [0.22, 1.12, 0], { ...o, focus: [0, 1.1, 0] }); add(at(laptop(a, 0.2), -0.42, 0, 0, 0.1, 0, 0, 1.18)); ph(b, 1.86, 1.02, 1.35, -0.14, -0.1, 0, 1.24); };
const solo = (a, th, ry = -0.32, o = {}) => { stage(th, [0, 1.75, 8.6], [0, 1.16, 0], o); add(at(laptop(a, 0.2), 0, 0, 0, ry, 0, 0, 1.28)); };
const desk = (a, th, ry = 0.22, o = {}) => { stage(th, [0, 1.7, 10.6], [0, 1.72, 0], o); return add(at(display(a), 0, 0, 0, ry)); };
const trio = (a, th, o = {}) => { stage(th, [0, 1.45, 8.6], [0, 1.44, 0], { light: [-3, 8, 6], ...o }); ph(a[0], 0, 1.4, 0.5, 0, -0.04, 0, 1.72); ph(a[1], -1.62, 1.22, -0.5, 0.42, -0.04, 0, 1.5); ph(a[2], 1.62, 1.22, -0.5, -0.42, -0.04, 0, 1.5); };
/* the wordmark without its small tagline, thin like foil */
const logo = (w, mat, d = 0.012) => { const g = relief(logoD, 5703, 2851, 800, w, d, mat, 3), k = w / 5703; g.children.slice().forEach((m) => { if (m.geometry.boundingBox.max.y < -(1640 - 800) * k) g.remove(m); }); return g; };
const pr = (o = {}) => stage(o.th || 'sand', o.cam || [0, 1.5, 9], o.look || [0, 0.95, 0], o);
const L = p.label;

/* for the big cards: how far the subject moves right or down to leave room for words, and how far the camera steps back */
const FRAME = { wide: { any: [0.185, 0.03, 1.27], 'ai-software-engineering': [0.195, 0.03, 1.2], 'brand-and-creative': [0.19, 0.03, 1.45], 'growth-marketing': [0.19, 0.03, 1.4], reels: [0.2, 0.03, 1.36], designs: [0.19, 0.03, 1.45], outsourcing: [0.22, -0.02, 0.98] }, tall: { any: [0, 0.17, 1.98], 'brand-and-creative': [0, 0.16, 2.02], 'growth-marketing': [0, 0.16, 1.55], reels: [0, 0.17, 1.95], designs: [0, 0.16, 2.05], websites: [0, 0.17, 2.16], outsourcing: [0, 0.23, 1.62], 'ai-software-engineering': [0, 0.17, 2.2], marketplaces: [0, 0.17, 2.45], ecommerce: [0, 0.17, 2.16], technology: [0, 0.17, 2.16] } };
const SHOTS = {
    /* products, used inside the shops on the screens */
    'p-pouch': () => { pr({ th: 'sage', cam: [0.4, 1.4, 8], look: [0, 0.95, 0] }); add(at(p.pouch(L('Roasted|mix', '250 g', '#1f4d3f', '#f3ead9'), 0x1f4d3f), 0, 0, 0, -0.22)); },
    'p-pouchw': () => { pr({ th: 'gold', cam: [0.4, 1.4, 8], look: [0, 0.95, 0] }); add(at(p.pouch(L('Roasted|mix', '250 g'), 0xf3ead9), 0, 0, 0, 0.2, 0, 0, 1.06)); },
    'p-box': () => { pr({ th: 'warm', cam: [1.6, 3.6, 7], look: [0, 0.42, 0] }); add(at(p.box(2.3, 0.85, 2.3, 0x1d1d1f, { ribbon: 0xe9a01f }), 0, 0, 0, 0.5)); },
    'p-jar': () => { pr({ th: 'rose', cam: [0.2, 1.3, 7], look: [0, 0.68, 0] }); add(at(p.jar(L('Honey', '300 g', '#fff', '#1d1d1f', 1100, 500)), 0, 0, 0, 0.16, 0, 0, 1.15)); },
    'p-bottle': () => { pr({ th: 'mist', cam: [0.2, 1.5, 8], look: [0, 0.98, 0] }); add(at(p.bottle(L('Face oil', '30 ml', '#fff', '#1d1d1f', 1000, 800)), 0, 0, 0, -0.1)); },
    'p-set': () => { pr({ th: 'warm', cam: [-2.5, 1.9, 11], look: [-1.9, 1.1, 0], fit: 0.1 }); add(at(p.box(2.2, 0.8, 1.8, 0x1d1d1f, { ribbon: 0xe9a01f }), 0.7, 0, 0, -0.32)); add(at(p.pouch(L('Roasted|mix', '250 g', '#e9a01f', '#1d1d1f'), 0xe9a01f), -0.95, 0, -0.35, 0.18)); add(at(p.jar(L('Honey', '300 g', '#fff', '#1d1d1f', 1100, 500)), 2.35, 0, 0.35, -0.2, 0, 0, 0.95)); },
    'p-shopf': () => { stage('warm', [1.2, 1.9, 12], [0, 1.5, 0]); const w = std(0xf7f2e8, 0.7); add(at(mesh(slab(5.4, 3.2, 0.05, 0.4, 0.03), w), 0, 1.6, 0)); add(at(mesh(slab(2.9, 1.9, 0.04, 0.06, 0.02), std(0x3a2510, 0.15, 0, { emissive: 0xffa53a, emissiveIntensity: 0.55 })), -0.75, 1.15, 0.05)); add(at(mesh(slab(1.1, 2.1, 0.04, 0.06, 0.02), std(0x1d1d1f, 0.3)), 1.75, 1.06, 0.05)); for (let i = 0; i < 9; i++) add(at(mesh(slab(0.6, 1.0, 0.1, 0.05, 0.02), std(i % 2 ? 0xffffff : 0xe9a01f, 0.6)), -2.4 + i * 0.6, 2.42, 0.5, 0, -1.0)); add(at(logo(1.9, std(0x1d1d1f, 0.4)), 0, 2.95, 0.02)); [-1.6, -0.75, 0.1].forEach((x, i) => add(at(p.jar(null, [0xd98a1c, 0x8a2f1c, 0x1f4d3f][i]), x, 0.24, 0.35, 0, 0, 0, 0.62))); },

    /* the seven practices, for the stacked cards */
    'g-ai-software-engineering': () => { stage('dark', [0.5, 1.9, 11.2], [0.05, 1.84, 0], { light: [-5, 7, 7], turn: 0.2 }); add(at(display(src('erpd')), 0, 0, -0.6, 0, 0, 0, 1.06)); pa('flowd', 1.5, 0.94, [0.24, 0.2, 0.6, 0.6], -2.3, 1.42, 1.3, 0.3); ph(src('m-dashd'), 2.3, 1.32, 1.3, -0.3, -0.04, 0, 1.4); },
    'g-brand-and-creative': () => { stage('gold', [0, 1.7, 9.6], [0, 1.4, 0], { light: [-5, 8, 6] }); const five = !window.SHIFT, k = five ? 0.86 : 1; post('charliee-4', 0, 0.4, 0, 2.05 * k); post('kitcoz-5', -2.16 * k, -0.1, 0.24, 1.85 * k); post('kitcoz-1', 2.16 * k, -0.1, -0.24, 1.85 * k); if (five) { post('cds-1', -3.6, -0.75, 0.42, 1.45); post('cds-3', 3.6, -0.75, -0.42, 1.45); } },
    'g-growth-marketing': () => { stage('ember', [0, 1.55, 9.6], [0, 1.42, 0], { light: [-4, 8, 7], env: 0.9 }); const y = 1.36; [['aathrr', -2.75, -0.9, 0.5, 1.45], ['chikki', -1.42, -0.1, 0.26, 1.6], ['farsan', 0, 0.45, 0, 1.78], ['gst', 1.42, -0.1, -0.26, 1.6], ['food', 2.75, -0.9, -0.5, 1.45]].slice(...(H > W ? [1, 4] : [0])).forEach(([k, x, z, ry, q]) => ph(reel(k), x, y - (1.78 - q) * 0.5, z, ry, -0.03, 0, q)); },
    'g-ecommerce': () => { duo(scr('charliee', 'homepage'), scr('charliee', 'homepage-on-phone'), 'warm'); },
    'g-marketplaces': () => { stage('sage', [0.6, 1.9, 9.2], [-0.25, 1.36, 0], { light: [-5, 8, 5] }); add(at(p.bag(1.75, 1.75, 1.0, 0xc99762, 0xe9a01f), -0.95, 0, 0, 0.3)); add(at(p.pouch(L('Roasted|mix', '250 g', '#e9a01f', '#1d1d1f'), 0xe9a01f), -1.15, 0.62, -0.1, 0.2, 0, 0.1, 0.92)); add(at(p.pouch(L('Fresh', 'today', '#1f4d3f', '#f3ead9'), 0x1f4d3f), -0.62, 0.52, -0.05, 0.45, 0, -0.12, 0.86)); ph(src('m-qc'), 1.35, 1.42, 0.7, -0.24, -0.05, 0, 1.72); add(at(p.jar(L('Honey', '300 g', '#fff', '#1d1d1f', 1100, 500)), -2.6, 0, 0.55, 0.3, 0, 0, 0.82)); },
    /* the three wide cards on /work: only used as -wide and -tall */
    'w-reels': () => { trio([reel('navratri'), reel('gift'), reel('ugc')], 'dark'); },
    'w-designs': () => { stage('rose', [0, 1.7, 9.6], [0, 1.4, 0], { light: [-5, 8, 6] }); post('charliee-2', 0, 0.4, 0, 2.05); post('gipack-2', -2.16, -0.1, 0.24, 1.85); post('newrave-2', 2.16, -0.1, -0.24, 1.85); },
    'w-websites': () => { duo(scr('kitcoz', 'homepage'), scr('kitcoz', 'homepage-on-phone'), 'mist'); },
    'g-technology': () => { duo(scr('japaate', 'homepage'), scr('manovruti', 'homepage-on-phone'), 'mist'); },
    'g-outsourcing': () => { stage('dark', [0, 0.4, 11], [0, 0, 0], { air: 1, light: [-6, 5, 6], rim: 3.2 }); const g = new T.Group(), b = p.globe(land, 0xb9bcc6, 0x0d0f13), M = gold({ roughness: 0.2, emissive: 0xf08a10, emissiveIntensity: 0.7 }); g.add(b); const IN = [21, 73]; [[40.7, -74], [51.5, 0], [43.6, -79], [-33.8, 151], [34, -118], [25.2, 55.3]].forEach((q, i) => { g.add(p.arc(IN, q, 1.61, [0.62, 0.36, 0.56, 0.42, 0.7, 0.14][i], M, 0.011)); const d = mesh(new T.SphereGeometry(0.028, 20, 14), flat({ color: new T.Color(3, 1.7, 0.5) }), 0, 0); d.position.copy(p.ll(...q, 1.62)); g.add(d); }); const d = mesh(new T.SphereGeometry(0.052, 24, 16), flat({ color: new T.Color(7, 4, 1.2) }), 0, 0); d.position.copy(p.ll(...IN, 1.63)); g.add(d); at(g, 0, 0, 0, -0.5, 0.42, 0, 1.12); add(g); }
};
/* everything in shots.js is written with the same tools */
const more = (await import('./shots.js')).default({ ...p, T, TAU, W, H, mix, gold, std, flat, slab, card, wire, stage, add, ph, pa, post, duo, solo, desk, trio, logo, pr, L, reel, scr, land, abc, get s() { return s; } });
Object.assign(SHOTS, more); const covers = await j('covers.json'); window.NAMES = Object.keys(SHOTS).concat(Object.keys(covers).map((x) => 'b-' + x));
if (window.PIC) { const b = covers[window.PIC.replace(/^b-/, '')], w = window.PIC.match(/^([gw]-.*)-(wide|tall)$/); if (window.PIC.startsWith('b-')) { window.VAR = b.slice(1); SHOTS[b[0]](); } else if (w) { window.SHIFT = FRAME[w[2]][w[1].slice(2)] || FRAME[w[2]].any; /* the practices get a taller card on phones: same subject, more room above it */ if (H / W > 1.5) { const k = 1180 / 900 / (H / W), q = window.SHIFT; window.SHIFT = [q[0], 0.5 - (0.5 - q[1]) * k, q[2] / k]; } SHOTS[w[1]](); } else SHOTS[window.PIC](); await Promise.all(jobs); s.traverse((o) => { o.fit && o.fit(); /* silver goes to graphite in a dark room */ if (s.environment === DARK && o.isMesh && o.material.metalness === 1 && o.material.color.b > 0.5) { o.material.color.set(0x5c5d62); o.material.envMapIntensity = 0.22; } }); const a = l.at;
    const sc = { v, f(t, i, n) { const q = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * l.wide; l.position.set(a[0] + Math.cos(q) * r, a[1], a[2] + Math.sin(q) * r); } };
    const keep = c.position.clone(), f = sc.f; window.eye = keep; window.LOOK = v.look; sc.f = (t, i, n) => { c.position.copy(keep); f(t, i, n); }; window.draw = (n) => { expose(sc, 0, n, 0, 0); finish({ seed: 3 }); }; }
window.ok = true;
