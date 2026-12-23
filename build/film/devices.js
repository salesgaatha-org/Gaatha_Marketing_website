/* 3 · your brand's story, on a wheel.  4 · the laptop.  5 · the phones. */
import { T, TAU, W, H, cl, P, mix, E, kf, C, DARK, LIGHT, gold, std, flat, rr, slab, card, wire, archPts, tex, txt, reel, site, screen, shade, backdrop, shot, mark } from './kit.js';

const s3 = (() => {
    const v = shot(26), { s, c } = v; backdrop(s, 0x1c1712, 0x08090b, 0.5, 0.5);
    const words = ['Your', 'brand’s', 'story'].map((w) => txt(w, { size: 1.08, fill: ['#ffffff', '#e9e3d6'], stretch: 'semi-expanded' })), sp = 0.33, tot = words.reduce((a, w) => a + w.w, 0) + sp * 2, line = new T.Group(); let x = -tot / 2; words.forEach((w) => { w.position.x = w._x = x + w.w / 2; x += w.w + sp; line.add(w); }); s.add(line);
    const WD = ['Told.', 'Sold.', 'Scrolled.'], pool = []; for (let i = 0; i < 9; i++) { const g = txt(WD[i % 3], { size: 2.25, fill: ['#FFD98C', '#F5A31C', '#D9821A'], stretch: 'semi-expanded', ls: -0.045 }); s.add(g); pool.push(g); }
    const rules = [1, -1].map((k) => { const m = new T.Mesh(new T.PlaneGeometry(1, 0.012), flat({ color: 0xf0a024, transparent: true })); s.add(m); m._k = k; return m; });
    const Rd = 3.6, step = 0.7;
    return { v, f(t) {
        const up = E.io(P(t, 1.3, 2.0)), out = E.i(P(t, 3.95, 4.6)); line.position.y = mix(0, 2.35, up) + out * 3; line.scale.setScalar(mix(1, 0.7, up));
        words.forEach((w, i) => { const p = E.o(P(t, 0.42 + i * 0.13, 1.3 + i * 0.13)); w.soft(1 - p, p * (1 - out)); w.position.y = -(1 - p) * 0.5; w.position.z = -(1 - p) * 0.6; });
        /* the wheel turns one word at a time, then lets go */
        const a = kf(t, [[1.35, -1], [2.05, 0], [2.4, 0], [2.95, 1], [3.25, 1], [3.8, 2], [4.0, 2], [4.75, 12, 'i']], 'io'), on = E.o(P(t, 1.45, 2.0)), n0 = Math.round(a); pool.forEach((g) => { g.visible = false; });
        for (let k = n0 - 2; k <= n0 + 2; k++) { if (k < 0) continue; const th = (k - a) * step, g = pool[((k % 9) + 9) % 9], cs = Math.cos(th); if (cs < 0.1) continue; g.visible = true; g.position.set(0, -0.75 + Math.sin(th) * -Rd, (cs - 1) * Rd); g.rotation.x = th; const act = cl(1 - Math.abs(k - a) * 1.7); g.soft(cl((1 - act) * 0.22), on * Math.max(act, 0.15 * (k > a ? 1 : cl(1 - (a - k) * 1.05))) * cl(cs * 1.5)); }
        rules.forEach((m) => { const p = E.io(P(t, 1.5, 2.3)); m.scale.x = p * 13; m.position.set(0, -0.75 + m._k * 1.42, 0.01); m.material.opacity = 0.75 * (1 - out); });
        c.position.set(Math.sin(t * 0.6) * 0.25, 0.1, mix(13.6, 12.7, t / 4.6)); v.look.set(0, 0.1, 0); v.lens = 0.02; } };
})();

/* --------------------------------------------------------------- the laptop */
export function laptop(src) {
    const g = new T.Group(), alu = std(0xf0efee, 0.3, 1, { envMapIntensity: 1.12 }), dk = std(0x111215, 0.55, 0), base = new T.Mesh(slab(3.3, 2.24, 0.16, 0.085, 0.022), alu); base.rotation.x = -Math.PI / 2; base.position.y = 0.085; base.castShadow = base.receiveShadow = true; g.add(base);
    const well = new T.Mesh(card(2.92, 1.12, 0.05), dk); well.rotation.x = -Math.PI / 2; well.position.set(0, 0.0862, -0.4); g.add(well); const pad = new T.Mesh(card(1.24, 0.72, 0.05), std(0xbfc0c4, 0.3, 1)); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.0864, 0.63); g.add(pad);
    const kg = slab(0.176, 0.176, 0.03, 0.02, 0.005, 3), keys = new T.InstancedMesh(kg, std(0x1c1d22, 0.5, 0), 74), m4 = new T.Matrix4().makeRotationX(-Math.PI / 2); let n = 0; for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) { m4.setPosition((k - 6.5) * 0.2035, 0.1, -0.84 + r * 0.2); keys.setMatrixAt(n++, m4); } for (; n < 74; n++) { m4.setPosition((n - 71.5) * 0.7, 0.1, 0.12 - 0.08 * 0); keys.setMatrixAt(n, m4); } g.add(keys);
    const lid = new T.Group(); lid.position.set(0, 0.095, -1.1); const back = new T.Mesh(slab(3.3, 2.14, 0.15, 0.05, 0.015), alu); back.position.set(0, 1.07, 0); back.castShadow = true; lid.add(back); const bez = new T.Mesh(card(3.25, 2.09, 0.13), std(0x08090a, 0.25)); bez.position.set(0, 1.07, 0.0015); lid.add(bez);
    const mat = screen(src), scr = new T.Mesh(card(3.1, 1.94, 0.07), mat); scr.position.set(0, 1.085, 0.003); lid.add(scr); const cam = new T.Mesh(new T.CircleGeometry(0.012, 16), flat({ color: 0x1b2430 })); cam.position.set(0, 2.085, 0.003); lid.add(cam);
    const em = wire(archPts(0.13, 0.19, 0.15), 0.009, gold({ roughness: 0.25 })); em.position.set(0, 1.05, -0.052); lid.add(em); g.add(lid); g.lid = lid; g.mat = mat; return g; }
const LAPS = [['charliee-d', 'Charliee', 'Shopify store', '#D11F2A', [0xfdf3ea, 0xf3dfcf], [0, 0.4, 0.86, 1.42]], ['japaate-d', 'Japaate', 'SaaS platform', '#6A431F', [0xf7f0e6, 0xe6d8c4], [0, 0.49, 1.04, 1.2]], ['kitcoz-d', 'Kitcoz', 'D2C store', '#0B6B6D', [0xeff9f7, 0xcfe8e5], [0.54, 1.06, 1.62, 2.2]]];
export const steps = (y, t, d) => { let q = y[0]; for (let i = 1; i < y.length; i++) q = mix(q, y[i], E.io5(P(t, (i - 1) * d, (i - 1) * d + d * 0.86))); return q; };
const s4 = (() => {
    const v = shot(27), { s, c } = v; s.environment = LIGHT; s.environmentIntensity = 0.95; const bd = backdrop(s, ...LAPS[0][4], 0.5, 0.45);
    const L = LAPS.map((l) => site(l[0])), lp = laptop(L[0]); s.add(lp); const sun = new T.DirectionalLight(0xffffff, 1.1); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 }); sun.shadow.bias = -0.001; s.add(sun, sun.target);
    const fl = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.2 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl); const sh = shade(0.32); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.003; sh.size(3.5, 2.4, 1); s.add(sh);
    const nm = LAPS.map((l) => { const g = txt(l[1], { size: 1.6, fill: l[3], ls: -0.05 }); g.position.set(0, 2.62, -2.2); s.add(g); const k = txt(l[2], { font: 'Han', weight: 600, size: 0.2, fill: l[3], ls: -0.01 }); k.position.set(0, 3.86, -2.2); s.add(k); return [g, k]; });
    const AT = [0.75, 2.85, 4.75], mk = mark(v, 'रूप', 'Form');
    return { v, f(t, i = 0) {
        const an = i * 2.4; sun.position.set(-3 + Math.cos(an) * 0.6, 7 + Math.sin(an) * 0.6, 3.4);
        const sw = [1, 2].map((k) => P(t, AT[k] - 0.42, AT[k] + 0.5)), cur = t > AT[2] ? 2 : t > AT[1] ? 1 : 0; lp.mat.uniforms.map.value = L[cur].tex; lp.mat.src = L[cur]; lp.mat.scroll(3.1 / 1.94, steps(LAPS[cur][5], t - AT[cur] - (cur ? 0.35 : 0.75), 0.6) / 1);
        const p1 = E.s(P(t, AT[1] - 0.3, AT[1] + 0.4)), p2 = E.s(P(t, AT[2] - 0.3, AT[2] + 0.4)); p2 > 0 ? bd.lerp(LAPS[1][4], LAPS[2][4], p2) : bd.lerp(LAPS[0][4], LAPS[1][4], p1);
        /* the lid opens, then the whole machine turns once for every new site */
        const op = E.io(P(t, 0.12, 1.35)); lp.lid.rotation.x = mix(1.558, -0.22, op); lp.mat.uniforms.dim.value = mix(0, 1, E.s(P(t, 0.55, 1.15))); lp.rotation.y = mix(-0.5, 0, E.io(P(t, 0, 1.7))) - TAU * E.io5(sw[0]) - TAU * E.io5(sw[1]) + 0.07 * Math.sin(t * 0.9); lp.position.y = 0.12 * Math.sin(Math.PI * E.io(sw[0])) + 0.12 * Math.sin(Math.PI * E.io(sw[1])); sh.material.opacity = 0.34 - lp.position.y; sh.rotation.z = lp.rotation.y;
        nm.forEach((g, k) => { const a = AT[k] + (k ? 0.08 : 0.35), b = AT[k + 1] ? AT[k + 1] - 0.4 : 99, p = E.o(P(t, a, a + 0.8)), q = E.i(P(t, b, b + 0.4)); g.forEach((m, j) => { m.soft(Math.max(1 - p, q), p * (1 - q)); m.position.y = (j ? 3.6 : 2.42) - (1 - p) * 0.55 + q * 0.4; }); });
        const pos = kf(t, [[0, [-2.7, 1.15, 5.6]], [1.7, [0, 1.95, 8.9]], [2.7, [0.35, 1.95, 8.6]], [3.7, [-0.7, 1.9, 8.5]], [4.6, [-0.9, 1.9, 8.3]], [5.6, [0.3, 1.9, 8.6]], [6.7, [0, 1.8, 8.2]]]); c.position.set(...pos); v.look.set(...kf(t, [[0, [0, 0.45, 0]], [1.7, [0, 1.5, 0]], [6.7, [0, 1.48, 0]]])); v.lens = kf(t, [[0, 0.07], [1.7, 0.035]]); v.focus = new T.Vector3(0, 0.9, 0.4); mk(t, 1.1, 6.2); } };
})();

/* --------------------------------------------------------------- the phones */
const PW = 0.76, PH = 1.6, body = slab(PW, PH, 0.13, 0.085, 0.02, 8), glass = card(PW - 0.022, PH - 0.022, 0.12, 8), face = card(PW - 0.066, PH - 0.066, 0.1, 8), isl = card(0.2, 0.052, 0.026, 6), tit = std(0x6e6a64, 0.3, 1), blk = std(0x050506, 0.12, 0, { clearcoat: 1 });
export function phone(src, full) { const g = new T.Group(), b = new T.Mesh(body, tit), k = new T.Mesh(glass, blk), m = screen(src), f = new T.Mesh(face, m), i = new T.Mesh(isl, flat({ color: 0x000000 })); k.position.z = 0.001; f.position.z = 0.002; i.position.set(0, PH / 2 - 0.085, 0.003); g.add(b, k, f, i); g.mat = m;
    if (full) { const bk = new T.Mesh(card(PW - 0.03, PH - 0.03, 0.115), std(0x1b1a19, 0.42, 0.3, { clearcoat: 0.5 })); bk.rotation.y = Math.PI; bk.position.z = -0.0862; g.add(bk); const cb = new T.Mesh(slab(0.62, 0.2, 0.1, 0.03, 0.01), tit); cb.rotation.y = Math.PI; cb.position.set(0, 0.6, -0.085 + 0.0); cb.position.z = -0.115; g.add(cb); [-0.2, 0, 0.2].forEach((x) => { const l = new T.Mesh(new T.CylinderGeometry(0.068, 0.068, 0.02, 32), blk); l.rotation.x = Math.PI / 2; l.position.set(x, 0.6, -0.122); g.add(l); const r = wire(Array.from({ length: 32 }, (_, i) => [Math.cos(i / 32 * TAU) * 0.07, Math.sin(i / 32 * TAU) * 0.07]), 0.005, tit, true); r.position.set(x, 0.6, -0.132); g.add(r); });
        const em = wire(archPts(0.1, 0.15, 0.12), 0.007, gold()); em.position.set(0, -0.08, -0.089); g.add(em); [[1, 0.25, 0.24], [-1, 0.32, 0.12], [-1, 0.14, 0.12]].forEach(([k, y, h]) => { const q = new T.Mesh(new T.BoxGeometry(0.012, h, 0.03), tit); q.position.set(k * (PW / 2 + 0.003), y, -0.042); g.add(q); }); } return g; }
const s5 = (() => {
    const v = shot(27), { s, c } = v; s.environment = DARK; s.environmentIntensity = 1.15; backdrop(s, 0x2a2119, 0x0a0a0c, 0.5, 0.52); const wall = new T.Group(); s.add(wall);
    const CON = [['s', 'newrave-m'], ['r', '24'], ['s', 'charliee-m'], ['r', '17'], ['s', 'colortek-m'], ['r', '03'], ['s', 'spectrapack-m'], ['r', '28'], ['r', '11'], ['s', 'kitcoz-m'], ['r', '02'], ['s', 'manovruti-m'], ['r', '21'], ['s', 'japaate-m'], ['r', '06'], ['s', 'primewires-m'], ['r', '18'], ['s', 'gipacktech-m'], ['r', '07'], ['s', 'nitsoverseas-m'], ['r', '05'], ['r', '13'], ['s', 'newrave-m'], ['r', '19'], ['r', '22'], ['s', 'charliee-m'], ['r', '09'], ['s', 'kitcoz-m']];
    const ph = []; let q = 0; for (let x = -4; x <= 4; x++) for (let y = -2; y <= 2; y++) { const mid = !x && !y, m = mid ? ['r', '04'] : CON[(q++ * 5 + 3) % CON.length], src = m[0] == 'r' ? reel(m[1]) : site(m[1]), g = phone(src, mid); wall.add(g); ph.push({ g, x, y, m, src, mid, off: x + y * 1.3 + 4 }); }
    const hero = ph.find((o) => o.mid), mk = mark(v, 'गति', 'Motion', '#EFE7D8'); const A = (PW - 0.066) / (PH - 0.066); v.hero = hero; v.size = [PW, PH];
    return { v, media(t) { ph.forEach((o) => { if (o.m[0] == 'r' && (o.mid || t > 1.5)) o.src.at(t + (o.mid ? 0 : +o.m[1] * 0.37)); }); }, f(t) {
        const pull = E.io(P(t, 1.75, 3.05)), sp = E.o(P(t, 0, 2.2)); s.environmentRotation.set(0, mix(-1.2, 0.2, E.s(P(t, 0, 2))) + t * 0.04, 0);
        wall.rotation.set(-0.42 * pull, 0.36 * pull, 0.2 * pull); ph.forEach((o) => { const drift = (o.x % 2 ? -1 : 1) * (t - 1.75) * 0.2 * P(t, 1.75, 2.6), d = Math.hypot(o.x, o.y), p = o.mid ? 1 : E.o(P(t, 1.7 + d * 0.07, 3.0 + d * 0.07)); o.g.visible = o.mid || p > 0.001; if (!o.g.visible) return; let y = -o.y * 1.8 + (o.x % 2 ? 0.55 : 0) + drift; o.g.position.set(o.x * 0.96, mix(y * 1.7, y, p), o.mid ? 0 : (1 - p) * 4.5); if (!o.mid) o.g.rotation.set((1 - p) * -0.7, (1 - p) * 0.9 * Math.sign(o.x || 1), 0);
            if (o.m[0] == 'r') o.g.mat.cover(A); else o.g.mat.scroll(A, steps([0.0, 0.95, 1.9, 2.7], t - 2.3 - Math.abs(o.x) * 0.1, 0.95) + (o.y + 2) * 0.42); o.g.mat.uniforms.dim.value = o.mid ? 1 : p; });
        hero.g.rotation.set(mix(0.16, 0, sp), mix(-3.75, 0, sp) + 0.1 * Math.sin(t * 1.3) * (1 - pull), mix(-0.22, 0, sp)); hero.g.mat.uniforms.dim.value = E.s(P(t, 0.35, 1.0));
        c.position.set(...kf(t, [[0, [0.15, 0.1, 3.2]], [1.7, [0, 0, 4.15]], [3.1, [0.1, -0.1, 9.6]], [5.7, [-0.5, 0.35, 8.6]]])); v.look.set(...kf(t, [[1.7, [0, 0, 0]], [3.1, [0, 0, 0]], [5.7, [-0.3, 0.12, 0]]])); v.lens = kf(t, [[0, 0.05], [1.7, 0.02], [3.1, 0.075]]); v.focus = new T.Vector3(0, 0, 0.05); mk(t, 0.6, 2.15); } };
})();
export { s3, s4, s5 };
