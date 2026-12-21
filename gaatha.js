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
            window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        });
    }

    /* ------------------------------- Misc ------------------------------------ */
    document.querySelectorAll('[data-year]').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });
})();
