import { T, W, H, P, E, mix, R, pend, jobs, expose, finish, toPx } from './kit.js';
import { s1, s2 } from './opening.js';
import { s3, s4, s5 } from './devices.js';
import { s6, s7, s8, s9 } from './work.js';
const FPS = 30, SH = 0.55 / FPS;
/* scene, start, end */
const LINE = [[s1, 0, 5.95], [s2, 5.3, 8.95], [s3, 8.3, 12.75], [s4, 12.1, 19.05], [s5, 18.4, 24.0], [s6, 23.4, 29.05], [s7, 28.4, 34.55], [s8, 34.0, 37.85], [s9, 37.2, 42.1]];
const px = (v, p) => { v.c.up.copy(v.up); v.c.lookAt(v.look); v.c.updateMatrixWorld(); v.c.updateProjectionMatrix(); return toPx(p, v.c); };
/* cuts: how one scene hands over to the next */
const CUT = [
    { a: 5.3, b: 5.95, go(p, t) { const q = s1.v.tile.b, e = E.io(p); s1.f(t); const [x0, y0] = px(s1.v, new T.Vector3(q.x - q.w / 2, q.y + q.h / 2, 0)), [x1, y1] = px(s1.v, new T.Vector3(q.x + q.w / 2, q.y - q.h / 2, 0)); return { rect: [mix(x0, 0, e), mix(y0, 0, e), mix(x1 - x0, W, e), mix(y1 - y0, H, e)], rad: mix((x1 - x0) * 0.24, 0, E.i(e)), fade: E.s(P(p, 0, 0.22)) }; } },
    /* the line opens like a blind */
    { a: 8.35, b: 8.95, go(p, t) { s2.f(t); const y = px(s2.v, new T.Vector3(0, 0.055, s2.v.logoZ))[1], e = E.io5(p), h = mix(5, H, e); return { rect: [0, mix(y - 2.5, 0, e), W, h], rad: 0 }; } },
    /* a sheet slides up; what was there steps back */
    { a: 12.1, b: 12.75, go(p) { const e = E.o(p); return { rect: [0, mix(H, 0, e), W, H], rad: mix(70, 0, E.i(p)), back: mix(1, 0.9, e), dim: 0.5 * e }; } },
    /* a phone-shaped window grows out of the middle */
    { a: 18.4, b: 19.0, go(p) { const e = E.io5(p), w = mix(30, W, e), h = mix(63, H, E.io5(P(p, 0, 0.92))); return { rect: [(W - w) / 2, (H - h) / 2 + (1 - e) * 60, w, h], rad: mix(60, 0, E.i(p)), fade: E.s(P(p, 0, 0.12)) }; } },
    { a: 23.4, b: 24.0, go(p) { const e = E.o(p); return { rect: [0, mix(H, 0, e), W, H], rad: mix(70, 0, E.i(p)), back: mix(1, 0.9, e), dim: 0.5 * e }; } },
    /* the card in the middle grows to fill the frame */
    { a: 28.4, b: 29.05, go(p, t) { const e = E.io5(p); s6.f(t); const h = s6.v.HT / 2, w = h * 9 / 16, [x0, y0] = px(s6.v, new T.Vector3(-w, h, 0)), [x1, y1] = px(s6.v, new T.Vector3(w, -h, 0)); return { rect: [mix(x0, 0, e), mix(y0, 0, e), mix(x1 - x0, W, e), mix(y1 - y0, H, e)], rad: mix(56, 0, E.i(e)), fade: E.s(P(p, 0, 0.3)) }; } },
    /* the last page becomes the next room */
    { a: 34.0, b: 34.55, go(p, t) { const e = E.io5(p); s7.f(t); const b = s7.v.bk, a = [[0.2, 1.72], [2.15, -1.7]].map(([x, y]) => px(s7.v, b.localToWorld(new T.Vector3(x, y, 0.05)))); return { rect: [mix(a[0][0], 0, e), mix(a[0][1], 0, e), mix(a[1][0] - a[0][0], W, e), mix(a[1][1] - a[0][1], H, e)], rad: mix(26, 0, E.i(e)), fade: E.s(P(p, 0, 0.3)) }; } },
    { a: 37.2, b: 37.85, go(p) { const e = E.io5(p), h = mix(4, H, e); return { rect: [0, (H - h) / 2, W, h], rad: 0, fade: E.s(P(p, 0, 0.1)) }; } } ];
window.DUR = LINE[LINE.length - 1][2];
/* how many pictures to average: more where things move fast or the lens is wide open */
const FAST = [[0, 2.3, 24], [2.7, 4.0, 28], [5.3, 7.2, 26], [8.35, 8.95, 20], [9.7, 10.4, 24], [12.1, 13.8, 22], [14.5, 15.5, 32], [16.4, 17.4, 32], [18.4, 19.8, 28], [20.1, 21.7, 28], [23.4, 24.8, 24], [24.9, 26.1, 28], [26.3, 27.6, 30], [28.4, 29.05, 24]];
const need = (t) => FAST.reduce((n, [a, b, k]) => t >= a && t < b ? Math.max(n, k) : n, 14);
window.seek = async (t, n = need(t)) => {
    const on = LINE.map((l, i) => i).filter((i) => t >= LINE[i][1] && t < LINE[i][2]); const i = on[0] ?? LINE.length - 1; pend.length = 0;
    for (const k of on) { const [s, a] = LINE[k]; s.media && s.media(t - a); } if (pend.length) await Promise.all(pend); for (const k of on) LINE[k][0].after && LINE[k][0].after(t - LINE[k][1]);
    expose(LINE[i][0], t - LINE[i][1], n, 0, SH); let o = { seed: Math.round(t * 30) };
    if (on.length > 1) { const j = on[1]; expose(LINE[j][0], t - LINE[j][1], n, 1, SH); const c = CUT[i]; Object.assign(o, c.go(P(t, c.a, c.b), t - LINE[i][1], t - LINE[j][1])); }
    finish(o); const b = new Uint8Array(4); R.getContext().readPixels(0, 0, 1, 1, 6408, 5121, b);
};
await Promise.all(jobs); window.ok = 1;
