/* ==========================================================================
   gaa-tha — minimal interaction layer
   Small, passive and dependency-free. Everything degrades to plain HTML.
   ========================================================================== */
(function () {
    'use strict';

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------------------------- Reveal on scroll --------------------------- */
    var io = null;
    if ('IntersectionObserver' in window && !reduce) {
        io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('in');
                io.unobserve(e.target);
                /* Drop the stagger delay once landed so hover states respond at once. */
                (function (el) { setTimeout(function () { if (!el.classList.contains('split')) el.style.removeProperty('--d'); }, 2000); })(e.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }

    function observe(scope) {
        var els = (scope || document).querySelectorAll('.reveal');
        for (var i = 0; i < els.length; i++) {
            if (els[i].classList.contains('in')) continue;
            if (io) io.observe(els[i]); else els[i].classList.add('in');
        }
    }

    /* Stagger children of any [data-stagger] group. */
    document.querySelectorAll('[data-stagger]').forEach(function (group) {
        var step = parseFloat(group.dataset.stagger) || 0.06;
        Array.prototype.forEach.call(group.children, function (c, i) {
            c.style.setProperty('--d', (i * step).toFixed(3) + 's');
        });
    });

    observe(document);
    /* Public hook used by the Firebase data layer for injected cards. */
    window.gaathaObserveReveals = observe;

    /* --------------------------- Headline word rise --------------------------- */
    /* Wraps each word of a headline so it can rise from its own baseline. Runs
       only with motion allowed; nested markup (accents, line spans) is kept. */
    function splitWords(el) {
        var i = 0;
        (function walk(node) {
            Array.prototype.slice.call(node.childNodes).forEach(function (n) {
                if (n.nodeType === 3) {
                    var parts = n.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
                    parts.forEach(function (p) {
                        if (!p) return;
                        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
                        var w = document.createElement('span'); w.className = 'w';
                        var inner = document.createElement('i'); inner.textContent = p;
                        inner.style.setProperty('--i', i++);
                        w.appendChild(inner); frag.appendChild(w);
                    });
                    node.replaceChild(frag, n);
                } else if (n.nodeType === 1 && n.tagName !== 'BR' && n.tagName !== 'SVG') { walk(n); }
            });
        })(el);
        el.classList.add('split');
    }
    if (io) {
        document.querySelectorAll('h1, .section-title, .footer-cta h2').forEach(function (el) {
            if (el.closest('.prose') || el.closest('.stmt-art') || el.querySelector('img, svg, picture')) return;
            splitWords(el);
            if (!el.classList.contains('in')) io.observe(el);
        });
    }

    /* ------------------------- Pointer light on cards ------------------------ */
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine && !reduce) {
        document.addEventListener('pointermove', function (e) {
            var c = e.target.closest && e.target.closest('.card, .ccard, .bpost');
            if (!c) return;
            var r = c.getBoundingClientRect();
            c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            c.style.setProperty('--my', (e.clientY - r.top) + 'px');
            c.style.setProperty('--ty', (((e.clientX - r.left) / r.width - 0.5) * 5).toFixed(2) + 'deg');
            c.style.setProperty('--tx', (((e.clientY - r.top) / r.height - 0.5) * -4).toFixed(2) + 'deg');
        }, { passive: true });

        /* The hero reel tilts a few degrees toward the pointer. */
        var frame = document.querySelector('.hero-frame');
        if (frame) {
            var host = frame.closest('.hero') || frame;
            host.addEventListener('pointermove', function (e) {
                var r = frame.getBoundingClientRect();
                var x = (e.clientX - r.left - r.width / 2) / r.width;
                var y = (e.clientY - r.top - r.height / 2) / r.height;
                frame.style.setProperty('--ry', (Math.max(-1, Math.min(1, x)) * 5).toFixed(2) + 'deg');
                frame.style.setProperty('--rx', (Math.max(-1, Math.min(1, y)) * -4).toFixed(2) + 'deg');
            }, { passive: true });
            host.addEventListener('pointerleave', function () {
                frame.style.setProperty('--ry', '0deg'); frame.style.setProperty('--rx', '0deg');
            });
        }

        /* Large buttons lean toward the pointer. */
        document.querySelectorAll('.btn-lg, .nav-cta, .hero-actions .btn').forEach(function (b) {
            b.addEventListener('pointermove', function (e) {
                var r = b.getBoundingClientRect();
                b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1) + 'px,' +
                    ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px)';
            });
            b.addEventListener('pointerleave', function () { b.style.transform = ''; });
        });
    }

    /* ------------------------------ Count-up -------------------------------- */
    function countUp(el) {
        var raw = el.dataset.count;
        var num = parseFloat(raw);
        var suffix = el.dataset.suffix || '';
        if (isNaN(num)) { el.textContent = raw + suffix; return; }
        var dur = 1500, start = 0;
        function tick(now) {
            if (!start) start = now;
            var t = Math.min((now - start) / dur, 1);
            var eased = 1 - Math.pow(1 - t, 3);
            var val = num >= 100 ? Math.round(num * eased)
                                 : Math.round(num * eased * 10) / 10;
            el.textContent = val + suffix;
            if (t < 1) requestAnimationFrame(tick);
            else el.textContent = raw + suffix;
        }
        requestAnimationFrame(tick);
    }

    var counters = document.querySelectorAll('[data-count]');
    if (counters.length) {
        if (reduce || !('IntersectionObserver' in window)) {
            counters.forEach(function (el) { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
        } else {
            var cIO = new IntersectionObserver(function (entries) {
                entries.forEach(function (e) {
                    if (!e.isIntersecting) return;
                    countUp(e.target);
                    cIO.unobserve(e.target);
                });
            }, { threshold: 0.5 });
            counters.forEach(function (el) { cIO.observe(el); });
        }
    }

    /* --------------------- Nav border + scroll progress ---------------------- */
    var nav = document.querySelector('.nav');
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);

    var ticking = false, shrunk = null, lastY = window.scrollY;
    var ghost = document.querySelector('.stmt-ghost');
    var ghostTop = ghost ? ghost.getBoundingClientRect().top + window.scrollY : 0;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            var y = window.scrollY;
            var shrink = y > 24;
            if (nav) {
                if (y > lastY + 6 && y > 320) nav.classList.add('nav-away');
                else if (y < lastY - 6 || y <= 320) nav.classList.remove('nav-away');
            }
            if (ghost && !reduce) ghost.style.transform = 'translate3d(' + (-(y - ghostTop) * 0.06).toFixed(1) + 'px,0,0)';
            lastY = y;
            if (nav && shrink !== shrunk) { shrunk = shrink; nav.classList.toggle('shrink', shrink); }
            var max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
            ticking = false;
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ------------------------------ Mobile menu ------------------------------ */
    /* The bar stays above the drawer, so the same toggle opens and closes it. */
    var toggle = document.querySelector('.menu-toggle');
    var menu = document.querySelector('.mobile-menu');
    if (toggle && menu) {
        var isOpen = function () { return menu.classList.contains('open'); };
        var openMenu = function () {
            menu.classList.add('open');
            menu.setAttribute('aria-hidden', 'false');
            toggle.setAttribute('aria-expanded', 'true');
            toggle.setAttribute('aria-label', 'Close menu');
            document.body.classList.add('menu-open');
            document.body.style.overflow = 'hidden';
        };
        var closeMenu = function () {
            menu.classList.remove('open');
            menu.setAttribute('aria-hidden', 'true');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.setAttribute('aria-label', 'Open menu');
            document.body.classList.remove('menu-open');
            document.body.style.overflow = '';
        };
        toggle.addEventListener('click', function () { if (isOpen()) closeMenu(); else openMenu(); });
        menu.addEventListener('click', function (e) {
            if (e.target.closest('a')) closeMenu();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && isOpen()) { closeMenu(); toggle.focus(); }
        });
        /* Rotating to a desktop width with the drawer open must not leave the page locked. */
        var wide = window.matchMedia('(min-width: 961px)');
        var onWide = function () { if (wide.matches && isOpen()) closeMenu(); };
        if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
    }

    /* ------------------------------ FAQ accordion ---------------------------- */
    document.querySelectorAll('.faq-q').forEach(function (btn) {
        btn.addEventListener('click', function () {
            var item = btn.closest('.faq-item');
            if (!item) return;
            var wasOpen = item.classList.contains('open');
            var list = item.closest('.faq-list') || document;
            list.querySelectorAll('.faq-item').forEach(function (x) {
                x.classList.remove('open');
                var b = x.querySelector('.faq-q');
                if (b) b.setAttribute('aria-expanded', 'false');
            });
            if (!wasOpen) {
                item.classList.add('open');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });

    /* ------------------------------ Back to top ------------------------------ */
    var toTop = document.querySelector('.to-top');
    if (toTop) {
        toTop.addEventListener('click', function (e) {
            e.preventDefault();
            if (window.gaathaLenis) window.gaathaLenis.scrollTo(0);
            else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        });
    }

    /* ------------------------------- Misc ------------------------------------ */
    document.querySelectorAll('[data-year]').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });
})();

/* ==========================================================================
   Motion layer — smooth scroll, scroll-linked type, ticker, pointer ring.
   Every effect is skipped under prefers-reduced-motion.
   ========================================================================== */
(function () {
    'use strict';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (/admin|manage/.test(location.pathname)) return;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* Rows of cards arrive one after another, left to right. */
    var seen = [];
    document.querySelectorAll('.reveal').forEach(function (el) {
        var p = el.parentNode;
        if (!p || p.hasAttribute('data-stagger') || el.style.getPropertyValue('--d')) return;
        var k = seen.indexOf(p); if (k < 0) { seen.push(p); p._n = 0; }
        var cols = Math.max(1, Math.round(p.clientWidth / Math.max(1, el.offsetWidth)));
        if (cols > 1) el.style.setProperty('--d', ((p._n % cols) * 0.09).toFixed(2) + 's');
        p._n++;
    });

    /* Paragraphs marked data-scrub light up word by word with the scroll. */
    var scrubs = [];
    document.querySelectorAll('[data-scrub]').forEach(function (el) {
        var words = el.textContent.trim().split(/\s+/);
        el.setAttribute('aria-label', el.textContent.trim());
        el.innerHTML = words.map(function (w) { return '<span class="sc" aria-hidden="true">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; }).join(' ');
        scrubs.push({ el: el, w: el.querySelectorAll('.sc'), n: -1 });
    });

    /* Blocks marked data-progress (and the footer call-to-action) get --p, 0 → 1,
       as they travel up through the viewport. */
    var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-progress], .footer-cta'));
    var flowNodes = document.querySelectorAll('.flow-node');

    /* Practice index: rows open one at a time on desktop, and the picture
       follows the row being hovered or opened. */
    var prows = document.querySelectorAll('.prow'), pimgs = document.querySelectorAll('.pidx-frame img');
    var pnum = document.querySelector('.pidx-num'), pname = document.querySelector('.pidx-name');
    var pnames = pname ? (pname.getAttribute('data-names') || '').split('|') : [];
    function showPractice(i) {
        for (var k = 0; k < pimgs.length; k++) pimgs[k].classList.toggle('on', k === i);
        if (pnum) pnum.textContent = (i < 9 ? '0' : '') + (i + 1);
        if (pname && pnames[i]) pname.innerHTML = pnames[i];
    }
    function openPractice(i) {
        Array.prototype.forEach.call(prows, function (r, k) {
            var on = k === i && !r.classList.contains('open');
            if (k !== i || !on) r.classList.remove('open'); if (on) r.classList.add('open');
            var h = r.querySelector('.prow-head'); if (h) h.setAttribute('aria-expanded', r.classList.contains('open') ? 'true' : 'false');
        });
    }
    Array.prototype.forEach.call(prows, function (row, i) {
        var head = row.querySelector('.prow-head');
        if (head) head.addEventListener('click', function () { openPractice(i); showPractice(i); });
        row.addEventListener('pointerenter', function () { showPractice(i); });
        row.addEventListener('pointerleave', function () {
            for (var k = 0; k < prows.length; k++) if (prows[k].classList.contains('open')) { showPractice(k); return; }
        });
    });

    /* Stacked cards on phones: each card shrinks and dims as the next covers it. */
    var stacks = [];
    Array.prototype.forEach.call(document.querySelectorAll('.pidx-list, .stack-m'), function (g) {
        var kids = Array.prototype.filter.call(g.children, function (c) { return c.classList.contains('prow') || c.classList.contains('card'); });
        kids.forEach(function (c, i) { if (!c.style.getPropertyValue('--i')) c.style.setProperty('--i', i); });
        stacks.push(kids);
    });
    var narrow = window.matchMedia('(max-width: 960px)');

    var frame = document.querySelector('.hero .hero-frame');
    var copy = document.querySelector('.hero .hero-copy');
    var ticker = document.querySelector('.ticker'), track = ticker && ticker.querySelector('.ticker-track');
    var tx = 0, dir = -1, lastY = window.scrollY, vel = 0, lastT = 0;
    if (ticker) ticker.classList.add('js-run');

    function frameTick(now) {
        var y = window.scrollY, vh = window.innerHeight;
        var dt = Math.min(48, now - (lastT || now)); lastT = now;
        var dy = y - lastY; lastY = y;
        vel += (dy - vel) * 0.18;
        if (Math.abs(dy) > 0.5) dir = dy > 0 ? -1 : 1;

        if (frame && y < vh * 1.2) {
            var t = Math.min(1, y / vh);
            frame.style.setProperty('--sy', (y * 0.1).toFixed(1) + 'px');
            frame.style.setProperty('--ss', (1 - t * 0.07).toFixed(4));
            if (copy && window.innerWidth > 960) {
                copy.style.setProperty('--cy', (y * -0.06).toFixed(1) + 'px');
                copy.style.setProperty('--co', (1 - t * 0.9).toFixed(3));
            }
        }
        if (track) {
            var half = track.scrollWidth / 2;
            tx += dir * (0.05 * dt + Math.abs(vel) * 0.55);
            if (tx <= -half) tx += half; if (tx > 0) tx -= half;
            track.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0) skewX(' + Math.max(-8, Math.min(8, vel * -0.25)).toFixed(2) + 'deg)';
        }
        for (var q = 0; q < scenes.length; q++) {
            var sc = scenes[q], pr = sc.getBoundingClientRect();
            if (pr.bottom < -100 || pr.top > vh + 100) continue;
            var pv = Math.max(0, Math.min(1, (vh - pr.top) / (vh * 0.75)));
            if (sc._p !== pv) {
                sc._p = pv; sc.style.setProperty('--p', pv.toFixed(3));
                if (sc.classList.contains('flow')) {
                    for (var f = 0; f < flowNodes.length; f++) flowNodes[f].classList.toggle('lit', pv >= f / (flowNodes.length - 1) - 0.02);
                }
            }
        }
        if (narrow.matches) {
            for (var a = 0; a < stacks.length; a++) {
                var ks = stacks[a];
                for (var c = 0; c < ks.length - 1; c++) {
                    var r1 = ks[c].getBoundingClientRect(), r2 = ks[c + 1].getBoundingClientRect();
                    if (r1.bottom < -50 || r1.top > vh) continue;
                    var cov = Math.max(0, Math.min(1, 1 - (r2.top - r1.top) / Math.max(1, r1.height)));
                    if (ks[c]._k !== cov) { ks[c]._k = cov; ks[c].style.setProperty('--k', cov.toFixed(3)); }
                }
            }
        }
        for (var i = 0; i < scrubs.length; i++) {
            var s = scrubs[i], r = s.el.getBoundingClientRect();
            if (r.bottom < -200 || r.top > vh + 200) continue;
            var prog = (vh * 0.88 - r.top) / (vh * 0.5 + r.height);
            var n = Math.round(Math.max(0, Math.min(1, prog)) * s.w.length);
            if (n === s.n) continue; s.n = n;
            for (var j = 0; j < s.w.length; j++) s.w[j].classList.toggle('on', j < n);
        }
        if (window.gaathaLenis) window.gaathaLenis.raf(now);
        requestAnimationFrame(frameTick);
    }
    requestAnimationFrame(frameTick);

    if (!fine) return;

    /* Inertial scrolling on desktop; anchors and the back-to-top link use it. */
    var cur = document.currentScript;
    var base = (document.querySelector('script[src*="gaatha.js"]') || {}).src || '';
    var s = document.createElement('script');
    s.src = base.replace(/gaatha\.js.*$/, 'assets/vendor/lenis.min.js');
    s.async = true;
    s.onload = function () {
        if (!window.Lenis) return;
        var lenis = new window.Lenis({ lerp: 0.105, wheelMultiplier: 1, anchors: { offset: -90 }, autoRaf: false });
        window.gaathaLenis = lenis;
        var menu = document.querySelector('.mobile-menu');
        if (menu && 'MutationObserver' in window) {
            new MutationObserver(function () { if (menu.classList.contains('open')) lenis.stop(); else lenis.start(); })
                .observe(menu, { attributes: true, attributeFilter: ['class'] });
        }
    };
    if (base) document.head.appendChild(s);
})();
