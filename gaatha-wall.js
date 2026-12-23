/* One website, all its screens, on a wall without edges.
   Screens sit in columns that repeat for ever in both directions. The wall bends
   like the inside of a lens, splits its colours slightly when it moves fast, and
   flattens when a screen is opened. Plain WebGL 2, no library. */
(function () {
    'use strict';
    var body = document.body, stage = document.querySelector('.wall-stage');
    if (!stage || !body.classList.contains('wall-page')) return;
    var canvas = stage.querySelector('canvas'), first = stage.querySelector('.wall-first');
    var gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl || !window.matchMedia('(scripting: enabled)').matches) { body.classList.remove('wall-page'); return; }
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $ = function (s) { return document.querySelector(s); };

    /* ------------------------------------------------------------- screens */
    var links = Array.prototype.slice.call(document.querySelectorAll('.wall-list a'));
    var tiles = links.map(function (a, i) {
        var img = a.querySelector('img');
        return { i: i, src: a.getAttribute('href'), title: a.querySelector('span').textContent, phone: a.parentNode.classList.contains('ph'), ratio: img.height / img.width || img.getAttribute('height') / img.getAttribute('width'), tex: null, a: 0, hot: 1 };
    });
    tiles.forEach(function (t) { var im = links[t.i].querySelector('img'); t.ratio = im.getAttribute('height') / im.getAttribute('width'); });

    /* -------------------------------------------------------------- layout */
    var vw, vh, dpr, W, G, cols, total;
    function layout() {
        vw = window.innerWidth; vh = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, vw < 800 ? 2 : 1.75);
        canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
        W = vw < vh * 0.9 ? vw * 0.8 : Math.min(vw * 0.47, vh * 0.92);
        G = Math.max(8, W * 0.02);
        var wide = tiles.filter(function (t) { return !t.phone; }), tall = tiles.filter(function (t) { return t.phone; });
        /* wide · tall · wide · tall · wide; the homepage tops the middle column */
        cols = [{ w: W, s: 0.36, t: [] }, { w: W * 0.31, s: 0.2, t: [] }, { w: W, s: 0, t: [] }, { w: W * 0.31, s: 0.52, t: [] }, { w: W, s: 0.62, t: [] }];
        wide.forEach(function (t, i) { cols[[2, 0, 4][i % 3]].t.push(t); });
        tall.forEach(function (t, i) { cols[[1, 3][i % 2]].t.push(t); });
        cols = cols.filter(function (c) { return c.t.length; });
        total = 0;
        cols.forEach(function (c) {
            c.x = total; total += c.w + G; c.h = 0;
            c.t.forEach(function (t) { t.w = c.w; t.h = c.w * t.ratio; t.x = c.x; t.y = c.h; t.col = c; c.h += t.h + G; });
            c.t.forEach(function (t) { t.y -= c.s * W * 0.625; });
        });
    }
    layout();
    var home = tiles[0];
    var cam = { x: home.x + home.w / 2, y: home.y + home.h / 2, z: 1 }, to = { x: cam.x, y: cam.y, z: 1 };
    var cover = function () { return Math.max(vw / home.w, vh / home.h); };

    /* --------------------------------------------------------------- WebGL */
    var VS = '#version 300 es\nprecision highp float;in vec2 q;uniform vec4 r;uniform vec2 cam,view;uniform float z,k;out vec2 uv;out vec2 sp;' +
        'void main(){vec2 p=(r.xy+q*r.zw-cam)*z;vec2 n=p/(length(view)*.5);float d=min(dot(n,n),2.);p*=1.-k*d;sp=p/view;uv=q;gl_Position=vec4(p.x/view.x*2.,-p.y/view.y*2.,0.,1.);}';
    var FS = '#version 300 es\nprecision highp float;in vec2 uv;in vec2 sp;uniform sampler2D t;uniform vec2 size,shift;uniform float a,lit,rad,shade;out vec4 o;' +
        'void main(){vec2 p=uv*size,h=size*.5;vec2 d=abs(p-h)-h+rad;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-rad;float m=1.-smoothstep(-.8,.8,s/max(fwidth(s),.0001));' +
        'vec3 c=vec3(texture(t,uv+shift).r,texture(t,uv).g,texture(t,uv-shift).b);c=mix(vec3(.13,.135,.15),c,a);float e=1.-shade*smoothstep(.12,.62,dot(sp,sp)*1.6);o=vec4(c*lit*e,1.)*m;}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    var pr, U = {}, N = 18, count, blank, aniso;
    function setup() {
        pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
        ['r', 'cam', 'view', 'z', 'k', 'size', 'shift', 'a', 'lit', 'rad', 'shade'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
        /* A fine grid, so straight edges can bend. */
        var v = [], id = [], x, y;
        for (y = 0; y <= N; y++) for (x = 0; x <= N; x++) v.push(x / N, y / N);
        for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var b = y * (N + 1) + x; id.push(b, b + 1, b + N + 1, b + 1, b + N + 2, b + N + 1); }
        count = id.length;
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(id), gl.STATIC_DRAW);
        var l = gl.getAttribLocation(pr, 'q'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        aniso = gl.getExtension('EXT_texture_filter_anisotropic');
        blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([33, 34, 38, 255]));
    }
    try { setup(); } catch (e) { body.classList.remove('wall-page'); return; }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dead = true; body.classList.remove('wall-page', 'is-open', 'is-info'); });
    var dead = false;

    /* Pictures load a few at a time and go to the graphics card one per frame. */
    var ready = [], queue = tiles.slice().sort(function (a, b) { return a === home ? -1 : b === home ? 1 : dist(a) - dist(b); });
    function dist(t) { return Math.hypot(t.x + t.w / 2 - cam.x, t.y + t.h / 2 - cam.y); }
    function load(t) {
        return fetch(t.src).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
            .then(function (b) { return vw < 800 && !t.phone ? createImageBitmap(b, { resizeWidth: 1080, resizeQuality: 'high' }) : createImageBitmap(b); })
            .then(function (m) { ready.push([t, m]); }, function () {});
    }
    function pump() { var t = queue.shift(); return t && load(t).then(pump); }
    load(queue.shift()).then(function () { for (var i = 0; i < 5; i++) pump(); });
    function upload() {
        var x = ready.shift(); if (!x) return;
        var t = x[0]; t.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x[1]); if (x[1].close) x[1].close();
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }

    /* --------------------------------------------------------------- state */
    var LENS = 0.15, open = null, flat = 1, drag = null, vel = { x: 0, y: 0 }, idle = 0, intro = -1, over = null, mouse = null, last = 0, dirty = true;
    var ease = function (x) { return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; };
    /* Every copy of every tile that can be on screen. */
    function each(fn) {
        var hw = vw / cam.z * 0.64 + 40, hh = vh / cam.z * 0.68 + 40;
        cols.forEach(function (c) {
            for (var n = Math.floor((cam.x - hw - c.x - c.w) / total); c.x + n * total < cam.x + hw; n++) {
                var ox = n * total; if (c.x + ox + c.w < cam.x - hw) continue;
                c.t.forEach(function (t) {
                    for (var m = Math.floor((cam.y - hh - t.y - t.h) / c.h); t.y + m * c.h < cam.y + hh; m++) if (t.y + m * c.h + t.h > cam.y - hh) fn(t, t.x + ox, t.y + m * c.h);
                });
            }
        });
    }
    var lens = function () { return LENS * (1 - flat); };
    function toWorld(px, py) {
        var x = px - vw / 2, y = py - vh / 2, h = Math.hypot(vw, vh) / 2, ux = x, uy = y, k = lens();
        for (var i = 0; i < 6; i++) { var d = Math.min((ux * ux + uy * uy) / (h * h), 2), f = 1 - k * d; ux = x / f; uy = y / f; }
        return [cam.x + ux / cam.z, cam.y + uy / cam.z];
    }
    function at(px, py) { var w = toWorld(px, py), hit = null; each(function (t, x, y) { if (w[0] >= x && w[0] <= x + t.w && w[1] >= y && w[1] <= y + t.h) hit = { t: t, x: x, y: y }; }); return hit; }

    function frame(now) {
        if (dead) return;
        requestAnimationFrame(frame);
        var dt = Math.min(50, now - (last || now)) / 1000; last = now;
        if (ready.length) { upload(); dirty = true; }
        if (intro < 0) {
            if (!home.tex) return;
            home.a = 1; intro = reduce ? 1 : 0; cam.z = cover(); canvas.classList.add('on');
            setTimeout(function () { first.style.visibility = 'hidden'; }, 60);
        }
        if (intro < 1) {
            intro = Math.min(1, intro + dt / 2.1);
            var p = ease(Math.max(0, (intro - 0.12) / 0.88)); cam.z = cover() + (1 - cover()) * p; flat = 1 - p; dirty = true;
            if (intro < 1) { draw(now); return; }
        }
        if (!drag && !open && !reduce && !body.classList.contains('is-info')) { idle += dt; if (idle > 1.4) { var s = Math.min(1, (idle - 1.4) / 2) * dt * W * 0.022; to.x += s; to.y += s * 0.7; } }
        var f = reduce ? 1 : 1 - Math.exp(-dt * (open ? 5.5 : 9)), ox = cam.x, oy = cam.y, oz = cam.z;
        cam.x += (to.x - cam.x) * f; cam.y += (to.y - cam.y) * f;
        to.z = open ? fit(open.t) : drag && drag.moved && !reduce ? 0.93 : 1;
        cam.z += (to.z - cam.z) * (reduce ? 1 : 1 - Math.exp(-dt * 5.5));
        var ft = open ? 1 : 0, oflat = flat; flat += (ft - flat) * (reduce ? 1 : 1 - Math.exp(-dt * 6));
        vel.x += (((cam.x - ox) / Math.max(dt, 0.004)) - vel.x) * 0.3; vel.y += (((cam.y - oy) / Math.max(dt, 0.004)) - vel.y) * 0.3;
        if (Math.abs(cam.x - ox) + Math.abs(cam.y - oy) > 0.01 || Math.abs(cam.z - oz) > 0.00005 || Math.abs(flat - oflat) > 0.0005) dirty = true;
        if (mouse && !drag && !open) { var h = at(mouse[0], mouse[1]); if ((h && h.t) !== over) { over = h && h.t; dirty = true; } } else if (over) { over = null; dirty = true; }
        if (dirty) draw(now);
    }
    function fit(t) { var room = vw < 720 ? [vw - 24, vh - 190] : [vw - 120, vh - 170]; return Math.min(room[0] / t.w, room[1] / t.h); }
    function draw() {
        var busy = false;
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0.047, 0.05, 0.06, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(U.cam, cam.x, cam.y); gl.uniform2f(U.view, vw, vh); gl.uniform1f(U.z, cam.z); gl.uniform1f(U.k, lens()); gl.uniform1f(U.shade, 0.3 * (1 - flat));
        tiles.forEach(function (t) {
            if (t.tex && t.a < 1) { t.a = Math.min(1, t.a + (reduce ? 1 : 0.05)); busy = true; }
            var want = over === t ? 1.018 : 1; if (Math.abs(want - t.hot) > 0.0005) { t.hot += (want - t.hot) * (reduce ? 1 : 0.16); busy = true; } else t.hot = want;
        });
        var sx = reduce ? 0 : Math.max(-0.011, Math.min(0.011, vel.x / vw * 0.0028)) * (1 - flat), sy = reduce ? 0 : Math.max(-0.011, Math.min(0.011, vel.y / vh * 0.0022)) * (1 - flat);
        each(function (t, x, y) {
            var lit = 1, gx = t.w * (t.hot - 1) / 2, gy = t.h * (t.hot - 1) / 2;
            if (open && !(open.t === t && Math.abs(open.x - x) < 2 && Math.abs(open.y - y) < 2)) lit *= 1 - 0.88 * flat;
            gl.bindTexture(gl.TEXTURE_2D, t.tex || blank);
            gl.uniform4f(U.r, x - gx, y - gy, t.w + gx * 2, t.h + gy * 2); gl.uniform2f(U.size, t.w, t.h); gl.uniform1f(U.rad, t.phone ? W * 0.022 : W * 0.012); gl.uniform1f(U.a, t.a); gl.uniform1f(U.lit, lit);
            gl.uniform2f(U.shift, sx, sy);
            gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        });
        dirty = busy;
    }

    /* ---------------------------------------------------- opening a screen */
    var bar = $('.wall-view'), barT = bar.querySelector('b'), barN = bar.querySelector('span');
    function show(hit) {
        open = hit; to.x = hit.x + hit.t.w / 2; to.y = hit.y + hit.t.h / 2; over = null; dirty = true;
        body.classList.add('is-open'); bar.hidden = false; barT.textContent = hit.t.title; barN.textContent = (hit.t.i + 1) + ' of ' + tiles.length;
    }
    function shut() { if (!open) return; open = null; idle = 0; dirty = true; body.classList.remove('is-open'); bar.hidden = true; }
    /* The nearest copy of a given screen. */
    function near(i) {
        var t = tiles[(i + tiles.length) % tiles.length];
        return { t: t, x: t.x + Math.round((cam.x - t.x - t.w / 2) / total) * total, y: t.y + Math.round((cam.y - t.y - t.h / 2) / t.col.h) * t.col.h };
    }
    bar.querySelector('.wall-prev').addEventListener('click', function () { if (open) show(near(open.t.i - 1)); });
    bar.querySelector('.wall-next').addEventListener('click', function () { if (open) show(near(open.t.i + 1)); });
    bar.querySelector('.wall-shut').addEventListener('click', shut);

    /* ------------------------------------------------------- mouse and touch */
    stage.addEventListener('pointerdown', function (e) {
        if (e.button || intro < 1 || drag) return;
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, vx: 0, vy: 0, t: performance.now() };
        stage.setPointerCapture(e.pointerId); info(false);
    });
    stage.addEventListener('pointermove', function (e) {
        mouse = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null;
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return;
        if (!drag.moved) { drag.moved = true; drag.x = e.clientX; drag.y = e.clientY; shut(); body.classList.add('is-moved'); }
        var now = performance.now(), dt = Math.max(1, now - drag.t), dx = (e.clientX - drag.x) / cam.z, dy = (e.clientY - drag.y) / cam.z;
        to.x -= dx * 1.15; to.y -= dy * 1.15;
        drag.vx = drag.vx * 0.6 + dx / dt * 0.4; drag.vy = drag.vy * 0.6 + dy / dt * 0.4;
        drag.x = e.clientX; drag.y = e.clientY; drag.t = now; idle = 0;
    });
    function up(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag; drag = null; idle = 0; dirty = true;
        if (d.moved) { if (!reduce && performance.now() - d.t < 90) { to.x -= d.vx * 300; to.y -= d.vy * 300; } return; }
        if (e.type === 'pointercancel') return;
        if (open) { shut(); return; }
        var hit = at(e.clientX, e.clientY); if (hit) show(hit);
    }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    stage.addEventListener('pointerleave', function () { mouse = null; });
    stage.addEventListener('wheel', function (e) {
        e.preventDefault(); if (intro < 1) return;
        var u = e.deltaMode ? 34 : 1; if (open) { if (Math.abs(e.deltaX) + Math.abs(e.deltaY) < 12) return; shut(); }
        to.x += e.deltaX * u; to.y += e.deltaY * u; idle = 0; body.classList.add('is-moved');
    }, { passive: false });

    /* ------------------------------------------------- the panel and the keys */
    var more = $('.wall-more'), panel = $('.wall-info');
    function info(on) {
        if (body.classList.contains('is-info') === on) return;
        body.classList.toggle('is-info', on); more.setAttribute('aria-expanded', on ? 'true' : 'false'); idle = 0;
        if (on) { shut(); panel.querySelector('.wall-close').focus({ preventScroll: true }); } else if (panel.contains(document.activeElement)) more.focus({ preventScroll: true });
    }
    more.addEventListener('click', function () { info(!body.classList.contains('is-info')); });
    panel.querySelector('.wall-close').addEventListener('click', function () { info(false); });
    links.forEach(function (a, i) { a.addEventListener('click', function (e) { if (dead || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); info(false); show(near(i)); bar.querySelector('.wall-next').focus({ preventScroll: true }); }); });
    document.addEventListener('keydown', function (e) {
        if (dead || e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === 'Escape') { if (body.classList.contains('is-info')) info(false); else shut(); return; }
        if (body.classList.contains('is-info') || intro < 1) return;
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (d) { e.preventDefault(); if (open) show(near(open.t.i + (d[0] || d[1]))); else { to.x += d[0] * W * 0.5; to.y += d[1] * W * 0.4; idle = 0; body.classList.add('is-moved'); } }
        else if (e.key === 'Enter' && !open && (document.activeElement === body || !document.activeElement)) { var h = at(vw / 2, vh / 2); if (h) show(h); }
    });
    window.addEventListener('resize', function () {
        var i = open ? open.t.i : -1, ox = cam.x / W, oy = cam.y / W; layout();
        cam.x = to.x = ox * W; cam.y = to.y = oy * W; if (i >= 0) show(near(i)); dirty = true;
    });
    window.gaathaWall = { state: function () { return { intro: intro, open: open && open.t.title, loaded: tiles.filter(function (t) { return t.tex; }).length, of: tiles.length, x: cam.x, y: cam.y, z: cam.z }; } };
    requestAnimationFrame(frame);
})();
