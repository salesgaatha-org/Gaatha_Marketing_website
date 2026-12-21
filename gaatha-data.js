/* ==========================================================================
   gaa-tha — Live data layer
   Wires the editorial front-end to the existing Firebase Realtime Database.
   Philosophy: real data first, gracefully fall back to the designed
   placeholders if Firebase is empty or unreachable — the page is never broken.
   ========================================================================== */
(function () {
    'use strict';

    /* ----------------------------- Firebase init ----------------------------- */
    var firebaseConfig = {
        apiKey: "AIzaSyBQlBj179byUqKjjXGH1TmpqT36nlDhwaY",
        authDomain: "gaatha-b9ee5.firebaseapp.com",
        databaseURL: "https://gaatha-b9ee5-default-rtdb.asia-southeast1.firebasedatabase.app",
        projectId: "gaatha-b9ee5",
        storageBucket: "gaatha-b9ee5.firebasestorage.app",
        messagingSenderId: "661713784587",
        appId: "1:661713784587:web:2b7bbcb40b18e53c361c0e",
        measurementId: "G-75RTC8CXEE"
    };

    var db = null;
    try {
        if (typeof firebase !== 'undefined') {
            if (!firebase.apps || !firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }
            db = firebase.database();
            // Expose for the contact form + any admin tooling that expects it.
            window.database = db;
        }
    } catch (err) {
        db = null;
    }

    /* ------------------------------- Helpers --------------------------------- */
    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // Normalise a Firebase object map into a sorted array of records.
    function toArray(val) {
        if (!val) return [];
        return Object.keys(val)
            .map(function (k) { return Object.assign({ id: k }, val[k]); })
            .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    }

    function ensureHttp(url) {
        if (!url) return '';
        url = String(url).trim();
        if (!url) return '';
        if (/^(https?:|mailto:|tel:|\/|#)/i.test(url)) return url;
        return 'https://' + url;
    }

    function isVideo(url) {
        return /\.(mp4|mov|webm|m4v)(\?|$)/i.test(String(url || ''));
    }

    function once(path) {
        if (!db) return Promise.resolve(null);
        return db.ref(path).once('value')
            .then(function (snap) { return snap.val(); })
            .catch(function () { return null; });
    }

    function onReady(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    /* Re-run the reveal/animation observers on freshly injected nodes. */
    function refreshReveals(scope) {
        try {
            if (typeof window.gaathaObserveReveals === 'function') {
                window.gaathaObserveReveals(scope || document);
            }
        } catch (e) { /* no-op */ }
    }

    /* ============================= HOMEPAGE ================================== */

    /* ---- Client logo grid (home) -------------------------------------------
       Only takes over the hand-built grid once the roster has been published
       from the admin panel, so a half-filled `clients` node can never wipe the
       logos that are on the live page. */
    function renderClientLogos(clients, live) {
        var grid = document.querySelector('.client-logos');
        if (!grid || !live) return;

        var cells = clients
            .map(function (c) {
                return {
                    src: ensureHttp(c.imageUrl || c.image || c.logo || ''),
                    name: c.name || c.title || c.company || 'Client'
                };
            })
            .filter(function (c) { return c.src; });

        if (!cells.length) return; // keep the designed fallback

        var html = cells.map(function (c) {
            return '<div><img src="' + esc(c.src) + '" alt="' + esc(c.name) + '" loading="lazy"></div>';
        });
        // The grid is 4-up (2-up on phones) over a ruled background, so a
        // partial last row would read as bare grey blocks — top it up.
        while (html.length % 4 !== 0) html.push('<div aria-hidden="true"></div>');

        grid.innerHTML = html.join('');
        refreshReveals(grid);
    }

    /* ---- Testimonials ------------------------------------------------------ */
    /* Only quotes marked approved in the admin panel are ever shown; the
       section stays hidden otherwise. */
    function renderTestimonials(items) {
        var mapped = items.filter(function (t) { return t.approved === true; }).map(function (t) {
            var role = [t.role, t.company].filter(Boolean).join(', ');
            return {
                q: t.quote || t.text || '',
                n: t.name || '',
                r: role || t.designation || ''
            };
        }).filter(function (t) { return t.q && t.n; });
        if (mapped.length && typeof window.setTestimonials === 'function') {
            window.setTestimonials(mapped);
        }
    }

    /* ---- Contact form ------------------------------------------------------ */
    function wireContactForm() {
        var form = document.querySelector('form.cform');
        if (!form) return;

        // Service CTAs link here as /?service=<slug>#contact — pre-select it.
        try {
            var wanted = new URLSearchParams(window.location.search).get('service');
            var sel = form.querySelector('select[name="service"]');
            if (wanted && sel) {
                for (var k = 0; k < sel.options.length; k++) {
                    if (sel.options[k].value === wanted) { sel.selectedIndex = k; break; }
                }
            }
            // ?type=agency (from the US/UK sections) pre-selects "An agency".
            var type = new URLSearchParams(window.location.search).get('type');
            var tsel = form.querySelector('select[name="clientType"]');
            if (type === 'agency' && tsel) tsel.value = 'Agency (white-label)';
        } catch (e) { /* no-op */ }

        var btn = form.querySelector('button[type="submit"], .btn-primary');
        var defaultLabel = btn ? btn.innerHTML : '';

        function flash(msg, ok) {
            if (!btn) return;
            btn.innerHTML = msg;
            if (!ok) {
                setTimeout(function () { btn.innerHTML = defaultLabel; }, 2600);
            }
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var get = function (n) {
                var el = form.querySelector('[name="' + n + '"]');
                return el ? el.value.trim() : '';
            };
            var data = {
                name: get('name'),
                email: get('email'),
                company: get('company'),
                budget: get('budget'),
                service: get('service'),
                clientType: get('clientType'),
                country: get('country'),
                message: get('message')
            };

            var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
            if (!data.name || !emailOk || !data.message) {
                flash('Please add your name, a valid email & a message');
                return;
            }

            if (btn) { btn.disabled = true; btn.innerHTML = 'Sending…'; }

            var payload = Object.assign({}, data, {
                createdAt: new Date().toISOString(),
                status: 'new',
                source: 'website'
            });

            var save = db
                ? db.ref('contactMessages').push(payload)
                : Promise.reject(new Error('offline'));

            save.then(function () {
                form.reset();
                if (btn) { btn.disabled = false; }
                flash('Sent — talk soon ✦', true);
                setTimeout(function () { if (btn) btn.innerHTML = defaultLabel; }, 5000);
            }).catch(function () {
                if (btn) { btn.disabled = false; }
                // Fallback: open the user's mail client so the lead is never lost.
                var subject = encodeURIComponent('New project enquiry — ' + (data.company || data.name));
                var body = encodeURIComponent(
                    'Name: ' + data.name + '\nEmail: ' + data.email +
                    '\nCompany: ' + data.company + '\nBudget: ' + data.budget +
                    '\nService: ' + data.service +
                    '\n\n' + data.message
                );
                window.location.href = 'mailto:digimarketing@gaa-tha.com?subject=' + subject + '&body=' + body;
                flash('Opening your email app…', true);
                setTimeout(function () { if (btn) btn.innerHTML = defaultLabel; }, 4000);
            });
        });
    }

    function initHome() {
        wireContactForm();
        if (!db) return;
        Promise.all([once('clients'), once('siteConfig/clientsGridLive')])
            .then(function (res) {
                renderClientLogos(toArray(res[0]), res[1] === true);
            });
        once('cms/testimonials').then(function (v) { renderTestimonials(toArray(v)); });
    }

    /* ============================== REELS =================================== */
    var REEL_BUCKET = {
        'ai-ads': 'ai', 'ai-clone': 'clone',
        'influencer-ads': 'ugc', 'ugc-reels': 'ugc',
        'reels': 'reels', 'shorts-ads': 'reels'
    };
    var REEL_LABEL = {
        'ai-ads': 'AI Ad', 'ai-clone': 'AI Clone',
        'influencer-ads': 'Influencer', 'ugc-reels': 'UGC',
        'reels': 'Reel', 'shorts-ads': 'Short'
    };

    function reelCardHTML(reel, i) {
        var cat = String(reel.category || 'reels').toLowerCase();
        var bucket = REEL_BUCKET[cat] || 'reels';
        var label = REEL_LABEL[cat] || 'Reel';
        var title = esc(reel.title || reel.company || 'gaa-tha reel');
        var views = esc(reel.views || '');
        var link = ensureHttp(reel.link || reel.instagramUrl || '');
        var media = ensureHttp(reel.video || reel.videoUrl || reel.image || reel.imageUrl || '');
        var g = 'g' + ((i % 4) + 1);

        var mediaHTML = '';
        if (media && isVideo(media)) {
            mediaHTML = '<video src="' + esc(media) + '" muted loop playsinline preload="metadata"></video>';
        } else if (media) {
            mediaHTML = '<img src="' + esc(media) + '" alt="' + title + '" loading="lazy">';
        }
        var posterClass = 'reel-poster ' + (mediaHTML ? 'has-media' : g);

        var inner =
            '<div class="' + posterClass + '">' +
                '<span class="reel-cat">' + esc(label) + '</span>' +
                '<div class="reel-play"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"></path></svg></div>' +
                '<div class="reel-meta"><span class="reel-label">' + title + '</span>' +
                (views ? '<span class="reel-views">' + views + '</span>' : '') +
                '</div>' +
            '</div>';

        var attrs = 'class="reel reveal" data-cat="' + bucket + '" data-cursor="Play"';
        return link
            ? '<a ' + attrs + ' href="' + esc(link) + '" target="_blank" rel="noopener">' + mediaHTML + inner + '</a>'
            : '<div ' + attrs + '>' + mediaHTML + inner + '</div>';
    }

    var REEL_SEGMENTS = [
        ['ai-ads', 'AI ads', 'Generated product films and ad spots.'],
        ['ai-clone', 'AI clones', 'Consent-first digital presenters.'],
        ['reels', 'Reels', 'Brand reels made for the re-watch.'],
        ['ugc-reels', 'UGC', 'Creator-style content that feels native.'],
        ['shorts-ads', 'Short ads', 'Fast cuts built to sell in seconds.'],
        ['influencer-ads', 'Influencer reels', 'Creator collaborations and drops.']
    ];

    function initReels() {
        if (!db) return;
        var grid = document.getElementById('reelGrid');
        if (!grid) return;
        once('reels').then(function (v) {
            /* Only entries with a real hosted file are shown. */
            var reels = toArray(v).filter(function (r) {
                return /^https?:\/\//i.test(String(r.video || r.videoUrl || r.image || r.imageUrl || ''));
            });
            if (!reels.length) return; // keep designed fallback
            var known = REEL_SEGMENTS.map(function (s) { return s[0]; });
            var html = REEL_SEGMENTS.map(function (seg) {
                var list = reels.filter(function (r) {
                    var c = String(r.category || 'reels').toLowerCase();
                    return c === seg[0] || (seg[0] === 'reels' && known.indexOf(c) < 0);
                });
                if (!list.length) return '';
                return '<section class="reel-seg" id="seg-' + seg[0] + '">' +
                    '<div class="reel-seg-head reveal"><span class="reel-seg-n">' + (list.length < 10 ? '0' : '') + list.length + '</span>' +
                    '<h2 class="display">' + esc(seg[1]) + '</h2><p>' + esc(seg[2]) + '</p></div>' +
                    '<div class="reel-grid" data-stagger="0.05">' + list.map(reelCardHTML).join('') + '</div></section>';
            }).join('');
            grid.removeAttribute('data-stagger');
            grid.classList.add('reel-sections');
            grid.innerHTML = html;
            grid.querySelectorAll('[data-stagger]').forEach(function (g) {
                Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--d', ((i % 5) * 0.05).toFixed(2) + 's'); });
            });
            /* Hide jump links for empty categories. */
            document.querySelectorAll('.reel-nav a').forEach(function (a) {
                if (!document.querySelector(a.getAttribute('href'))) a.hidden = true;
            });
            /* Play only what is on screen. */
            if ('IntersectionObserver' in window) {
                var vio = new IntersectionObserver(function (es) {
                    es.forEach(function (e) {
                        if (e.isIntersecting) { var pr = e.target.play(); if (pr && pr.catch) pr.catch(function () {}); }
                        else e.target.pause();
                    });
                }, { rootMargin: '120px 0px', threshold: 0.15 });
                grid.querySelectorAll('video').forEach(function (vd) { vio.observe(vd); });
            }
            refreshReveals(grid);
        });
    }

    /* ============================= WEBSITES ================================= */
    function websiteCardHTML(site, i) {
        var title = esc(site.title || site.company || 'Project');
        var desc = esc(site.description || site.company || '');
        var tag = esc(site.category || site.views || 'Website');
        var link = ensureHttp(site.link || site.websiteUrl || '');
        var media = ensureHttp(site.image || site.imageUrl || site.video || '');
        var c = 'c' + ((i % 4) + 1);

        var shot;
        if (media && isVideo(media)) {
            shot = '<video src="' + esc(media) + '" autoplay muted loop playsinline preload="metadata" class="proj-fill"></video>';
        } else if (media) {
            shot = '<img src="' + esc(media) + '" alt="' + title + '" loading="lazy" class="proj-fill">';
        } else {
            shot = '<div class="proj-canvas ' + c + '"><span class="pc-word">' + title + '</span><span class="pc-line"></span><span class="pc-line sm"></span></div>';
        }

        var card =
            '<div class="proj-shot">' +
                '<div class="browser-bar"><i></i><i></i><i></i></div>' +
                shot +
            '</div>' +
            '<div class="proj-meta"><div><h3>' + title + '</h3>' +
            (desc ? '<p>' + desc + '</p>' : '') + '</div>' +
            '<span class="tag">' + tag + '</span></div>';

        return link
            ? '<a class="proj reveal" href="' + esc(link) + '" target="_blank" rel="noopener" data-cursor="Visit">' + card + '</a>'
            : '<div class="proj reveal" data-cursor="View">' + card + '</div>';
    }

    function initWebsites() {
        if (!db) return;
        var grid = document.getElementById('projGrid');
        if (!grid) return;
        once('websites').then(function (v) {
            var sites = toArray(v);
            if (!sites.length) return; // keep designed fallback
            grid.innerHTML = sites.map(websiteCardHTML).join('');
            refreshReveals(grid);
        });
    }

    /* ============================= BRANDING ================================= */
    var CREATIVE_CLASS = ['c-a', 'c-c', 'c-d', 'c-e', 'c-b', 'c-f'];

    function creativeCardHTML(item, i, kind) {
        var title = esc(item.title || item.company || 'Creative');
        var sub = esc(item.company || kind || '');
        var media = ensureHttp(item.image || item.imageUrl || '');
        var bucket = (kind || 'logos');

        if (media) {
            return '<div class="creative has-media reveal" data-cat="' + esc(bucket) + '" data-cursor="View" style="background-image:url(\'' + esc(media) + '\')">' +
                '<span class="submark">' + (title || sub) + '</span></div>';
        }
        var cls = CREATIVE_CLASS[i % CREATIVE_CLASS.length];
        return '<div class="creative ' + cls + ' reveal" data-cat="' + esc(bucket) + '" data-cursor="View">' +
            '<span class="mark it">' + title + '</span><span class="submark">' + (sub || 'Identity') + '</span></div>';
    }

    function initBranding() {
        if (!db) return;
        var grid = document.getElementById('brandGrid');
        if (!grid) return;
        Promise.all([once('logos'), once('posts'), once('banners')]).then(function (res) {
            var logos = toArray(res[0]).map(function (x) { return Object.assign({ _kind: 'logos' }, x); });
            var posts = toArray(res[1]).map(function (x) { return Object.assign({ _kind: 'posts' }, x); });
            var banners = toArray(res[2]).map(function (x) { return Object.assign({ _kind: 'banners' }, x); });
            var all = logos.concat(posts, banners);
            if (!all.length) return; // keep designed fallback
            grid.innerHTML = all.map(function (item, i) {
                return creativeCardHTML(item, i, item._kind);
            }).join('');
            refreshReveals(grid);
            // reveal filter tabs only when we actually have categorised data
            var filters = document.querySelector('.brand-filters');
            if (filters) {
                filters.hidden = false;
                if (typeof window.gaathaApplyBrandFilter === 'function') {
                    window.gaathaApplyBrandFilter();
                }
            }
        });
    }

    /* =============================== Boot =================================== */
    onReady(function () {
        var page = (document.body.getAttribute('data-page') || '').toLowerCase();
        if (page === 'home' || document.querySelector('form.cform')) initHome();
        if (page === 'reels' || document.getElementById('reelGrid')) initReels();
        if (page === 'websites' || document.getElementById('projGrid')) initWebsites();
        if (page === 'branding' || document.getElementById('brandGrid')) initBranding();
    });
})();
