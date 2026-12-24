import { T, V, W, H, P, E, mix, R, pend, jobs, expose, finish, toPx } from './kit.js';
import { s0, s1, OPEN, part } from './opening.js';
import { B, s0 as hook, still } from './hook.js';
import { s4, s5 } from './devices.js';
import { s6, s7, s8 } from './work.js';
const { s10 } = V ? await import('./designs.js') : {};
import { s9 } from './ending.js';
const FPS = 30, SH = 0.55 / FPS;
const px = (v, p) => { v.c.up.copy(v.up); v.c.lookAt(v.look); v.c.updateMatrixWorld(); v.c.updateProjectionMatrix(); return toPx(p, v.c); };
const opens = (y) => (p) => { const [a, b] = part(p, y()); return { rect: [0, a, W, b - a], rad: 0 }; };
/* The running order. len: how long a scene lasts. cut: how it hands over to the next one (d seconds, the two overlap).
   fast: [from, to, pictures to average] where things move fast or the lens is wide open. */
const SEQ = [
    ...(V ? [{ s: hook, fast: [[0, 4, 16]], d: 0.15, cut: (p) => ({ rect: [0, 0, W, H], rad: 0, fade: p }) }] : []),
    { s: s1, len: OPEN[1], fast: [[1.9, 3.1, 22]], d: OPEN[1] - OPEN[0], cut(p, t) { s1.f(t); return opens(() => s1.v.line())(p); } },
    /* a phone-shaped window grows out of the middle */
    { s: s4, len: s4.len, fast: [[0, 0.9, 22], ...s4.turns.map((t) => [t - 0.42, t + 0.55, 32])], d: 0.6, cut(p) { const e = E.io5(p), w = mix(30, W, e), h = mix(63, H, E.io5(P(p, 0, 0.92))); return { rect: [(W - w) / 2, (H - h) / 2 + (1 - e) * 60, w, h], rad: mix(60, 0, E.i(p)), fade: E.s(P(p, 0, 0.12)) }; } },
    { s: s5, len: 5.6, fast: [[0, 1.4, 28], [1.7, 3.3, 28], [5, 5.6, 24]], d: 0.6, cut(p) { const e = E.o(p); return { rect: [0, mix(H, 0, e), W, H], rad: mix(70, 0, E.i(p)), back: mix(1, 0.9, e), dim: 0.5 * e }; } },
    /* the card in the middle grows to fill the frame */
    { s: s6, len: 5.65, fast: [[0, 1.4, 24], [1.5, 2.7, 28], [2.9, 4.2, 30], [5, 5.65, 24]], d: 0.65, cut(p, t) { const e = E.io5(p); s6.f(t); const h = s6.v.HT / 2, w = h * 9 / 16, [x0, y0] = px(s6.v, new T.Vector3(-w, h, 0)), [x1, y1] = px(s6.v, new T.Vector3(w, -h, 0)); return { rect: [mix(x0, 0, e), mix(y0, 0, e), mix(x1 - x0, W, e), mix(y1 - y0, H, e)], rad: mix(56, 0, E.i(e)), fade: E.s(P(p, 0, 0.3)) }; } },
    /* the designs, in the reel only; the book pushes them aside */
    ...(V ? [{ s: s10, fast: [[0, 2.9, 24], [4, 5, 22]], d: 0.6, cut(p) { const e = E.o(p); return { rect: [mix(W, 0, e), 0, W, H], rad: mix(70, 0, E.i(p)), back: mix(1, 0.9, e), dim: 0.5 * e }; } }] : []),
    /* the last page becomes the next room */
    { s: s7, len: 6.15, fast: [], d: 0.55, cut(p, t) { const e = E.io5(p); s7.f(t); const b = s7.v.bk, a = [[0.2, 1.72], [2.15, -1.7]].map(([x, y]) => px(s7.v, b.localToWorld(new T.Vector3(x, y, 0.05)))); return { rect: [mix(a[0][0], 0, e), mix(a[0][1], 0, e), mix(a[1][0] - a[0][0], W, e), mix(a[1][1] - a[0][1], H, e)], rad: mix(26, 0, E.i(e)), fade: E.s(P(p, 0, 0.3)) }; } },
    /* the picture closes to a line, and the line is light */
    { s: s8, len: 3.85, fast: [[3.2, 3.85, 24]], d: 0.65, cut(p) { const e = E.io5(p), h = mix(H, 3, e); return { rect: [0, (H - h) / 2, W, h], rad: 0, fade: 1 - E.s(P(p, 0.86, 1)), swap: 1 }; } },
    /* and the line opens on the room the film starts in */
    { s: s9, len: s9.len, fast: [[0, 2.7, 24], [s9.len - 1.3, s9.len, 20]], d: 0.65, cut(p, t) { s9.f(t); return opens(() => px(s9.v, new T.Vector3(0, 0, -0.03))[1])(p); } },
    { s: V ? still : s0, len: 0.65 }];
if (V) {
    /* The reel is cut to music.py. Each scene: the beat its cut lands on, and how much faster it runs to fit its beats. */
    const ON = [[0], [13 - 2.3 / B, 1], [13, 1], [52, 1.067], [62, 1.067], [72, 1], [80, 1.195], [90, 1.138], [96, 1], [108]], lead = [0, 0, 0.15, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.65];
    SEQ.forEach((q, i) => { q.a = ON[i][0] * B - lead[i]; q.rate = ON[i][1] || 1; if (i) SEQ[i - 1].b = q.a + SEQ[i - 1].d; q.b = q.a + 0.65; });
} else SEQ.forEach((q, i) => { const p = SEQ[i - 1]; q.a = p ? p.b - p.d : 0; q.b = q.a + q.len; });
const loc = (q, t) => (t - q.a) * (q.rate || 1);
window.DUR = Math.round(SEQ[SEQ.length - 1].b * FPS) / FPS; window.PLAN = SEQ.map((q) => [q.a, q.b]);
const need = (q, t) => (q.fast || []).reduce((n, [a, b, k]) => t >= a && t < b ? Math.max(n, k) : n, 14);
window.seek = async (t, n) => {
    const on = SEQ.filter((q) => t >= q.a && t < q.b); if (!on.length) on.push(SEQ[SEQ.length - 1]); n = n || Math.max(...on.map((q) => need(q, loc(q, t)))); pend.length = 0;
    for (const q of on) q.s.media && q.s.media(loc(q, t)); if (pend.length) await Promise.all(pend); for (const q of on) q.s.after && q.s.after(loc(q, t));
    const [A, Z] = on; expose(A.s, loc(A, t), n, 0, SH); const o = { seed: Math.round(t * 30) };
    if (Z) { expose(Z.s, loc(Z, t), n, 1, SH); Object.assign(o, A.cut(P(t, Z.a, A.b), loc(A, t))); }
    finish(o); const b = new Uint8Array(4); R.getContext().readPixels(0, 0, 1, 1, 6408, 5121, b);
};
await Promise.all(jobs); window.ok = 1;
