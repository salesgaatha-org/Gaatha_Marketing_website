import { T, W, H, P, E, mix, R, pend, jobs, expose, finish, toPx } from './kit.js';
import { s1, s2 } from './opening.js';
import { s3 } from './silk.js';
import { s4, s5 } from './devices.js';
import { s6, s7, s8 } from './work.js';
import { s9 } from './ending.js';
const FPS = 30, SH = 0.55 / FPS;
/* scene, start, end */
const LINE = [[s1, 0, 4.05], [s2, 2.5, 7.2], [s3, 6.35, 9.75], [s4, 9.2, 16.15], [s5, 15.5, 21.1], [s6, 20.5, 26.15], [s7, 25.5, 31.65], [s8, 31.1, 34.95], [s9, 34.3, 39.4]];
const px = (v, p) => { v.c.up.copy(v.up); v.c.lookAt(v.look); v.c.updateMatrixWorld(); v.c.updateProjectionMatrix(); return toPx(p, v.c); };
/* cuts: how one scene hands over to the next */
const CUT = [
    /* day breaks behind the word: the next scene is what shows through */
    { a: 2.5, b: 4.05, go: () => ({ over: 1 }) },
    /* the silk lies over what was there, then comes off what is next */
    { a: 6.35, b: 7.2, go: () => ({ over: 2 }) },
    { a: 9.2, b: 9.75, go: () => ({ over: 1 }) },
    /* a phone-shaped window grows out of the middle */
    { a: 15.5, b: 16.1, go(p) { const e = E.io5(p), w = mix(30, W, e), h = mix(63, H, E.io5(P(p, 0, 0.92))); return { rect: [(W - w) / 2, (H - h) / 2 + (1 - e) * 60, w, h], rad: mix(60, 0, E.i(p)), fade: E.s(P(p, 0, 0.12)) }; } },
    { a: 20.5, b: 21.1, go(p) { const e = E.o(p); return { rect: [0, mix(H, 0, e), W, H], rad: mix(70, 0, E.i(p)), back: mix(1, 0.9, e), dim: 0.5 * e }; } },
    /* the card in the middle grows to fill the frame */
    { a: 25.5, b: 26.15, go(p, t) { const e = E.io5(p); s6.f(t); const h = s6.v.HT / 2, w = h * 9 / 16, [x0, y0] = px(s6.v, new T.Vector3(-w, h, 0)), [x1, y1] = px(s6.v, new T.Vector3(w, -h, 0)); return { rect: [mix(x0, 0, e), mix(y0, 0, e), mix(x1 - x0, W, e), mix(y1 - y0, H, e)], rad: mix(56, 0, E.i(e)), fade: E.s(P(p, 0, 0.3)) }; } },
    /* the last page becomes the next room */
    { a: 31.1, b: 31.65, go(p, t) { const e = E.io5(p); s7.f(t); const b = s7.v.bk, a = [[0.2, 1.72], [2.15, -1.7]].map(([x, y]) => px(s7.v, b.localToWorld(new T.Vector3(x, y, 0.05)))); return { rect: [mix(a[0][0], 0, e), mix(a[0][1], 0, e), mix(a[1][0] - a[0][0], W, e), mix(a[1][1] - a[0][1], H, e)], rad: mix(26, 0, E.i(e)), fade: E.s(P(p, 0, 0.3)) }; } },
    /* the picture closes to a line, and the line is light */
    { a: 34.3, b: 34.95, go(p) { const e = E.io5(p), h = mix(H, 3, e); return { rect: [0, (H - h) / 2, W, h], rad: 0, fade: 1 - E.s(P(p, 0.86, 1)), swap: 1 }; } } ];
window.DUR = LINE[LINE.length - 1][2];
/* how many pictures to average: more where things move fast or the lens is wide open */
const FAST = [[0, 2.3, 24], [2.5, 4.1, 30], [6.4, 10, 22], [11.6, 12.6, 32], [13.5, 14.5, 32], [15.5, 16.9, 28], [17.2, 18.8, 28], [20.5, 21.9, 24], [22, 23.2, 28], [23.4, 24.7, 30], [25.5, 26.15, 24], [34.3, 37, 24], [38, 39.4, 20]];
const need = (t) => FAST.reduce((n, [a, b, k]) => t >= a && t < b ? Math.max(n, k) : n, 14);
window.seek = async (t, n = need(t)) => {
    const on = LINE.map((l, i) => i).filter((i) => t >= LINE[i][1] && t < LINE[i][2]); const i = on[0] ?? LINE.length - 1; pend.length = 0;
    for (const k of on) { const [s, a] = LINE[k]; s.media && s.media(t - a); } if (pend.length) await Promise.all(pend); for (const k of on) LINE[k][0].after && LINE[k][0].after(t - LINE[k][1]);
    expose(LINE[i][0], t - LINE[i][1], n, 0, SH); let o = { seed: Math.round(t * 30) };
    if (on.length > 1) { const j = on[1]; expose(LINE[j][0], t - LINE[j][1], n, 1, SH); const c = CUT[i]; Object.assign(o, c.go(P(t, c.a, c.b), t - LINE[i][1], t - LINE[j][1])); }
    finish(o); const b = new Uint8Array(4); R.getContext().readPixels(0, 0, 1, 1, 6408, 5121, b);
};
await Promise.all(jobs); window.ok = 1;
