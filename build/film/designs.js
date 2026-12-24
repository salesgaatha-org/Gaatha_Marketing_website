/* The reel's static designs: one lands on every beat, then the pile opens into a wall of them. */
import { T, P, mix, E, kf, shot, backdrop, pcard, pic } from './kit.js';
import { B } from './hook.js';
/* the first four are the ones that land one by one; the rest fill the wall */
const PILE = ['kitcoz-4', 'cds-3', 'newrave-1', 'charliee-4'], WALL = ['cds-5', 'kitcoz-3', 'gipack-4', 'charliee-1', 'cds-7', 'newrave-7', 'kitcoz-1', 'cds-2', 'charliee-5', 'newrave-5', 'cds-6', 'kitcoz-5', 'gipack-1', 'charliee-2', 'newrave-2', 'cds-1', 'kitcoz-2', 'newrave-4', 'cds-4', 'gipack-3', 'newrave-3', 'cds-8', 'gipack-2'];
export const s10 = (() => {
    const v = shot(30), { s, c } = v; backdrop(s, 0xffe6b0, 0xf0ad3e, 0.5, 0.55); const wall = new T.Group(); s.add(wall);
    const MID = [[0, 0], [1, 0], [-1, 0], [0, 1]], slots = []; for (let y = -3; y <= 3; y++) for (let x = -2; x <= 2; x++) if (!MID.some((m) => m[0] == x && m[1] == y)) slots.push([x, y]); slots.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    const names = [...PILE, ...slots.map((q, i) => WALL[i % WALL.length])], pics = {}, W0 = 2.1, BIG = 5.7, LAND = [-9, 1, 2, 3].map((b) => b * B + 0.3), OPEN = 4 * B + 0.3;
    const cards = names.map((n, i) => { const src = pics[n] = pics[n] || pic(`/posts/${n}.webp`), g = pcard(src); wall.add(g); return { g, src, i, pile: i < 4, at: i < 4 ? MID[i] : slots[i - 4] }; });
    return { v, f(t) {
        const op = E.io5(P(t, OPEN - 0.42, OPEN + 0.55)); wall.rotation.set(-0.34 * op, 0.3 * op, 0.15 * op);
        cards.forEach((q) => {
            const [x, y] = q.at, far = Math.hypot(x, y), drift = (x % 2 ? -1 : 1) * (t - OPEN) * 0.42 * P(t, OPEN - 0.2, OPEN + 0.8), gx = x * 2.3, gy = -y * 2.83 + (x % 2 ? 1.1 : 0) + drift; q.g.u.r.value = 0.13;
            if (q.pile) { const p = P(t, LAND[q.i] - 0.05, LAND[q.i] + 0.2), e = E.o(p), w = mix(BIG, W0, op), tilt = [0.0, 0.05, -0.045, 0.03][q.i]; q.g.visible = p > 0; q.g.fit(w, w / q.src.ratio); q.g.scale.setScalar(mix(1.5, 1, e)); q.g.position.set(mix([0, 0.12, -0.14, 0.05][q.i], gx, op), mix(0.1 - q.i * 0.06, gy, op), q.i * 0.09 * (1 - op)); q.g.rotation.z = tilt * (1 - op) + (1 - e) * (q.i % 2 ? 0.16 : -0.16); q.g.u.o.value = Math.min(1, p * 3); q.g.sh.material.opacity = 0.34 * e; q.g.renderOrder = 10 + q.i * 2; q.g.children.forEach((m, j) => { m.renderOrder = 10 + q.i * 2 + j; }); return; }
            const p = E.o(P(t, OPEN - 0.3 + far * 0.055, OPEN + 0.65 + far * 0.055)); q.g.visible = p > 0.002; q.g.fit(W0, W0 / q.src.ratio); q.g.position.set(gx * mix(0.3, 1, p), gy * mix(0.3, 1, p), (1 - p) * -7); q.g.rotation.z = 0; q.g.u.o.value = Math.min(1, p * 2.5); q.g.sh.material.opacity = 0.3 * p; });
        c.position.set(...kf(t, [[0, [0, 0, 24.6]], [OPEN - 0.3, [0, 0, 23.4]], [OPEN + 0.7, [0.2, 0, 26]], [OPEN + 2.4, [-0.3, 0.3, 24.2]]], 's')); v.look.set(0, 0, 0); v.lens = 0.04; } };
})();
