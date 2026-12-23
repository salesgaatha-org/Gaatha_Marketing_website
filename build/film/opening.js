/* 1 · the word in gold; light breaks behind it and the camera flies between its pillars.
   2 · through the arches to the logo. */
import { T, cl, P, mix, E, kf, C, DARK, LIGHT, TAU, gold, std, flat, rr, archPts, wire, gatha, tex, img, jobs, backdrop, shot } from './kit.js';

const K = 4.5 / 1828, DOOR = [(601 - 904) * K, -0.1];
const s1 = (() => {
    const v = shot(27), { s, c } = v; s.environment = DARK;
    /* behind the word: a dark studio that opens into light; where it opens, the next scene shows */
    const dawn = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.NoBlending, uniforms: { r: { value: -1 }, k: { value: 0 }, o: { value: new T.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `
varying vec2 u;uniform float r,k;uniform vec2 o;void main(){float d0=length(vec2(u.x*.85,(u.y-.12)*.62));vec3 wall=mix(vec3(.0137,.0085,.005),vec3(.0021,.0021,.0028),smoothstep(0.,.95,d0))*k;
vec2 q=(u-o)*vec2(1.78,1.);float d=length(q*vec2(1.,.62));float w=.16+.5*max(r,0.);float open=1.-smoothstep(r-w,r,d);float halo=exp(-max(d-r+w*.5,0.)*3.4)*smoothstep(-.6,.25,r);
vec3 c=wall+vec3(1.5,.62,.16)*halo*(1.-open);gl_FragColor=vec4(c*(1.-open)+vec3(1.,.86,.62)*open*(1.-open)*.9,1.-open);}` })); dawn.renderOrder = -10; dawn.frustumCulled = false; s.add(dawn);
    const key = new T.SpotLight(0xfff1df, 260, 0, 0.6, 0.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.camera.near = 4; key.shadow.camera.far = 30; s.add(key, key.target); const fill = new T.DirectionalLight(0xffffff, 0.7); fill.position.set(4, 2, 9); s.add(fill);
    const mg = gold({ roughness: 0.17 }), word = new T.Group(), letters = gatha(4.5, 0.34, mg); letters.position.y = 0.8; word.add(letters); s.add(word);
    /* the head line, a bar of light that crosses the whole frame */
    const TH = 0.256, bar = new T.Mesh(new T.BoxGeometry(14, TH, 0.36), mg); bar.geometry.translate(0, -TH / 2 + 0.001, 0.186); [-1, 1].forEach((k) => { const b = bar.clone(); b.position.set(k * 9.02, 0.8, 0); word.add(b); });
    const glow = new T.Mesh(new T.PlaneGeometry(1, 0.03), flat({ color: new T.Color(6, 4.2, 2), transparent: true })); s.add(glow); const door = new T.Vector3(DOOR[0], DOOR[1], 0.1);
    return { v, f(t, i = 0) {
        const on = E.s(P(t, 0.25, 1.5)), day = E.io(P(t, 2.85, 3.75));
        /* light: strips slide over the metal, and the bright room takes over as the day breaks */
        s.environment = ((i * 0.618034) % 1) < day * 0.8 ? LIGHT : DARK; s.environmentRotation.set(0.1 * Math.sin(t * 0.7), kf(t, [[0, -1.5], [1.5, -0.62], [3.0, 0.05], [4.2, 0.5]], 's'), 0); s.environmentIntensity = mix(0.02, 1.15, on); key.intensity = 330 * on; const a = (t * 997) % TAU; key.position.set(-4.5 + Math.cos(a) * 0.5, 7 + Math.sin(a) * 0.5, 9); fill.intensity = 0.55 * on;
        const ln = E.io(P(t, 0.0, 0.85)), off = 1 - E.s(P(t, 0.75, 1.5)); glow.visible = off > 0.01; glow.scale.x = Math.max(0.001, ln * 30); glow.position.set(-9 + ln * 15, 0.8, 0.36); glow.material.opacity = off;
        const grow = E.o(P(t, 0.55, 1.75)); letters.children.forEach((m) => { m.scale.y = mix(0.165, 1, grow); });
        /* camera: along the edge of the metal, back to the whole word, then through it */
        const fly = E.i(P(t, 2.75, 4.05)); const pos = kf(t, [[0, [-3.0, 1.35, 2.1]], [1.15, [-0.9, 0.95, 2.9]], [2.35, [0.35, 0.05, 10.6]], [4.05, [0.0, 0.0, 10.0]]], 'io'), lk = kf(t, [[0, [-1.6, 0.62, 0.1]], [1.15, [0.25, 0.45, 0.1]], [2.35, [0, 0.03, 0]]], 'io'), q = E.s(P(t, 2.7, 3.7));
        c.position.set(mix(pos[0], DOOR[0], q), mix(pos[1], DOOR[1], q), pos[2] - fly * 11); v.look.set(mix(lk[0], DOOR[0], q), mix(lk[1], DOOR[1], q), Math.min(lk[2], c.position.z - 1)); v.lens = kf(t, [[0, 0.035], [1.15, 0.045], [2.3, 0.04], [3.2, 0.03], [3.8, 0.004]]); v.roll = kf(t, [[0, -0.16], [1.15, -0.06], [2.35, 0]]); v.focus = t < 2 ? new T.Vector3(...lk).add(new T.Vector3(0, 0, 0.35)) : c.position.z > 0.8 ? new T.Vector3(DOOR[0], DOOR[1], 0.3) : null;
        c.up.copy(v.up); c.lookAt(v.look); c.updateMatrixWorld(); c.updateProjectionMatrix(); const o = c.position.z > 0.3 ? door.clone().project(c) : { x: 0, y: 0 }; const U = dawn.material.uniforms; U.o.value.set(o.x, o.y); U.k.value = on * 1.15 + 0.12; U.r.value = mix(-0.9, 3.4, E.i(P(t, 2.55, 3.9)) * 0.55 + E.s(P(t, 2.55, 3.9)) * 0.45); } };
})();

/* ------------------------------------------------------- the arches and the logo */
const s2 = (() => {
    const v = shot(30), { s, c } = v; s.environment = LIGHT; backdrop(s, 0xfbf9f4, 0xf1ece1);
    const sun = new T.DirectionalLight(0xfff6ea, 0.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 30 }); sun.shadow.bias = -0.0005; s.add(sun, sun.target); s.environmentIntensity = 0.86; s.add(new T.HemisphereLight(0xfff0d8, 0xffe6c4, 0.55));
    const N = 5, layers = []; for (let i = 0; i < N; i++) { const g = new T.Group(), sh = rr(30, 22, 0.1), pts = archPts(1.72, 2.6, 6).map(([x, y]) => [x, y - 0.55]); const hole = new T.Path(); pts.forEach(([x, y], j) => j ? hole.lineTo(x, y) : hole.moveTo(x, y)); hole.closePath(); sh.holes.push(hole);
        const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.16, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 8 }), std([0xf7f1e4, 0xfaf6ec, 0xfbf8f0, 0xfcfaf4, 0xfdfbf6][i], 0.85)); m.castShadow = m.receiveShadow = true; const w = wire(pts.map(([x, y]) => [x * 0.985, y - 0.02, 0.19]), 0.014, gold({ roughness: 0.25 })); g.add(m, w); g.position.z = -i * 1.5; s.add(g); layers.push({ g, w }); }
    const wall = new T.Mesh(new T.PlaneGeometry(40, 30), std(0xfdfbf7, 0.9)); wall.position.z = -N * 1.5 - 0.5; wall.receiveShadow = true; s.add(wall);
    /* the logo, wiped on from left to right with a soft edge and a passing sheen */
    const LW = 3.5, LHt = LW * 649 / 1901, t0 = tex(null); t0.needsUpdate = false; t0.flipY = false; jobs.push(img('wordmark.webp').then((b) => { t0.image = b; t0.needsUpdate = true; }));
    const lm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: t0 }, p: { value: 0 }, q: { value: -1 }, o: { value: 1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform float p,q,o;void main(){float e=smoothstep(0.,1.,(p*1.5-u.x)/.42);vec2 w=u-vec2((1.-e)*.012,(1.-e)*.07);vec4 c=vec4(0.);for(int i=-3;i<=3;i++)c+=texture2D(m,w+vec2(float(i)*.006*(1.-e),0.))/7.;float s=exp(-pow((u.x+u.y*.12-q)/.07,2.));gl_FragColor=vec4(c.rgb/max(c.a,.001)+s*vec3(.9,.72,.4),c.a*e*o);}' });
    const logo = new T.Mesh(new T.PlaneGeometry(LW, LHt), lm); logo.position.set(0, 0.02, wall.position.z + 0.03); s.add(logo);
    const dash = new T.Mesh(new T.PlaneGeometry(1, 1), flat({ color: C.mari })); dash.position.z = wall.position.z + 0.015; s.add(dash); v.logoZ = wall.position.z;
    return { v, f(t0, i = 0) { const t = t0 - 0.62;
        const a = i * 2.4; sun.position.set(-2.1 + Math.cos(a) * 0.5, 3.6 + Math.sin(a) * 0.5, 11); const go = E.o(P(t, -0.35, 2.1)); c.position.set(Math.sin(t * 0.8) * 0.1 * (1 - go), mix(-0.25, 0.02, go), mix(6.6, v.logoZ + 9.1 - 0.12 * t, go)); v.look.set(0, mix(0.1, 0.0, go), v.logoZ); v.lens = 0.03 * (1 - go); v.focus = new T.Vector3(0, 0, v.logoZ);
        layers.forEach((l, k) => { const o = E.o(P(t, 0.25 + k * 0.13, 1.9 + k * 0.08)); l.g.scale.set(1 + o * 3.2, 1 + o * 3.2, 1); l.g.position.y = -o * 1.2; l.g.visible = o < 0.985; l.w.draw(E.s(P(t, -0.3 + k * 0.08, 0.6 + k * 0.1))); });
        lm.uniforms.p.value = E.s(P(t, 0.62, 1.75)); lm.uniforms.o.value = 1 - E.s(P(t, 2.95, 3.35)); lm.uniforms.q.value = mix(-0.3, 1.5, E.s(P(t, 1.5, 2.6)));
        /* the dash in gaa-tha runs out to both sides and becomes the next line */
        const k = E.io5(P(t, 2.62, 3.3)); dash.visible = t > 2.62; dash.scale.set(mix(0.16, 9, k), 0.018, 1); dash.position.x = mix(0.055, 0, k); dash.position.y = 0.055; } };
})();
export { s1, s2 };
