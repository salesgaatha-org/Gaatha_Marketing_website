/* 1 · the word, then the tiles.  2 · through the arches to the logo. */
import { T, TAU, W, H, cl, P, mix, E, kf, C, DARK, LIGHT, gold, std, flat, rr, slab, card, archPts, shapeOf, wire, gatha, tex, txt, img, jobs, shade, backdrop, shot } from './kit.js';

/* motifs, each one a drawing in gold thread inside a −1…1 square */
const circ = (r, n = 40, x = 0, y = 0, a0 = 0, a1 = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const petal = (a, r0, r1, w, n = 14) => { const o = []; for (let i = 0; i <= n; i++) { const u = i / n; o.push([r0 + (r1 - r0) * u, Math.sin(u * Math.PI) ** 0.8 * w]); } for (let i = n - 1; i >= 0; i--) { const u = i / n; o.push([r0 + (r1 - r0) * u, -(Math.sin(u * Math.PI) ** 0.8) * w]); } return o.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); };
const MOTIF = {
    sun: () => [[circ(0.34), 1], ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, r = i % 2 ? 0.62 : 0.74; return [[[Math.cos(a) * 0.47, Math.sin(a) * 0.47], [Math.cos(a) * r, Math.sin(a) * r]]]; })],
    book: () => [1, -1].flatMap((k) => [[[[0, -0.42], [k * 0.3, -0.31], [k * 0.72, -0.33], [k * 1.02, -0.4]].concat([[k * 1.02, 0.34], [k * 0.72, 0.42], [k * 0.3, 0.43], [0, 0.3]])], ...[0.16, 0, -0.16].map((y) => [[[k * 0.2, y + 0.04], [k * 0.5, y + 0.07], [k * 0.82, y + 0.02]]])]).concat([[[[0, 0.3], [0, -0.42]]]]),
    lotus: () => [0, 0.42, -0.42, 0.86, -0.86].map((a, i) => [petal(Math.PI / 2 + a, 0.02, i ? 0.92 - Math.abs(a) * 0.12 : 0.98, 0.21).map(([x, y]) => [x, y - 0.42])]).concat([[[[-0.62, -0.5], [0, -0.6], [0.62, -0.5]]]]),
    paisley: () => [1, 0.52].map((k) => [[[-0.5, -0.22], [-0.38, -0.62], [0.02, -0.8], [0.44, -0.66], [0.6, -0.24], [0.5, 0.2], [0.22, 0.54], [-0.1, 0.78], [-0.4, 0.8], [-0.56, 0.6], [-0.42, 0.44], [-0.24, 0.34], [-0.26, 0.12], [-0.42, -0.02]].map(([x, y]) => [x * k + (1 - k) * 0.05, y * k - (1 - k) * 0.26]), 1]).concat([[circ(0.1, 24, 0.05, -0.26), 1]]),
    arch: () => [1, 0.7, 0.42].map((k) => [archPts(0.6 * k, 0.86 * k, 0.72 - (1 - k) * 0.02).map(([x, y]) => [x, y - 0.06])]),
    kolam: () => [...Array.from({ length: 8 }, (_, i) => [petal(i / 8 * TAU, 0.06, 0.8, 0.2)]), [circ(0.9, 56), 1]],
    diya: () => [[[[-0.78, -0.1], [-0.52, -0.5], [0, -0.62], [0.52, -0.5], [0.78, -0.1], [0, -0.22]], 1], [petal(Math.PI / 2, -0.02, 0.74, 0.2)], [petal(Math.PI / 2, 0.06, 0.44, 0.09)]],
    thread: () => [0, 1, 2].map((k) => [Array.from({ length: 60 }, (_, i) => { const x = i / 59 * 2 - 1; return [x * 2.05, Math.sin(x * 5 + k * 0.75) * 0.42 * Math.cos(x * Math.PI / 2.1) ** 0.7]; })]) };
/* the grid: columns and rows of one cell, x and y at the centre of each tile */
const U = 1.62, G = 0.17, cell = (c, r, w = 1) => ({ x: (c + (w - 1) / 2 - 2) * (U + G), y: (1 - r) * (U + G), w: w * U + (w - 1) * G, h: U });
const TILES = [['sun', 0, 0, 1, 'v'], ['book', 1, 0, 2, 'k'], ['lotus', 3, 0, 1, 'g'], ['play', 4, 0, 1, 'v'], ['paisley', 0, 1, 1, 't'], ['word', 1, 1, 3, 'k'], ['arch', 4, 1, 1, 'v'], ['thread', 0, 2, 2, 'v'], ['kolam', 2, 2, 1, 'k'], ['diya', 3, 2, 1, 'v'], ['ga', 4, 2, 1, 'g']];
const s1 = (() => {
    const v = shot(27), { s, c } = v; s.environment = DARK; const bd = backdrop(s, 0x1b1712, 0x08090b, 0.5, 0.6);
    const skin = { v: std(0xf3eee3, 0.42, 0, { clearcoat: 0.7, clearcoatRoughness: 0.25, envMapIntensity: 1 }), k: std(0x14151a, 0.32, 0.1, { clearcoat: 1, clearcoatRoughness: 0.16 }), g: std(0xffab1a, 0.36, 0, { clearcoat: 0.8, clearcoatRoughness: 0.2 }), t: std(0x0d4a45, 0.36, 0, { clearcoat: 0.9, clearcoatRoughness: 0.2 }) };
    const key = new T.SpotLight(0xfff1df, 260, 0, 0.6, 0.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.camera.near = 4; key.shadow.camera.far = 30; s.add(key, key.target); const fill = new T.DirectionalLight(0xffffff, 0.7); fill.position.set(4, 2, 9); s.add(fill);
    const mg = gold({ roughness: 0.17 }), mw = gold({ roughness: 0.24 }), dark = std(0x17181d, 0.3, 0.2);
    const word = new T.Group(), letters = gatha(4.5, 0.34, mg); letters.position.set(0, 0.8, 0); word.add(letters);
    /* the head line, a bar of light that crosses the whole frame */
    const TH = 0.256, bar = new T.Mesh(new T.BoxGeometry(1, TH, 0.36), mg); bar.geometry.translate(0.5, -TH / 2 + 0.001, 0.186); const bars = [bar, bar.clone()]; bars.forEach((b) => { b.position.y = 0.8; word.add(b); }); s.add(word);
    const glow = new T.Mesh(new T.PlaneGeometry(1, 0.03), flat({ color: new T.Color(6, 4.2, 2), transparent: true })); s.add(glow);
    const tiles = TILES.map(([k, col, row, w, sk], i) => { const b = cell(col, row, w), g = new T.Group(), body = new T.Mesh(slab(b.w, b.h, 0.42, 0.34, 0.045, 14), skin[sk]); body.receiveShadow = body.castShadow = true; g.add(body); const th = []; const ink = sk == 'g' ? dark : mw;
        const art = new T.Group(); art.position.z = 0.018; g.add(art);
        if (MOTIF[k]) { art.scale.setScalar(0.56); MOTIF[k]().forEach(([p, closed], j) => { const m = wire(p, 0.03, ink, !!closed); m.castShadow = true; m._j = j; art.add(m); th.push(m); }); }
        if (k == 'play') { const sh = new T.Shape(); sh.moveTo(-0.2, -0.3); sh.lineTo(0.34, 0); sh.lineTo(-0.2, 0.3); sh.closePath(); const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.05, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 6 }), mw); m.castShadow = true; art.add(m); const ring = wire(circ(0.56, 60), 0.024, mw, true); art.add(ring); th.push(ring); ring._j = 0; }
        if (k == 'ga') { const t2 = txt('गा', { font: 'Dev', size: 1.02, fill: '#15161A', ls: 0 }); t2.position.set(0, 0.03, 0.012); t2.soft(0); art.add(t2); g._t = t2; }
        s.add(g); return { k, b, g, art, th, i, body }; });
    const order = { sun: 0.1, book: 0.0, lotus: 0.06, play: 0.14, paisley: 0.18, arch: 0.22, thread: 0.12, kolam: 0.04, diya: 0.1, ga: 0.2, word: 0 };
    v.tile = tiles.find((x) => x.k == 'arch');
    return { v, f(t) {
        const grid = E.io5(P(t, 2.75, 4.0)), on = E.s(P(t, 0.25, 1.5));
        /* light: strips slide over the metal */
        s.environmentRotation.set(0.1 * Math.sin(t * 0.7), kf(t, [[0, -1.5], [1.5, -0.62], [2.75, -0.2], [4.2, 0.12], [6, -0.3]], 's'), 0); s.environmentIntensity = mix(0.02, 1.1, on); key.intensity = 330 * on; const a = (t * 997) % TAU; key.position.set(-4.5 + Math.cos(a) * 0.5, 7 + Math.sin(a) * 0.5, 9); fill.intensity = 0.55 * on;
        bd.set(new T.Color(0x201910).lerp(new T.Color(0x2a221a), grid).multiplyScalar(mix(0.2, 1, on)), 0x070709);
        mg.envMapIntensity = mix(1, 2.7, grid); /* the line of light runs first, the metal follows */
        const ln = E.io(P(t, 0.0, 0.85)), off = 1 - E.s(P(t, 0.75, 1.5)); glow.visible = off > 0.01; glow.scale.x = Math.max(0.001, ln * 30); glow.position.set(-9 + ln * 15, 0.8 - 0.0, 0.36); glow.material.opacity = off;
        const barOut = E.io5(P(t, 2.45, 3.25)); bars[0].scale.x = Math.max(0.001, 14 * (1 - barOut)); bars[0].position.x = -2.02 - 14 * (1 - barOut); bars[1].scale.x = Math.max(0.001, 14 * (1 - barOut)); bars[1].position.x = 2.02; bars.forEach((b) => { b.visible = barOut < 0.999; });
        const grow = E.o(P(t, 0.55, 1.75)); letters.children.forEach((m) => { m.scale.y = mix(0.165, 1, grow); });
         const sc = mix(1, 0.72, grid); word.scale.setScalar(sc); word.position.set(0, 0, mix(0, 0.02, grid));
        tiles.forEach((q) => { const d = order[q.k], p = E.sp(P(t, 2.75 + d, 4.15 + d)), z = E.o(P(t, 2.7 + d, 3.9 + d)); const dir = Math.hypot(q.b.x, q.b.y) || 1; const far = q.k == 'word' ? 0 : 1;
            q.g.visible = t > 2.68 + d; q.g.position.set(q.b.x + q.b.x / dir * 7 * (1 - p) * far, q.b.y + q.b.y / dir * 4.4 * (1 - p) * far, q.k == 'word' ? mix(-3.4, -0.02, z) : mix(3.6, 0, z) + 0.03 * Math.sin(t * 1.4 + q.i)); q.g.rotation.set((1 - z) * (q.b.y > 0 ? -1.1 : 1.1) * far, (1 - z) * (q.b.x > 0 ? 1 : -1) * 1.2 * far, 0);
            q.body.material.opacity = 1; const dr = E.io(P(t, 3.15 + d, 4.35 + d)); q.th.forEach((m) => m.draw(cl(dr * 1.5 - m._j * 0.03)));
            if (q.k == 'sun' || q.k == 'kolam') q.art.rotation.z = (t - 3) * 0.28; if (q.k == 'thread') q.art.scale.set(0.72, 0.5 * (0.75 + 0.25 * Math.sin(t * 2.2)), 0.56); if (q.k == 'play') q.art.scale.setScalar(0.72 * (1 + 0.04 * Math.sin(t * 5))); if (q.k == 'diya') q.th[1].scale.set(1 + 0.08 * Math.sin(t * 9), 1 + 0.05 * Math.sin(t * 13), 1); if (q.g._t) q.g._t.soft(1 - dr, dr); });
        /* camera: along the edge of the metal, back to the whole word, then the grid */
        const pos = kf(t, [[0, [-3.0, 1.35, 2.1]], [1.15, [-0.9, 0.95, 2.9]], [2.35, [0.35, 0.05, 10.6]], [2.75, [0.3, 0.02, 10.9]], [4.1, [-0.9, 0.55, 13.1]], [5.2, [0.35, 0.2, 12.2]], [6, [5, 0.1, 5.5]]], 'io'), lk = kf(t, [[0, [-1.6, 0.62, 0.1]], [1.15, [0.25, 0.45, 0.1]], [2.35, [0, 0.03, 0]], [4.1, [0, 0, 0]], [5.2, [0.15, 0, 0]], [6, [3.5, 0, 0]]], 'io');
        c.position.set(...pos); v.look.set(...lk); v.lens = kf(t, [[0, 0.035], [1.15, 0.045], [2.3, 0.05], [3.4, 0.07], [4.2, 0.02]]); v.roll = kf(t, [[0, -0.16], [1.15, -0.06], [2.35, 0]]); v.focus = t < 2 ? new T.Vector3(...lk).add(new T.Vector3(0, 0, 0.35)) : new T.Vector3(0, 0, 0.3); } };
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
    const lm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: t0 }, p: { value: 0 }, q: { value: -1 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D m;uniform float p,q;void main(){float e=smoothstep(0.,1.,(p*1.5-u.x)/.42);vec2 w=u-vec2((1.-e)*.012,(1.-e)*.07);vec4 c=vec4(0.);for(int i=-3;i<=3;i++)c+=texture2D(m,w+vec2(float(i)*.006*(1.-e),0.))/7.;float s=exp(-pow((u.x+u.y*.12-q)/.07,2.));gl_FragColor=vec4(c.rgb/max(c.a,.001)+s*vec3(.9,.72,.4),c.a*e);}' });
    const logo = new T.Mesh(new T.PlaneGeometry(LW, LHt), lm); logo.position.set(0, 0.02, wall.position.z + 0.03); s.add(logo);
    const dash = new T.Mesh(new T.PlaneGeometry(1, 1), flat({ color: C.mari })); dash.position.z = wall.position.z + 0.04; s.add(dash); v.logoZ = wall.position.z;
    return { v, f(t, i = 0) {
        const a = i * 2.4; sun.position.set(-2.1 + Math.cos(a) * 0.5, 3.6 + Math.sin(a) * 0.5, 11); const go = E.o(P(t, -0.35, 2.1)); c.position.set(Math.sin(t * 0.8) * 0.1 * (1 - go), mix(-0.25, 0.02, go), mix(6.6, v.logoZ + 9.1 - 0.12 * t, go)); v.look.set(0, mix(0.1, 0.0, go), v.logoZ); v.lens = 0.03 * (1 - go); v.focus = new T.Vector3(0, 0, v.logoZ);
        layers.forEach((l, k) => { const o = E.o(P(t, 0.25 + k * 0.13, 1.9 + k * 0.08)); l.g.scale.set(1 + o * 3.2, 1 + o * 3.2, 1); l.g.position.y = -o * 1.2; l.g.visible = o < 0.985; l.w.draw(E.s(P(t, -0.3 + k * 0.08, 0.6 + k * 0.1))); });
        lm.uniforms.p.value = E.s(P(t, 0.62, 1.75)); lm.uniforms.q.value = mix(-0.3, 1.5, E.s(P(t, 1.5, 2.6)));
        /* the dash in gaa-tha runs out to both sides and becomes the next line */
        const k = E.io5(P(t, 2.42, 3.05)); dash.visible = t > 2.42; dash.scale.set(mix(0.16, 9, k), 0.018, 1); dash.position.x = mix(0.055, 0, k); dash.position.y = 0.055; } };
})();
export { s1, s2 };
