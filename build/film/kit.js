/* Drawing kit for the film: easing, materials, light, text, media, and the lens. */
import * as T from 'three';
import { SVGLoader } from 'three';
export { T };
export const [W, H] = window.SIZE || [1920, 1080], TAU = Math.PI * 2;
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), P = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p;
export const E = {
    l: (x) => x, s: (x) => x * x * (3 - 2 * x), io: (x) => x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, io5: (x) => x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2,
    o: (x) => 1 - (1 - x) ** 4, ox: (x) => x >= 1 ? 1 : 1 - 2 ** (-10 * x), i: (x) => x ** 3,
    /* a soft spring: a hint of overshoot, then rest */
    sp: (x) => x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * (Math.cos(7.2 * x) + 0.62 * Math.sin(7.2 * x)) };
export const kf = (t, ks, e = 'io') => { if (t <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const p = E[ks[i][2] || e](P(t, ks[i - 1][0], ks[i][0])), a = ks[i - 1][1], b = ks[i][1]; return Array.isArray(a) ? a.map((v, j) => mix(v, b[j], p)) : mix(a, b, p); } return ks[ks.length - 1][1]; };
export const C = { ink: 0x0c0d10, ivory: 0xf6f3ec, gold: 0xf0a024, mari: 0xffb91d, teal: 0x0c3f3c, paper: 0xfcfaf6 };

export const R = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
R.setSize(W, H); R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
document.body.append(R.domElement);

/* ---------------------------------------------------------------- light */
const pm = new T.PMREMGenerator(R);
function env(room, boxes) {
    const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: new T.Color(room, room, room * 1.02), side: T.BackSide })));
    boxes.forEach(([x, y, z, w, h, k, c]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c || 0xffffff).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); });
    return pm.fromScene(s, 0.012, 0.1, 60).texture;
}
/* a black studio with strip lights, and a white one with dark flags so metal keeps its edges */
export const DARK = env(0.012, [[0, 9, 3, 12, 2.2, 7], [-9, 2, 5, 1.2, 10, 9, 0xfff1dc], [9, 1, 4, 1.4, 9, 6, 0xffe3bd], [3, 3, 11, 1, 6, 5], [-4, -6, 8, 8, 1, 1.4, 0xffc27a], [0, 2, -10, 14, 1.4, 5], [1.5, -1.2, 12, 11, 5, 0.42, 0xffe2b8], [-2.5, 2.6, 12, 6, 1.6, 1.6]]);
export const LIGHT = env(0.62, [[0, 10, 2, 14, 7, 2.6], [-10, 2, 4, 3, 10, 3], [10, 3, 2, 3, 9, 2.2], [5, 0, 10, 1.6, 9, 0.03], [-5, 0, 10, 0.9, 9, 0.05], [0, -8, 0, 14, 14, 0.55], [0, -1.5, 11, 14, 2.6, 0.12], [0, 3.6, 11, 12, 2.4, 2.4]]);

/* ------------------------------------------------------------ materials */
export const gold = (o = {}) => new T.MeshPhysicalMaterial({ color: 0xf59e1c, metalness: 1, roughness: 0.2, ...o });
export const std = (color, roughness = 0.5, metalness = 0, o = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, ...o });
export const flat = (o = {}) => new T.MeshBasicMaterial(o);

/* --------------------------------------------------------------- shapes */
export function rr(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2, k = r * 0.38; r = Math.min(r, w / 2, h / 2);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + r); s.lineTo(x + w, y + h - r); s.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - r); s.lineTo(x, y + r); s.bezierCurveTo(x, y + k, x + k, y, x + r, y); return s; }
/* a rounded slab, front face at z = 0 */
export function slab(w, h, r, d, bevel = 0.02, seg = 10) { const g = new T.ExtrudeGeometry(rr(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), { depth: Math.max(0.0001, d - bevel * 2), bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: seg }); g.translate(0, 0, -d + bevel); return g; }
/* a flat rounded card with 0–1 texture coordinates */
export function card(w, h, r, seg = 10) { const g = new T.ShapeGeometry(rr(w, h, r), seg), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; }
/* cusped jharokha arch as points, foot to foot; w is half the width, h the height above the springing */
export function archPts(w, h, leg, n = 4, seg = 12) {
    const key = []; for (let i = 0; i <= n; i++) { const u = i / n; key.push([-w * Math.cos(u * Math.PI / 2) ** 0.85, h * 0.18 + h * 0.82 * Math.sin(u * Math.PI / 2) ** 1.15]); }
    const left = [[-w, -leg]]; const arc = (a, b, out) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; for (let i = 0; i <= seg; i++) { const u = i / seg, k = Math.sin(u * Math.PI) * L * 0.3; out.push([a[0] + dx * u + nx * k, a[1] + dy * u + ny * k]); } };
    for (let i = 1; i <= n; i++) arc(key[i - 1], key[i], left);
    const right = left.slice(0, -1).reverse().map(([x, y]) => [-x, y]); return left.concat(right);
}
export const shapeOf = (pts) => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
/* gold thread: a wire that can be drawn on */
export function wire(pts, r = 0.02, mat = gold(), closed = false) { if (closed && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-4) pts = pts.slice(0, -1);
    const c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2] || 0)), closed, 'catmullrom', pts.length < 20 && closed ? 0.5 : 0.2), n = Math.max(72, pts.length * 3), g = new T.TubeGeometry(c, n, r, 10, closed), m = new T.Mesh(g, mat), full = g.index.count;
    m.draw = (p) => { g.setDrawRange(0, Math.floor(full * cl(p) / 60) * 60); m.visible = p > 0.002; }; return m;
}
export const GATHA = 'M929 -356Q983 -362 1021 -374Q1059 -386 1082 -404Q1106 -421 1116 -442Q1127 -463 1127 -487Q1127 -513 1116 -528Q1105 -543 1082 -544Q1061 -545 1050 -530Q1038 -514 1038 -492Q1038 -474 1044 -460Q1051 -447 1060 -436L961 -399Q947 -413 933 -438Q919 -464 919 -503Q919 -536 932 -563Q946 -590 969 -610Q992 -629 1022 -640Q1053 -650 1088 -650Q1130 -650 1163 -636Q1196 -623 1219 -600Q1242 -577 1254 -545Q1267 -513 1267 -477Q1267 -437 1252 -402Q1236 -367 1208 -340Q1180 -313 1140 -294Q1101 -276 1052 -270Q1054 -261 1062 -250Q1069 -240 1084 -231Q1099 -222 1121 -216Q1143 -210 1175 -210Q1226 -210 1266 -225Q1305 -240 1322 -260V-642H1818V-538H1738V0H1600V-538H1460V0H1322V-137Q1311 -127 1270 -114Q1229 -100 1172 -100Q1110 -100 1060 -117Q1009 -134 974 -166Q938 -199 918 -246Q899 -293 899 -353ZM139 -322Q145 -330 151 -350Q157 -370 157 -400Q157 -445 143 -480Q129 -515 112 -538H-10V-642H889V-538H809V0H671V-538H531V0H393V-538H255Q269 -518 283 -476Q297 -434 297 -376Q297 -327 284 -289Q271 -251 249 -224Q227 -198 196 -184Q166 -171 132 -171Q79 -171 44 -202Q10 -232 10 -280Q10 -320 34 -341Q57 -362 87 -362Z';
/* गाथा in relief, w wide, centred, top line at y = 0 */
export function gatha(w, depth, mat) {
    const g = new T.Group(), k = w / 1828; new SVGLoader().parse(`<svg><path d="${GATHA}"/></svg>`).paths.forEach((p) => p.toShapes().forEach((s) => {
        const e = new T.ExtrudeGeometry(s, { depth: depth / k, bevelThickness: 9, bevelSize: 6, bevelOffset: -6, bevelSegments: 5, curveSegments: 14 }); e.translate(-904, 642, 0); e.scale(k, -k, k); { /* the drawing is upside down, so turn the faces back out */ const p2 = e.attributes.position, n2 = e.attributes.normal, u2 = e.attributes.uv; for (let i = 0; i < p2.count; i += 3) for (const at of [p2, n2, u2]) for (let c = 0; c < at.itemSize; c++) { const q = at.array, a = (i + 1) * at.itemSize + c, b = (i + 2) * at.itemSize + c, v = q[a]; q[a] = q[b]; q[b] = v; } } e.computeVertexNormals(); const m = new T.Mesh(e, mat); m.castShadow = true; g.add(m); })); return g;
}

/* a drawing (SVG path data, y down) cut from metal: w wide for a drawing vw wide, origin at ox, oy */
export function relief(d, vw, ox, oy, w, depth, mat, bevel = 9) {
    const g = new T.Group(), k = w / vw; new SVGLoader().parse(`<svg><path fill-rule="evenodd" d="${d}"/></svg>`).paths.forEach((p) => p.toShapes().forEach((s) => {
        const e = new T.ExtrudeGeometry(s, { depth: depth / k, bevelThickness: bevel, bevelSize: bevel * 0.5, bevelOffset: -bevel * 0.5, bevelSegments: 4, curveSegments: 5 }); e.translate(-ox, -oy, 0); e.scale(k, -k, k); const n = e.attributes.position.count;
        for (const at of [e.attributes.position, e.attributes.uv]) for (let i = 0; i < n; i += 3) for (let c = 0; c < at.itemSize; c++) { const a = (i + 1) * at.itemSize + c, b = (i + 2) * at.itemSize + c, v = at.array[a]; at.array[a] = at.array[b]; at.array[b] = v; }
        e.computeVertexNormals(); e.computeBoundingBox(); const m = new T.Mesh(e, mat); m.castShadow = true; g.add(m); })); return g;
}

/* ----------------------------------------------------------------- text */
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
export function tex(c, o = {}) { const t = new T.Texture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; Object.assign(t, o); t.needsUpdate = true; return t; }
/* A line of type as a card. size is the height of the font in world units. soft(0…1) goes from sharp to out of focus. */
export function txt(s, { size = 1, px = 220, font = 'Arc', weight = 700, stretch = 'semi-expanded', ls = -0.04, fill = '#fff', align = 'center' } = {}) {
    const m = cv(8, 8).getContext('2d'), set = (g) => { g.font = `${weight} ${px}px ${font}`; g.fontStretch = stretch; g.letterSpacing = ls * px + 'px'; g.textBaseline = 'alphabetic'; };
    set(m); const w = m.measureText(s).width, pad = px * 0.42, cw = w + pad * 2, ch = px * 1.5 + pad * 2;
    const mk = (blur) => { const c = cv(cw, ch), g = c.getContext('2d'); set(g); if (Array.isArray(fill)) { const q = g.createLinearGradient(0, pad + px * 0.2, 0, pad + px * 1.25); fill.forEach((f, i) => q.addColorStop(i / (fill.length - 1), f)); g.fillStyle = q; } else g.fillStyle = fill; if (blur) g.filter = `blur(${blur * px}px)`; g.fillText(s, pad, pad + px * 1.08); return tex(c, { premultiplyAlpha: true }); };
    const k = size / px, geo = new T.PlaneGeometry(cw * k, ch * k); geo.translate(align == 'left' ? cw * k / 2 - pad * k : align == 'right' ? -cw * k / 2 + pad * k : 0, (pad + px * 1.08) * k - ch * k / 2 - 0.36 * size, 0);
    const ms = [0, 0.045, 0.14].map((b, i) => { const x = new T.Mesh(geo, flat({ map: mk(b), transparent: true, depthWrite: false, premultipliedAlpha: true, opacity: 0 })); x.renderOrder = 5 + i; return x; });
    const g = new T.Group(); g.add(...ms); g.w = w * k; g.mats = ms.map((x) => x.material);
    g.soft = (b, o = 1) => { const q = cl(b) * 2, a = [cl(1 - q), 1 - Math.abs(q - 1), cl(q - 1)]; ms.forEach((x, i) => { x.material.opacity = a[i] * o; x.visible = a[i] * o > 0.004; }); return g; };
    g.tint = (c) => ms.forEach((x) => x.material.color.set(c)); return g.soft(0);
}

/* ---------------------------------------------------------------- media */
export const pend = [], jobs = [];
export const img = async (src) => { const b = await (await fetch(src)).blob(); return createImageBitmap(b, { imageOrientation: 'flipY' }); };
const reels = {};
export function reel(id) { if (reels[id]) return reels[id]; const t = tex(null); t.flipY = false; t.needsUpdate = false; const o = reels[id] = { tex: t, cur: 0, bmp: null, ratio: 9 / 16,
    at(s) { const n = 1 + (Math.floor(s * 30) % 255 + 255) % 255; if (n == o.cur) return; o.cur = n; pend.push(img(`reels/${id}/${String(n).padStart(3, '0')}.jpg`).then((b) => { if (o.cur != n) return b.close(); o.bmp && o.bmp.close(); o.bmp = b; o.ratio = b.width / b.height; t.image = b; t.needsUpdate = true; })); } }; return o; }
const sites = {};
/* a tall capture of a website; show() puts the part from y (0–1 of its width) into a w:h window */
export function site(id) { if (sites[id]) return sites[id]; const o = sites[id] = { tex: null, ratio: 1 }; o.tex = tex(null); o.tex.flipY = false; o.tex.needsUpdate = false; jobs.push((async () => { const b = await (await fetch(`sites/${id}.webp`)).blob(), a = await createImageBitmap(b), m = id.endsWith('-m'), w = m ? 640 : 1440, h = Math.min(8000, Math.round(a.height * w / a.width)); const c = await createImageBitmap(b, { resizeWidth: w, resizeHeight: Math.round(a.height * w / a.width), resizeQuality: 'high', imageOrientation: 'flipY' }); o.tex.image = c; o.tex.needsUpdate = true; o.ratio = c.width / c.height; o.tall = 1; })()); return o; }
/* fit a picture into a w:h window: cover for reels, a scrolled window for sites */
const VS = 'varying vec2 u;uniform vec4 box;void main(){u=box.xy+uv*box.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const FS = 'varying vec2 u;uniform sampler2D map;uniform float dim,o;uniform vec3 add;void main(){vec4 c=texture2D(map,u);gl_FragColor=vec4(c.rgb*dim*o+add*o,o);}';
export function screen(src) { const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: src.tex }, box: { value: new T.Vector4(0, 0, 1, 1) }, dim: { value: 1 }, o: { value: 1 }, add: { value: new T.Color(0, 0, 0) } }, transparent: true, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }); m.src = src;
    m.cover = (a, z = 1, cy = 0.5) => { const r = src.ratio, k = a > r ? [1 / z, r / a / z] : [a / r / z, 1 / z]; m.uniforms.box.value.set(0.5 - k[0] / 2, cl(cy - k[1] / 2, 0, 1 - k[1]), k[0], k[1]); return m; };
    m.scroll = (a, y) => { const k = src.ratio / a; m.uniforms.box.value.set(0, cl(1 - y * src.ratio - k, 0, 1 - k), 1, k); return m; }; return m; }

/* soft shadow under a card, no shadow map needed */
let blob; export function shade(o = 0.3) { if (!blob) { const c = cv(256, 256), g = c.getContext('2d'); g.filter = 'blur(22px)'; g.fillStyle = '#000'; g.beginPath(); g.roundRect(56, 56, 144, 144, 18); g.fill(); blob = tex(c); } const m = new T.Mesh(new T.PlaneGeometry(1, 1), flat({ map: blob, transparent: true, depthWrite: false, opacity: o })); m.size = (w, h, s = 1) => m.scale.set(w * 256 / 144 * s, h * 256 / 144 * s, 1); return m; }

/* a backdrop painted behind everything: lighter in the middle, like a studio wall */
export function backdrop(scene, a, b, cx = 0.5, cy = 0.55) { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 a,b;uniform vec2 c;void main(){float d=length((u-c)*vec2(1.5,1.));gl_FragColor=vec4(mix(a,b,smoothstep(0.,.95,d)),1.);}', uniforms: { a: { value: new T.Color(a) }, b: { value: new T.Color(b) }, c: { value: new T.Vector2(cx, cy) } } })); m.renderOrder = -10; m.frustumCulled = false; scene.add(m); m.set = (x, y) => { m.material.uniforms.a.value.set(x); m.material.uniforms.b.value.set(y); }; m.lerp = (x, y, p) => { m.material.uniforms.a.value.set(x[0]).lerp(new T.Color(y[0]), p); m.material.uniforms.b.value.set(x[1]).lerp(new T.Color(y[1]), p); }; return m; }

/* ------------------------------------------------------------- the lens */
export function shot(fov = 28) { const s = new T.Scene(), c = new T.PerspectiveCamera(fov, W / H, 0.05, 200); return { s, c, look: new T.Vector3(), focus: null, lens: 0, up: new T.Vector3(0, 1, 0), roll: 0 }; }
const HF = { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
const raw = new T.WebGLRenderTarget(W, H, { ...HF, depthBuffer: true }); const acc = [0, 1].map(() => new T.WebGLRenderTarget(W, H, { ...HF, type: T.FloatType }));
const qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = (m) => { const s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return s; };
const QV = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const addM = new T.ShaderMaterial({ vertexShader: QV, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec4 c=texture2D(t,u);gl_FragColor=vec4(min(c.rgb,vec3(14.)),clamp(c.a,0.,1.))*k;}', uniforms: { t: { value: raw.texture }, k: { value: 1 } }, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false }), addS = quad(addM);
const hal = (i, b) => { let f = 1, r = 0; for (i++; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
/* Averages n pictures taken while the shutter is open, each from a slightly
   different point on the lens: motion blur, depth of field and clean edges. */
export function expose(sc, t, n, k, shutter) {
    const a = acc[k]; R.setRenderTarget(a); R.setClearColor(0, 0); R.clear(); const { s, c } = sc.v;
    for (let i = 0; i < n; i++) {
        sc.f(t + ((i + 0.5) / n - 0.5) * shutter, i, n); const v = sc.v, look = v.look, d = c.position.distanceTo(v.focus || look); c.up.copy(v.up); c.lookAt(look); if (v.roll) c.rotateZ(v.roll); c.updateMatrixWorld();
        const ang = hal(i, 2) * TAU, rad = Math.sqrt(hal(i, 3)) * v.lens, ox = Math.cos(ang) * rad, oy = Math.sin(ang) * rad; const e = c.matrixWorld.elements; c.position.x += e[0] * ox + e[4] * oy; c.position.y += e[1] * ox + e[5] * oy; c.position.z += e[2] * ox + e[6] * oy; c.updateMatrixWorld();
        c.updateProjectionMatrix(); const f = c.projectionMatrix.elements; f[8] += -ox * f[0] / d + (hal(i, 5) - 0.5) * 2.4 / W; f[9] += -oy * f[5] / d + (hal(i, 7) - 0.5) * 2.2 / H; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
        R.setRenderTarget(raw); R.setClearColor(0, 1); R.clear(); R.render(s, c); if (v.hud) { const q = v.hudc; q.setViewOffset(W, H, (hal(i, 5) - 0.5) * 1.1, (hal(i, 7) - 0.5) * 1.1, W, H); R.autoClear = false; R.clearDepth(); R.render(v.hud, q); R.autoClear = true; } addM.uniforms.k.value = 1 / n; R.autoClear = false; R.setRenderTarget(a); R.render(addS, qc); R.autoClear = true;
    }
}
/* The finished picture: one scene, or one scene inside a rounded card over another. */
const FIN = new T.ShaderMaterial({ vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { A: { value: acc[0].texture }, B: { value: acc[1].texture }, on: { value: 0 }, rect: { value: new T.Vector4(0, 0, W, H) }, rad: { value: 0 }, fade: { value: 1 }, back: { value: 1 }, dim: { value: 0 }, black: { value: 0 }, over: { value: 0 }, seed: { value: 0 } }, fragmentShader: `
varying vec2 u;uniform sampler2D A,B;uniform float on,rad,fade,back,dim,black,seed,over;uniform vec4 rect;
vec3 sh(vec3 x){return mix(x,.86+.14*(1.-exp(-(max(x,.86)-.86)/.3)),step(.86,x));}vec3 tone(vec3 c){float m=max(c.r,max(c.g,c.b));if(m>.86){vec3 q=c*sh(vec3(m)).r/m;c=mix(q,sh(c),.62);}return c;}
vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));}
float box(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){vec2 px=vec2(u.x*${W}.,(1.-u.y)*${H}.);vec2 bu=(u-.5)/back+.5;vec3 c=texture2D(A,bu).rgb;if(over>.5){vec4 a=texture2D(A,u),b=texture2D(B,u);c=over<1.5?a.rgb+(1.-clamp(a.a,0.,1.))*b.rgb:b.rgb+(1.-clamp(b.a,0.,1.))*a.rgb;}if(on>.5){
 float cl2=back<.999?box((bu-.5)*vec2(${W}.,${H}.),vec2(${W / 2}.,${H / 2}.),46.):-1.;c*=1.-smoothstep(-.7,.7,cl2);c*=1.-dim;
 vec2 ctr=rect.xy+rect.zw*.5;float d=box(px-ctr,rect.zw*.5,rad);float sh=exp(-max(d,0.)*max(d,0.)/5200.)*.34*step(1.,rect.w-rect.z*0.);c*=1.-sh*fade*step(0.,d);
 float k=max(rect.z/${W}.,rect.w/${H}.);vec2 q=(px-ctr)/k;vec2 v=vec2(q.x/${W}.+.5,.5-q.y/${H}.);vec3 b=texture2D(B,v).rgb;c=mix(c,b,(1.-smoothstep(-.7,.7,d))*fade);}
 c*=1.-black;c=enc(tone(c));float g=fract(sin(dot(gl_FragCoord.xy+seed,vec2(12.9898,78.233)))*43758.5453);gl_FragColor=vec4(c+(g-.5)*.012,1.);}` }), finS = quad(FIN);
export function finish(o = {}) { const v = FIN.uniforms; v.on.value = o.rect ? 1 : 0; if (o.rect) v.rect.value.set(...o.rect); v.rad.value = o.rad || 0; v.fade.value = o.fade ?? 1; v.back.value = o.back ?? 1; v.dim.value = o.dim || 0; v.black.value = o.black || 0; v.over.value = o.over || 0; v.seed.value = (o.seed || 0) % 97; v.A.value = acc[o.swap ? 1 : 0].texture; v.B.value = acc[o.swap ? 0 : 1].texture; R.setRenderTarget(null); R.render(finS, qc); }
/* where a point lands on the screen, in pixels */
export const toPx = (v, c) => { const q = v.clone().project(c); return [(q.x * 0.5 + 0.5) * W, (0.5 - q.y * 0.5) * H]; };

/* a chapter mark, laid over the lens: the Sanskrit word in gold, its meaning beside it */
export function hud(v) { if (!v.hud) { v.hud = new T.Scene(); v.hudc = new T.OrthographicCamera(-9.6, 9.6, 5.4, -5.4, -1, 1); } return v.hud; }
export function mark(v, word, en, color = '#15161A') { const g = new T.Group(), a = txt(word, { font: 'Dev', size: 0.62, fill: '#DE9417', ls: 0, align: 'left' }), b = txt(en, { font: 'Han', weight: 600, size: 0.27, fill: color, ls: -0.01, align: 'left' }); b.position.set(a.w + 0.2, -0.02, 0); g.add(a, b); hud(v).add(g);
    return (t, i, o) => { const q = E.o(P(t, i, i + 0.8)), q2 = E.o(P(t, i + 0.12, i + 0.95)), z = 1 - E.s(P(t, o - 0.35, o)); g.position.set(-8.75, -4.5 - (1 - q) * 0.3, 0); a.soft(1 - q, q * z); b.soft(1 - q2, q2 * z); }; }
/* a picture card of any size with round corners, drawn at any width and height */
export function pcard(src) { const m = new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 u,q;uniform vec4 box;uniform vec2 size;void main(){u=box.xy+uv*box.zw;q=(uv-.5)*size;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u,q;uniform sampler2D map;uniform vec2 size;uniform float r,dim,o;void main(){vec2 d=abs(q)-size*.5+r;float f=length(max(d,0.))+min(max(d.x,d.y),0.)-r;if(f>0.)discard;vec3 c=texture2D(map,u).rgb;gl_FragColor=vec4(c*dim*o,o);}', uniforms: { map: { value: src.tex }, box: { value: new T.Vector4(0, 0, 1, 1) }, size: { value: new T.Vector2(1, 1) }, r: { value: 0.3 }, dim: { value: 1 }, o: { value: 1 } } });
    const g = new T.Group(), f = new T.Mesh(new T.PlaneGeometry(1, 1), m), sh = shade(0.3); sh.position.set(0, -0.14, -0.06); f.renderOrder = 1; g.add(sh, f); g.sh = sh; g.u = m.uniforms;
    g.fit = (w, h, y = 0) => { f.scale.set(w, h, 1); m.uniforms.size.value.set(w, h); sh.size(w, h, 1.06); const a = w / h, b = m.uniforms.box.value; if (src.tall) { const k = src.ratio / a; b.set(0, cl(1 - y * src.ratio - k, 0, 1 - k), 1, k); } else { const q = src.ratio, kx = a > q ? 1 : a / q, ky = a > q ? q / a : 1; b.set(0.5 - kx / 2, 0.5 - ky / 2, kx, ky); } return g; }; return g; }
export function pic(url) { const o = { tex: tex(null), ratio: 1 }; o.tex.flipY = false; o.tex.needsUpdate = false; jobs.push(img(url).then((b) => { o.tex.image = b; o.tex.needsUpdate = true; o.ratio = b.width / b.height; })); return o; }
