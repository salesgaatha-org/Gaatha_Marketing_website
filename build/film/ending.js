/* 9 · everything closes to one line of light; the line is the dash in gaa-tha. It runs on into the first shot. */
import { T, cl, P, mix, E, kf, DARK, TAU, gold, flat, relief, backdrop, shot } from './kit.js';
const d = await (await fetch('logo.path')).text();
export const s9 = (() => {
    const v = shot(27), { s, c } = v; s.environment = DARK; const bd = backdrop(s, 0x241b12, 0x070709, 0.5, 0.52), mg = gold({ roughness: 0.18 }), DX = 2937, DY = 953, LW = 6.2, K = LW / 5703, logo = relief(d, 5703, DX, DY, LW, 0.3, mg, 14); s.add(logo);
    /* the small line under the name is thinner metal */
    logo.children.forEach((m) => { const b = m.geometry.boundingBox; if (b.max.y < -(1640 - DY) * K) m.scale.z = 0.22; m.x = Math.abs((b.min.x + b.max.x) / 2); });
    const mid = new T.Vector3((5703 / 2 - DX) * K, (DY - 1947 / 2) * K + 0.02, 0);
    const key = new T.SpotLight(0xfff1df, 300, 0, 0.7, 0.8); key.target.position.copy(mid); s.add(key, key.target); const fill = new T.DirectionalLight(0xffffff, 0.5); fill.position.set(3, 2, 9); s.add(fill);
    const glow = new T.Mesh(new T.PlaneGeometry(1, 1), flat({ color: new T.Color(6, 4.4, 2.3), transparent: true })), halo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { o: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float o;void main(){float a=exp(-u.y*u.y*9.)*(1.-smoothstep(.55,1.,abs(u.x)));gl_FragColor=vec4(vec3(1.,.55,.18)*a*o,0.);}' })); s.add(halo, glow); const dash = logo.children.find((m) => { const b = m.geometry.boundingBox; return b.min.x < 0 && b.max.x > 0 && b.min.y < 0 && b.max.y > 0 && b.max.x - b.min.x < 0.6; });
    return { v, f(t, i = 0) {
        const on = E.s(P(t, 0.55, 1.9)), out = E.s(P(t, 4.0, 4.75)), li = on * (1 - out);
        s.environmentRotation.set(0.08, kf(t, [[0.4, -1.45], [2.4, 0.1], [4.6, 1.15]], 's'), 0); s.environmentIntensity = 0.015 * (1 - E.s(P(t, 4.6, 5.0))) + 1.2 * li; const a = (t * 997) % TAU; key.position.set(-4 + Math.cos(a) * 0.4, 6 + Math.sin(a) * 0.4, 9); key.intensity = 300 * li; fill.intensity = 0.5 * li; bd.set(new T.Color(0x241b12).multiplyScalar(0.08 + 0.92 * li), new T.Color(0x070709).multiplyScalar(0.3 + 0.7 * li));
        /* the line draws in to the length of the dash, and at the end runs out to the right */
        const inn = E.io5(P(t, 0.45, 1.5)), go = E.io(P(t, 3.75, 4.55)), gone = E.i(P(t, 4.45, 5.0)); const x0 = mix(mix(-13, -0.239, inn), -13, go) + gone * 30, x1 = mix(mix(13, 0.239, inn), 13, go) + gone * 4; const lt = Math.max(1 - E.s(P(t, 1.5, 2.3)), E.s(P(t, 3.55, 3.95)));
        glow.visible = halo.visible = lt > 0.004 && x1 > x0; glow.position.set((x0 + x1) / 2, 0, -0.03); glow.scale.set(Math.max(0.001, x1 - x0), 0.028, 1); glow.material.opacity = lt; /* the metal dash comes up as the light goes down */ dash.visible = (i * 0.618034) % 1 >= lt; halo.position.set((x0 + x1) / 2, 0, -0.05); halo.scale.set(Math.max(0.001, x1 - x0) * 1.3, 0.75, 1); halo.material.uniforms.o.value = lt * 0.5;
        const p = E.io(P(t, 0.35, 2.7)); c.position.set(mix(0.12, mid.x + 0.25 * Math.sin((t - 2.7) * 0.6), p), kf(t, [[0.5, 0], [1.25, -0.42], [2.7, mid.y]], 's'), mix(3.0, 14.2, p) - 0.18 * Math.max(0, t - 2.7)); v.look.set(mix(0.12, mid.x, p), mix(0, mid.y, p), 0.15); v.roll = kf(t, [[0.5, 0], [1.3, 0.09], [2.7, 0]], 's'); v.lens = mix(0.05, 0.02, p); v.focus = new T.Vector3(mix(0.1, mid.x, p), 0, 0.33); } };
})();
