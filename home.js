/* Homepage: the opening, and the laptop that opens as you scroll. */
(function () {
    'use strict';
    var root = document.documentElement, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cl = function (x) { return Math.max(0, Math.min(1, x)); }, P = function (t, a, b) { return cl((t - a) / (b - a)); }, mix = function (a, b, p) { return a + (b - a) * p; };
    var io5 = function (x) { return x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2; }, io = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }, out = function (x) { return 1 - Math.pow(1 - x, 4); };

    /* ------------------------------------------------------------ opening */
    /* 0.1 s  a gold line is drawn    0.6 s  गाथा hangs from it
       1.5 s  arch behind arch opens on to the page while the word goes to its place */
    function opening() {
        var box = document.querySelector('.intro'), word = document.querySelector('.hx-word svg');
        if (!root.classList.contains('intro-on')) return;
        /* On a slow phone or a slow line the page comes first: no waiting for an opening. */
        var line = navigator.connection || {};
        if (!box || !word || performance.now() > 2000 || line.saveData || /2g|3g/.test(line.effectiveType || '')) { root.classList.remove('intro-on'); return; }
        box.style.animation = 'none';
        var NS = 'http://www.w3.org/2000/svg', el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
        var vw = 0, vh = 0, home, start, svg = el('svg', { width: '100%', height: '100%' }), defs = el('defs', {}, svg);
        var glow = el('radialGradient', { id: 'inGlow', cx: '50%', cy: '46%', r: '62%' }, defs); [['0', '#2b1a0a'], ['1', '#0b0907']].forEach(function (c) { el('stop', { offset: c[0], 'stop-color': c[1] }, glow); });
        /* back to front: the last one painted is the dark screen we start on */
        [['inIvory', '#FFF9EC', '#F1D9A9'], ['inGold', '#FFC95A', '#D98209'], ['inBrown', '#A85F16', '#4A2507']].forEach(function (c) { var q = el('radialGradient', { id: c[0], gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: 1 }, defs); el('stop', { offset: 0.15, 'stop-color': c[1] }, q); el('stop', { offset: 1, 'stop-color': c[2] }, q); });
        var DOORS = [['inIvory', 0.27, '#FFFFFF'], ['inGold', 0.18, '#FFF1C9'], ['inBrown', 0.09, '#FFD27A'], ['inGlow', 0, '#F0A53A']].map(function (d) { return { p: el('path', { fill: 'url(#' + d[0] + ')', 'fill-rule': 'evenodd', stroke: d[2], 'stroke-width': 2 }, svg), late: d[1] }; });
        var metal = el('linearGradient', { id: 'inMetal', gradientUnits: 'userSpaceOnUse', x1: 0, y1: -700, x2: 700, y2: 0, spreadMethod: 'reflect' }, defs);
        var FLAT = [239, 165, 27], stops = [[0, [150, 82, 12]], [0.22, [240, 158, 28]], [0.42, [255, 232, 160]], [0.52, [246, 172, 40]], [0.78, [176, 100, 16]], [1, [240, 160, 30]]].map(function (s) { return { c: s[1], e: el('stop', { offset: s[0] }, metal) }; });
        var clip = el('clipPath', { id: 'inClip', clipPathUnits: 'userSpaceOnUse' }, defs), cut = el('polygon', {}, clip);
        var g = el('g', { fill: 'url(#inMetal)' }, svg), bar = el('rect', { y: -642 }, g), ends = [el('rect', { y: -642, height: 104 }, g), el('rect', { y: -642, height: 104 }, g)], hang = el('g', { 'clip-path': 'url(#inClip)' }, g); hang.appendChild(word.querySelector('path').cloneNode(true));
        box.appendChild(svg);

        /* a cusped jharokha arch with a crown lobe in the middle */
        function arch(cx, half, top, foot) {
            var h = half * 1.12, n = 4, key = [], pts = [], i, u;
            function lobe(a, b, bulge) { var dx = b[0] - a[0], dy = b[1] - a[1], k, s; for (k = 0; k <= 10; k++) { s = Math.sin(k / 10 * Math.PI) * bulge; pts.push([a[0] + dx * k / 10 - dy * s, a[1] + dy * k / 10 + dx * s]); } }
            for (i = 0; i <= n; i++) { u = i / (n + 0.5); key.push([-half * Math.pow(Math.cos(u * Math.PI / 2), 0.85), h * 0.16 + h * 0.78 * Math.pow(Math.sin(u * Math.PI / 2), 1.15)]); }
            for (i = 1; i <= n; i++) lobe(key[i - 1], key[i], 0.24);
            u = pts.length; lobe(key[n], [-key[n][0], key[n][1]], 0.34);
            for (i = u - 1; i >= 0; i--) pts.push([-pts[i][0], pts[i][1]]);
            return 'M' + (cx - half).toFixed(1) + ' ' + foot + 'L' + pts.map(function (p) { return (cx + p[0]).toFixed(1) + ' ' + (top + h - p[1]).toFixed(1); }).join('L') + 'L' + (cx + half).toFixed(1) + ' ' + foot + 'Z';
        }
        function size() {
            vw = root.clientWidth; vh = window.innerHeight; var r = word.getBoundingClientRect(); home = { x: r.left, y: r.top, k: r.width / 1828 };
            ['inIvory', 'inGold', 'inBrown'].forEach(function (id) { var q = svg.querySelector('#' + id); q.setAttribute('cx', vw / 2); q.setAttribute('cy', vh * 0.8); q.setAttribute('r', Math.max(vw, vh) * 0.72); });
            var w = Math.min(vw * 0.72, vh * 1.15, 860); start = { x: (vw - w) / 2, y: vh / 2 - w * 0.2, k: w / 1828 };
        }
        function draw(t) {
            var i, open = io5(P(t, 1.45, 2.5)), go = io(P(t, 1.55, 2.5)), flat = P(t, 2.0, 2.5), line = io(P(t, 0.1, 0.75)), thick = mix(7, 104, io(P(t, 0.5, 0.95))), dive = P(t, 0.62, 1.4), shine = mix(-1500, 2100, P(t, 0.5, 2.2));
            DOORS.forEach(function (d) { var p = io5(P(t, 1.42 + d.late, 2.42 + d.late)), half = mix(0, Math.max(vw * 0.78, vh * 0.62), p), top = mix(vh * 1.02, -half * 1.12 - 60, Math.pow(p, 0.8)); d.p.setAttribute('d', 'M-9 -9H' + (vw + 9) + 'V' + (vh + 9) + 'H-9Z' + (p > 0 ? arch(vw / 2, half, top, vh + 200) : '')); });
            var k = Math.exp(mix(Math.log(start.k), Math.log(home.k), go)), x = mix(start.x, home.x, go), y = mix(start.y, home.y, go) + 0;
            g.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + k.toFixed(5) + ') translate(10 642)');
            var reach = 9000 * line * line; bar.setAttribute('x', 904 - reach - 0.01); bar.setAttribute('width', reach * 2 + 0.02); bar.setAttribute('height', thick);
            /* once the letters hang, the line is only what lies left and right of them */
            var own = P(dive, 0.85, 1); bar.setAttribute('opacity', 1 - own); ends.forEach(function (e, j) { e.setAttribute('visibility', own > 0 ? 'visible' : 'hidden'); e.setAttribute('x', j ? 1812 : -9000); e.setAttribute('width', 8994); });
            /* the letters come down left to right */
            var a = -700 + 900 * out(P(dive, 0, 0.62)), b = -700 + 900 * out(P(dive, 0.2, 0.82)), c = -700 + 900 * out(P(dive, 0.38, 1)); cut.setAttribute('points', '-40,-760 -40,' + a + ' 420,' + a + ' 860,' + b + ' 1320,' + ((b + c) / 2) + ' 1880,' + c + ' 1880,-760');
            metal.setAttribute('gradientTransform', 'translate(' + shine.toFixed(1) + ' 0)'); stops.forEach(function (s) { s.e.setAttribute('stop-color', 'rgb(' + s.c.map(function (v, j) { return Math.round(mix(v, FLAT[j], flat)); }).join(',') + ')'); });
            return open;
        }
        size(); draw(0); box.style.background = 'none'; root.classList.add('intro-run');
        var END = 2.78, t = 0, last = 0, fast = 1, freed = false, over = false;
        function free() { if (freed) return; freed = true; root.classList.add('intro-free'); }
        function finish() { if (over) return; over = true; free(); root.classList.remove('intro-on', 'intro-run'); root.classList.add('intro-done'); box.remove(); ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { window.removeEventListener(e, hurry); }); window.removeEventListener('resize', size); }
        /* anyone in a hurry gets to the page at once */
        function hurry() { fast = 3.2; if (t < 1.2) t = 1.2; }
        ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { window.addEventListener(e, hurry, { passive: true }); });
        window.addEventListener('resize', size);
        function step(now) { if (over) return; var dt = last ? Math.min(0.25, (now - last) / 1000) : 0; last = now; t += dt * fast; if (window.scrollY > 2) size(); draw(t); if (t > 1.95) free(); if (t >= END) return finish(); requestAnimationFrame(step); }
        requestAnimationFrame(step); setTimeout(finish, 6000);
        /* a hidden tab gets no frames: do not leave it waiting */
        document.addEventListener('visibilitychange', function () { if (document.hidden) finish(); });
        window.gaathaIntro = { draw: function (x) { over = true; draw(x); if (x > 1.95) free(); }, end: function () { over = false; finish(); } };
    }
    opening();

    /* -------------------------------------------- the laptop that opens */
    /* The section stays put while the page scrolls past it, and the scroll turns the frames. */
    (function () {
        var sec = document.querySelector('.scene'), cv = sec && sec.querySelector('canvas');
        if (!cv || reduce || !('IntersectionObserver' in window)) return;
        var c = cv.getContext('2d'), N = 40, kind = '', set = [], want = 0, seen = -1, at = 0, on = false, nodes = sec.querySelectorAll('.flow-node'), flow = sec.querySelector('.flow'), copy = sec.querySelector('.scene-copy');
        root.classList.add('scene-on');
        function pick() { return window.innerWidth <= 760 ? 't' : 'w'; }
        /* every eighth frame first, then the ones between, so there is always something close to show */
        function load() {
            var k = pick(); if (k === kind) return; kind = k; set = []; seen = -1; var order = [], s, i;
            for (s = 8; s >= 1; s = s / 2) for (i = 0; i < N; i += s) if (order.indexOf(i) < 0) order.push(i);
            if (order.indexOf(N - 1) > 4) { order.splice(order.indexOf(N - 1), 1); order.splice(4, 0, N - 1); }
            var mine = set, live = 0; (function next() { while (live < 6 && order.length) { (function (n) { var m = new Image(); live++; m.onload = m.onerror = function () { live--; if (m.naturalWidth) mine[n] = m; if (mine === set) { seen = -1; } next(); }; m.src = '/assets/home/open/' + k + (n < 10 ? '0' : '') + n + '.webp'; })(order.shift()); } })();
        }
        function size() { var d = Math.min(window.devicePixelRatio || 1, 2), b = cv.getBoundingClientRect(); cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); seen = -1; if (kind) load(); }
        function paint(n) {
            var m = null, k; for (k = 0; k < N && !m; k++) m = set[n - k] || set[n + k]; if (!m) return; var id = kind + set.indexOf(m); if (id === seen) return; seen = id;
            var W = cv.width, H = cv.height, s = Math.max(W / m.naturalWidth, H / m.naturalHeight); if (kind === 'w') s = Math.min(s, H / m.naturalHeight * 1.12);
            var w = m.naturalWidth * s, h = m.naturalHeight * s; c.clearRect(0, 0, W, H); c.drawImage(m, (W - w) / 2, kind === 'w' ? H - h : (H - h) / 2, w, h);
        }
        function tick() {
            if (!on) return; var r = sec.getBoundingClientRect(), vh = window.innerHeight, p = cl((-r.top + vh * 0.35) / Math.max(1, r.height - vh * 0.75));
            want += (p - want) * 0.18; if (Math.abs(p - want) < 0.0008) want = p; paint(Math.round(io(P(want, 0.04, 0.78)) * (N - 1)));
            sec.style.setProperty('--open', io(P(want, 0.04, 0.78)).toFixed(3)); var f = P(want, 0.56, 0.96); flow.style.setProperty('--p', f.toFixed(3)); Array.prototype.forEach.call(nodes, function (n, i) { n.classList.toggle('lit', f > 0 && f >= i / (nodes.length - 1) - 0.02); });
            at = requestAnimationFrame(tick);
        }
        new IntersectionObserver(function (e) { if (e[0].isIntersecting) load(); }, { rootMargin: '120% 0px' }).observe(sec);
        new IntersectionObserver(function (e) { var now = e[e.length - 1].isIntersecting; if (now === on) return; on = now; if (on) at = requestAnimationFrame(tick); else cancelAnimationFrame(at); }).observe(sec);
        size(); window.addEventListener('resize', size);
    })();

    /* A link to a part of the form that is folded away opens it. */
    var type = /[?&]type=/.test(location.search), more = document.querySelector('.cf-more'); if (type && more) more.open = true;
})();
