/* 1 · the logo, straight away. The dash in gaa-tha runs out to both sides, and the line opens like a curtain on the next scene. */
import { T, V, H, P, mix, E, C, tex, img, jobs, flat, backdrop, shot, toPx } from './kit.js';

/* a line of light that opens into a window: from the height y (in pixels) to the whole frame */
export const part = (p, y) => { const e = E.io5(p); return [mix(y - 1, 0, e), mix(y + 1, H, e)]; };
export const OPEN = [2.45, 3.1];
export const s1 = (() => {
    const v = shot(30), { s, c } = v, D = V ? 16.2 : 8.7, PX = 2 * Math.tan(15 * Math.PI / 180) / H; backdrop(s, 0xfdf9f1, 0xf4ebda);
    /* the logo, wiped on from left to right with a soft edge and a passing sheen */
    const LW = 3.5, LHt = LW * 649 / 1901, t0 = tex(null); t0.needsUpdate = false; t0.flipY = false; jobs.push(img('wordmark.webp').then((b) => { t0.image = b; t0.needsUpdate = true; }));
    const lm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: t0 }, p: { value: 0 }, q: { value: -1 }, o: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform float p,q,o;void main(){float e=smoothstep(0.,1.,(p*1.5-u.x)/.42);vec2 w=u-vec2((1.-e)*.012,(1.-e)*.07);vec4 c=vec4(0.);for(int i=-3;i<=3;i++)c+=texture2D(m,w+vec2(float(i)*.006*(1.-e),0.))/7.;float s=exp(-pow((u.x+u.y*.12-q)/.07,2.));gl_FragColor=vec4(c.rgb/max(c.a,.001)+s*vec3(.9,.72,.4),c.a*e*o);}' });
    const logo = new T.Mesh(new T.PlaneGeometry(LW, LHt), lm); logo.position.y = 0.02; s.add(logo);
    const dash = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), flat({ color: C.mari })); m.position.z = 0.001; s.add(m); return m; }), Y = 0.055;
    v.line = () => { c.up.copy(v.up); c.lookAt(v.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); return toPx(new T.Vector3(0, Y, 0), c)[1]; };
    return { v, f(t) {
        c.position.set(0, 0, mix(D * 1.1, D, E.o(P(t, 0, 1.9))) - D * 0.012 * t); v.look.set(0, 0, 0);
        lm.uniforms.p.value = E.s(P(t, 0.04, 1.15)); lm.uniforms.o.value = 1 - E.s(P(t, 2.1, 2.45)); lm.uniforms.q.value = mix(-0.3, 1.5, E.s(P(t, 0.95, 1.95)));
        const k = E.io5(P(t, 1.9, 2.5)), y = v.line(), [a, b] = part(P(t, ...OPEN), y), px = PX * c.position.z;
        dash.forEach((m, i) => { m.visible = t > 1.9; m.scale.set(mix(0.16, 12, k), 4.4 * px, 1); m.position.x = mix(0.055, 0, k); m.position.y = Y + (i ? (y - b - 1) : (y - a + 1)) * px; }); } };
})();
/* the empty room the film starts in: the last line opens on it, so the end runs into the beginning */
export const s0 = { v: s1.v, f() { s1.f(0); } };
