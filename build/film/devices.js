/* 4 · the laptop.  5 · the phones. */
import { T, V, TAU, P, mix, E, kf, DARK, LIGHT, tex, txt, reel, site, shade, backdrop, shot, mark } from './kit.js';
import { B } from './hook.js';
import { PW, PH, laptop, phone } from './models.js';

/* capture, name, what it is, colour of the name, backdrop, where the page stops while it scrolls (in screen widths) */
const LAPS = [
    ['charliee', 'Charliee', 'Shopify store', '#D11F2A', [0xfdf3ea, 0xf3dfcf], [0, 0.4, 0.86, 1.42]],
    ['japaate', 'Japaate', 'SaaS platform', '#6A431F', [0xf7f0e6, 0xe6d8c4], [0, 0.49, 1.04, 1.2]],
    ['kitcoz', 'Kitcoz', 'D2C store', '#0B6B6D', [0xeff9f7, 0xcfe8e5], [0.54, 1.06, 1.62, 2.2]],
    ['primewires', 'Prime Wires', 'Manufacturing website', '#221C6E', [0xf4f4fb, 0xd6d7ec], [0, 0.76, 0.86, 1.48]],
    ['colortek', 'Colortek', 'Coatings website', '#D9371F', [0xfdf3ec, 0xf4d9c8], [0, 0.555, 1.18, 1.805]],
    ['manovruti', 'Manovruti', 'Construction website', '#2A2723', [0xf5efe8, 0xdccdbd], [0, 0.625, 1.25, 1.875]],
    ...(V ? [['newrave', 'New Rave', 'Trading card shop', '#5A27D8', [0xf4f0ff, 0xd9cffb], [0, 0.57, 0.82, 1.24]],
        /* from here on they come twice as fast, and the last one is a page made of pages */
        ['nitsoverseas', 'Nits Overseas', 'Study-abroad website', '#0F4C7A', [0xeff6fb, 0xc9dfee], [0, 0.6, 0.6, 0.6]],
        ['gipacktech', 'GI PackTech', 'Packaging exporter', '#E2520F', [0xfdf4ed, 0xf6d9c4], [0, 0.6, 0.6, 0.6]],
        ['spectrapack', 'Spectra Pack', 'Packaging website', '#B3202A', [0xfbf3ef, 0xeccfc8], [0, 0.64, 0.64, 0.64]],
        ['many', 'and many more.', ' ', '#15161A', [0xffefc9, 0xf6c25c], [0, 0.42, 0.95, 1.3]]] : [])], QUICK = 7;
export const steps = (y, t, d) => { let q = y[0]; for (let i = 1; i < y.length; i++) q = mix(q, y[i], E.io5(P(t, (i - 1) * d, (i - 1) * d + d * 0.86))); return q; };
const s4 = (() => {
    const v = shot(27), { s, c } = v; s.environment = LIGHT; s.environmentIntensity = 0.95; const bd = backdrop(s, ...LAPS[0][4], 0.5, 0.45);
    const L = LAPS.map((l) => site(l[0] + '-d')), M = V && LAPS.map((l) => site(l[0] + '-m')), lp = laptop(L[0]); s.add(lp); const sun = new T.DirectionalLight(0xffffff, 1.1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); sun.shadow.bias = -0.001; s.add(sun, sun.target);
    const fl = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.2 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl); const sh = shade(0.32); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.003; sh.size(3.5, 2.4, 1); s.add(sh);
    /* the tall frame has room for the same site on a phone, standing in front */
    const ph = V && phone(M[0], 1), PS = 1.42, ps = V && shade(0.4), MA = (PW - 0.066) / (PH - 0.066); if (V) { ph.scale.setScalar(PS); ph.traverse((m) => { m.castShadow = m.isMesh; }); s.add(ph); ps.rotation.x = -Math.PI / 2; ps.position.y = 0.004; s.add(ps); }
    const nm = LAPS.map((l) => { const g = txt(l[1], { size: 1.6, fill: l[3], ls: -0.05 }), k = txt(l[2], { font: 'Han', weight: 600, size: V ? 0.25 : 0.2, fill: l[3], ls: -0.01 }), q = Math.min(1, (V ? 4.15 : 6.1) / g.w); g.scale.setScalar(q); g.top = 1.6 * 0.72 * q; g.position.z = k.position.z = -2.2; s.add(g, k); return [g, k]; });
    const N = LAPS.length, /* in the reel every turn lands on the first beat of a bar */ AT = LAPS.map((l, k) => !k ? 0.75 : V ? (k < QUICK ? 3 + 4 * k : 31 + 2 * (k - QUICK)) * B + 0.11 : 2.7 + (k - 1) * 1.8), len = V ? 39 * B + 0.45 : AT[N - 1] + 2.1, mk = mark(v, 'रूप', 'Form');
    return { v, len, turns: AT.slice(1), f(t, i = 0) {
        const an = i * 2.4; sun.position.set(-3 + Math.cos(an) * 0.6, 7 + Math.sin(an) * 0.6, 3.4);
        let cur = 0; AT.forEach((a, k) => { if (k && t > a) cur = k; }); const y = steps(LAPS[cur][5], t - AT[cur] - (cur >= QUICK ? 0.2 : cur ? 0.35 : 0.75), cur >= QUICK ? 0.42 : 0.52), sw = AT.slice(1).map((a, k) => k + 1 >= QUICK ? P(t, a - 0.3, a + 0.34) : P(t, a - 0.42, a + 0.5)), turn = sw.reduce((n, p) => n + E.io5(p), 0), hop = sw.reduce((n, p) => n + 0.12 * Math.sin(Math.PI * E.io(p)), 0);
        lp.mat.uniforms.map.value = L[cur].tex; lp.mat.src = L[cur]; lp.mat.scroll(3.1 / 1.94, y);
        const nx = Math.min(N - 1, AT.findIndex((a) => t < a + 0.4) < 0 ? N - 1 : AT.findIndex((a) => t < a + 0.4)), pv = Math.max(0, nx - 1); bd.lerp(LAPS[pv][4], LAPS[nx][4], E.s(P(t, AT[nx] - 0.3, AT[nx] + 0.4)));
        /* the lid opens, then the whole machine turns once for every new site */
        const op = E.io(P(t, 0.12, 1.35)), sway = 0.07 * Math.sin(t * 0.9); lp.lid.rotation.x = mix(1.558, -0.22, op); lp.mat.uniforms.dim.value = mix(0, 1, E.s(P(t, 0.55, 1.15))); lp.rotation.y = mix(-0.5, 0, E.io(P(t, 0, 1.7))) - TAU * turn + sway; lp.position.y = hop; sh.material.opacity = 0.34 - hop; sh.rotation.z = lp.rotation.y;
        if (V) { lp.position.x = sh.position.x = -0.24 * E.io(P(t, 0.4, 1.7)); const inn = E.o(P(t, 0.75, 1.75)); ph.visible = ps.visible = inn > 0.001; ph.mat.uniforms.map.value = M[cur].tex; ph.mat.src = M[cur]; ph.mat.scroll(MA, y * 1.5); ph.position.set(1.24 + (1 - inn) * 2.6, PH / 2 * PS + 0.02 + hop * 1.3, 2.05); ph.rotation.set(-0.05, -0.2 - (1 - inn) * 1.6 + TAU * turn - sway, 0); ps.size(PW * PS * 1.05, 0.3, 1.1); ps.position.set(ph.position.x, 0.004, 2.0); ps.material.opacity = 0.42 * inn - hop; }
        nm.forEach((g, k) => { const a = AT[k] + (k ? 0.08 : 0.35), nq = k + 1 >= QUICK ? 0.24 : 0.4, b = AT[k + 1] ? AT[k + 1] - nq : 99, p = E.o(P(t, k >= QUICK ? a - 0.1 : a, a + (k >= QUICK ? 0.3 : 0.8))), q = E.i(P(t, b, b + nq)); g.forEach((m, j) => { m.soft(Math.max(1 - p, q), p * (1 - q)); m.position.y = (V ? (j ? 3.9 + g[0].top : 3.5) : j ? 3.6 : 2.42) - (1 - p) * 0.55 + q * 0.4; }); });
        const go = kf(t, V ? [[0, [-3.4, 2.2, 9]], [1.7, [0, 4.3, 17.2]], [len, [0, 4.1, 16.2]]] : [[0, [-2.7, 1.15, 5.6]], [1.7, [0, 1.95, 8.9]], [len, [0, 1.85, 8.2]]]); c.position.set(go[0] + (V ? 0.45 : 0.6) * Math.sin((t - 1.7) * 0.85) * E.s(P(t, 1.7, 3)), go[1], go[2]); v.look.set(...kf(t, V ? [[0, [0, 0.6, 0]], [1.7, [0, 2.3, 0]]] : [[0, [0, 0.45, 0]], [1.7, [0, 1.5, 0]], [len, [0, 1.48, 0]]])); v.lens = kf(t, [[0, 0.07], [1.7, 0.035]]); v.focus = new T.Vector3(0, 0.9, V ? 0.9 : 0.4); mk(t, 1.1, len - 0.75); } };
})();

const s5 = (() => {
    const v = shot(27), { s, c } = v; s.environment = DARK; s.environmentIntensity = 1.15; backdrop(s, 0x2a2119, 0x0a0a0c, 0.5, 0.52); const wall = new T.Group(); s.add(wall);
    const CON = [['s', 'newrave-m'], ['r', '20'], ['s', 'charliee-m'], ['r', '17'], ['s', 'colortek-m'], ['r', '03'], ['s', 'spectrapack-m'], ['r', '23'], ['r', '11'], ['s', 'kitcoz-m'], ['r', '02'], ['s', 'manovruti-m'], ['r', '21'], ['s', 'japaate-m'], ['r', '29'], ['s', 'primewires-m'], ['r', '18'], ['s', 'gipacktech-m'], ['r', '07'], ['s', 'nitsoverseas-m'], ['r', '05'], ['r', '13'], ['s', 'newrave-m'], ['r', '19'], ['r', '22'], ['s', 'charliee-m'], ['r', '09'], ['s', 'kitcoz-m']];
    const ph = []; let q = 0; for (let x = -4; x <= 4; x++) for (let y = -2; y <= 2; y++) { const mid = !x && !y, m = mid ? ['r', '04'] : CON[(q++ * 5 + 3) % CON.length], src = m[0] == 'r' ? reel(m[1]) : site(m[1]), g = phone(src, mid); wall.add(g); ph.push({ g, x, y, m, src, mid, off: x + y * 1.3 + 4 }); }
    const hero = ph.find((o) => o.mid), mk = mark(v, 'गति', 'Motion', '#EFE7D8'); const A = (PW - 0.066) / (PH - 0.066); v.hero = hero; v.size = [PW, PH];
    return { v, media(t) { ph.forEach((o) => { if (o.m[0] == 'r' && (o.mid || t > 1.5)) o.src.at(t + (o.mid ? 0 : +o.m[1] * 0.37)); }); }, f(t) {
        const pull = E.io(P(t, 1.75, 3.05)), sp = E.o(P(t, 0, 2.2)); s.environmentRotation.set(0, mix(-1.2, 0.2, E.s(P(t, 0, 2))) + t * 0.04, 0);
        wall.rotation.set(-0.42 * pull, 0.36 * pull, 0.2 * pull); ph.forEach((o) => { const drift = (o.x % 2 ? -1 : 1) * (t - 1.75) * 0.2 * P(t, 1.75, 2.6), d = Math.hypot(o.x, o.y), p = o.mid ? 1 : E.o(P(t, 1.7 + d * 0.07, 3.0 + d * 0.07)); o.g.visible = o.mid || p > 0.001; if (!o.g.visible) return; let y = -o.y * 1.8 + (o.x % 2 ? 0.55 : 0) + drift; o.g.position.set(o.x * 0.96, mix(y * 1.7, y, p), o.mid ? 0 : (1 - p) * 4.5); if (!o.mid) o.g.rotation.set((1 - p) * -0.7, (1 - p) * 0.9 * Math.sign(o.x || 1), 0);
            if (o.m[0] == 'r') o.g.mat.cover(A); else o.g.mat.scroll(A, steps([0.0, 0.95, 1.9, 2.7], t - 2.3 - Math.abs(o.x) * 0.1, 0.95) + (o.y + 2) * 0.42); o.g.mat.uniforms.dim.value = o.mid ? 1 : p; });
        hero.g.rotation.set(mix(0.16, 0, sp), mix(-3.75, 0, sp) + 0.1 * Math.sin(t * 1.3) * (1 - pull), mix(-0.22, 0, sp)); hero.g.mat.uniforms.dim.value = E.s(P(t, 0.35, 1.0));
        c.position.set(...kf(t, [[0, [0.15, 0.1, 3.2]], [1.7, [0, 0, V ? 5.3 : 4.15]], [3.1, [0.1, -0.1, V ? 12.4 : 9.6]], [5.7, V ? [-0.35, 0.35, 11.2] : [-0.5, 0.35, 8.6]]])); v.look.set(...kf(t, [[1.7, [0, 0, 0]], [3.1, [0, 0, 0]], [5.7, [-0.3, 0.12, 0]]])); v.lens = kf(t, [[0, 0.05], [1.7, 0.02], [3.1, 0.075]]); v.focus = new T.Vector3(0, 0, 0.05); mk(t, V ? 1.15 : 0.6, V ? 2.3 : 2.15); } };
})();
export { s4, s5 };
