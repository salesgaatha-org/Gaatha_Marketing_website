/* 4 · the laptop.  5 · the phones. */
import { T, TAU, P, mix, E, kf, DARK, LIGHT, tex, txt, reel, site, shade, backdrop, shot, mark } from './kit.js';
import { PW, PH, laptop, phone } from './models.js';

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
export { s4, s5 };
