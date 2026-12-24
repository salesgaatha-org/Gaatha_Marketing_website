/* The first seconds of the Instagram reel: a claim, a flash of the work on every beat, and an answer that waits for the end. */
import { T, W, H, P, mix, E, reel, txt, flat, shot, hud, tex } from './kit.js';
export const B = 60 / 128; /* one beat of music.py, in seconds */
/* beat, reel, where it starts */
const CUTS = [[0, '04', 0.9], [1, '20', 0.9], [2, '30', 2.2], [2.5, '07', 1.2], [3, '02', 0.3], [3.25, '13', 1], [3.5, '08', 0.5], [3.75, '04', 4.6]], DARK = 4;
export const s0 = (() => {
    const v = shot(30), { s } = v; v.c.position.set(0, 0, 10);
    const u = { map: { value: null }, box: { value: new T.Vector4(0, 0, 1, 1) }, on: { value: 1 }, glow: { value: 0 } }, bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `varying vec2 q;uniform sampler2D map;uniform vec4 box;uniform float on,glow;void main(){vec3 c=texture2D(map,box.xy+q*box.zw).rgb;float m=exp(-pow((q.y-.55)/.27,2.));c*=mix(.6,.17,m);vec3 d=mix(vec3(.022,.014,.008),vec3(.003,.003,.004),smoothstep(0.,.75,length((q-.5)*vec2(1.,1.3))))*(1.+glow*5.);gl_FragColor=vec4(mix(d,c,on),1.);}` })); bg.frustumCulled = false; s.add(bg);
    const src = CUTS.map((c) => reel(c[1])), at = (t) => { let k = 0; CUTS.forEach((c, i) => { if (t >= c[0] * B - 1e-4) k = i; }); return k; };
    /* a word, fitted to a width, set at a height, that lands on a beat */
    const word = (w, beat, y, { fit, size = 1, x = 0, fill = '#fff', off = 99 }) => { const g = txt(w, { size, fill, ls: -0.05 }), k = fit ? fit / g.w : 1; hud(v).add(g); return { g, beat, y, x, k, off }; };
    const gold = ['#FFC93A', '#F09A1C'], ws = [
        word("You've probably", -1, 3.05, { fit: 9.1, off: DARK }), word('seen', 1, 0.62, { fit: 7.6, fill: gold, off: DARK }), word('our work.', 2, -2.05, { fit: 8.9, off: DARK }),
        word('You just', 4, 4.1, { size: 2.05, off: 6 }), word("didn't", 4.5, 2.0, { size: 2.05, off: 6 }), word('know', 5, -0.1, { size: 2.05, off: 6 }), word('it was', 5.5, -2.2, { size: 2.05, off: 6 }),
        word('us', 6, -0.6, { size: 5.6, x: -0.55, fill: gold, off: 7.6 })];
    /* the full stop after "us" is the way in: it grows until it is the room the logo stands in */
    const dot = new T.Mesh(new T.CircleGeometry(1, 96), flat({ color: 0xf5a623 })); dot.renderOrder = 20; hud(v).add(dot); const c0 = new T.Color(0xf5a623), c1 = new T.Color(0xf9f4ea);
    return { v, media(t) { const k = at(t); src[k].at(CUTS[k][2] + t - CUTS[k][0] * B); }, f(t) {
        const k = at(t), q = src[k], a = W / H, r = q.ratio, z = 1.16 - 0.16 * E.o(P(t, CUTS[k][0] * B, CUTS[k][0] * B + 0.5)), w = a > r ? 1 : a / r, h = a > r ? r / a : 1; u.map.value = q.tex; u.box.value.set(0.5 - w / z / 2, 0.5 - h / z / 2, w / z, h / z); u.on.value = t < DARK * B ? 1 : 0; u.glow.value = E.o(P(t, 6 * B, 6 * B + 0.1)) * (1 - 0.6 * P(t, 6.1 * B, 7 * B));
        ws.forEach((o) => { const p = o.beat < 0 ? 1 : P(t, o.beat * B - 0.03, o.beat * B + 0.17), on = p > 0 && t < o.off * B, e = E.o(p); o.g.visible = on; if (!on) return; const push = 1 + 0.018 * (t - Math.max(0, o.beat) * B); o.g.scale.setScalar(o.k * mix(1.5, 1, e) * push); o.g.position.set(o.x, o.y, 0); o.g.soft(0, Math.min(1, p * 4)); });
        const us = ws[7], pd = P(t, 6.35 * B, 6.35 * B + 0.16), gr = E.i(P(t, 6.95 * B, 7.65 * B)); dot.visible = pd > 0; dot.scale.setScalar(mix(0.44 * E.sp(pd), 13.5, gr)); dot.position.set(mix(us.x + us.g.w / 2 + 0.62, 0, gr), mix(us.y - 1.55, 0, gr), 0.5); dot.material.color.copy(c0).lerp(c1, E.s(P(gr, 0.05, 0.75))); } };
})();
export const still = { v: s0.v, media() { s0.media(0); }, f() { s0.f(0); } };
