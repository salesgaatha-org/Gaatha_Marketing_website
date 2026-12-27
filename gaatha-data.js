/* ==========================================================================
   gaa-tha — Live data layer
   Wires the editorial front-end to the existing Firebase Realtime Database.
   Philosophy: real data first, gracefully fall back to the designed
   placeholders if Firebase is empty or unreachable — the page is never broken.
   ========================================================================== */
(function () {
    'use strict';

    /* ------------------------------- Database --------------------------------
       Plain HTTPS reads and writes. The public pages only ever fetch a list or
       post one enquiry, so they don't load the Firebase SDK. */
    var DB_URL = 'https://gaatha-b9ee5-default-rtdb.asia-southeast1.firebasedatabase.app';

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
        return fetch(DB_URL + '/' + path + '.json')
            .then(function (r) { return r.ok ? r.json() : null; })
            .catch(function () { return null; });
    }
    function push(path, data) {
        return fetch(DB_URL + '/' + path + '.json', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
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

        /* The page is built with these same logos; redraw only if they changed. */
        var have = Array.prototype.map.call(grid.querySelectorAll('.lset:not([aria-hidden]) img'), function (i) { return i.getAttribute('src'); }).join('|');
        if (have === cells.map(function (c) { return c.src; }).join('|')) return;

        /* Same markup as logoWall() in build.js: two rows, each set repeated once. */
        var set = function (row, copy) {
            return '<div class="lset"' + (copy ? ' aria-hidden="true"' : '') + '>' + row.map(function (c) {
                return '<div><img src="' + esc(c.src) + '" alt="' + (copy ? '' : esc(c.name)) + '" loading="lazy" decoding="async"></div>';
            }).join('') + '</div>';
        };
        var half = Math.ceil(cells.length / 2);
        grid.classList.add('logo-rows');
        grid.innerHTML = [cells.slice(0, half), cells.slice(half)].filter(function (r) { return r.length; }).map(function (r) {
            return '<div class="lrow">' + set(r) + set(r, true) + '</div>';
        }).join('');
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
    /* A mobile number we can call or WhatsApp, or '' if it is not one. Without a
       country code it must be an Indian mobile: 10 digits, starting 6 to 9. */
    function cleanPhone(v) {
        var n = String(v).replace(/[\s\-().]/g, '').replace(/^00/, '+');
        if (/^(?:\+?91|0)?[6-9]\d{9}$/.test(n)) n = '+91' + n.slice(-10);
        if (!/^\+[1-9]\d{7,14}$/.test(n) || (/^\+91/.test(n) && !/^\+91[6-9]\d{9}$/.test(n))) return '';
        return /(\d)\1{7,}/.test(n) ? '' : n;
    }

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

        /* Problems are named under the field they belong to, and clear as it is fixed. */
        function mark(name, msg) {
            var el = form.querySelector('[name="' + name + '"]'), box = el && el.closest('.field');
            if (!box) return;
            var note = box.querySelector('.field-err');
            var hint = box.querySelector('.field-hint'), hintId = hint ? hint.id : '';
            if (!msg) {
                el.removeAttribute('aria-invalid');
                if (hintId) el.setAttribute('aria-describedby', hintId); else el.removeAttribute('aria-describedby');
                if (note) note.remove();
                return;
            }
            if (!note) { note = document.createElement('p'); note.className = 'field-err'; note.id = el.id + '-err'; box.appendChild(note); }
            note.textContent = msg;
            el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', (hintId + ' ' + note.id).trim());
        }
        form.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) mark(e.target.name, ''); });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var get = function (n) {
                var el = form.querySelector('[name="' + n + '"]');
                return el ? el.value.trim() : '';
            };
            var data = {
                name: get('name'),
                phone: cleanPhone(get('phone')),
                email: get('email'),
                company: get('company'),
                budget: get('budget'),
                service: get('service'),
                clientType: get('clientType'),
                country: get('country'),
                message: get('message')
            };

            var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
            mark('name', data.name ? '' : 'Please add your name.');
            mark('phone', data.phone ? '' : get('phone') ? 'Please check the number. Outside India, start with your country code, like +1.' : 'Please add your mobile number, so we can call you.');
            mark('email', emailOk ? '' : 'Please add a valid email, so we can reply.');
            mark('message', data.message ? '' : 'Tell us a line or two about the project.');
            var bad = form.querySelector('[aria-invalid]');
            if (bad) { bad.focus(); return; }

            if (btn) { btn.disabled = true; btn.innerHTML = 'Sending…'; }

            var payload = Object.assign({}, data, {
                createdAt: new Date().toISOString(),
                status: 'new',
                source: 'website'
            });

            push('contactMessages', payload).then(function () {
                document.dispatchEvent(new CustomEvent('gaatha:lead', { detail: { service: data.service } }));
                form.reset();
                if (btn) { btn.disabled = false; }
                if (btn) btn.innerHTML = defaultLabel;
                var done = document.createElement('div');
                done.className = 'form-done'; done.setAttribute('role', 'status'); done.tabIndex = -1;
                done.innerHTML = '<svg viewBox="0 0 52 52" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7.5 7.5L38 19"/></svg><h3>Thank you, ' + esc(data.name.split(' ')[0]) + '.</h3><p>Your message is with us. We usually reply within 48 hours.</p><button type="button" class="link-arrow">Send another message</button>';
                form.hidden = true; form.parentNode.insertBefore(done, form); done.focus({ preventScroll: true });
                done.querySelector('button').addEventListener('click', function () { done.remove(); form.hidden = false; });
            }).catch(function () {
                if (btn) { btn.disabled = false; }
                // Fallback: open the user's mail client so the lead is never lost.
                var subject = encodeURIComponent('New project enquiry — ' + (data.company || data.name));
                var body = encodeURIComponent(
                    'Name: ' + data.name + '\nMobile: ' + data.phone + '\nEmail: ' + data.email +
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
        Promise.all([once('clients'), once('siteConfig/clientsGridLive')])
            .then(function (res) {
                renderClientLogos(toArray(res[0]), res[1] === true);
            });
        once('cms/testimonials').then(function (v) { renderTestimonials(toArray(v)); });
    }

    /* ============================== REELS ===================================
       build.js writes every processed reel into the page (poster, light loop,
       schema). Here we only reconcile with the live list, so something uploaded
       or removed a minute ago is right without waiting for the next publish. */
    var REEL_LABEL = {
        'ai-ads': 'AI ad', 'ai-clone': 'AI clone',
        'influencer-ads': 'Influencer', 'ugc-reels': 'UGC',
        'reels': 'Reel', 'shorts-ads': 'Short ad'
    };
    var REEL_SEGMENTS = [
        ['ai-ads', 'AI ads'], ['ai-clone', 'AI clones'], ['reels', 'Reels'],
        ['ugc-reels', 'UGC'], ['shorts-ads', 'Short ads'], ['influencer-ads', 'Influencer reels']
    ];
    var PLAY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg>';

    function fileOf(url) { return String(url || '').split('?')[0].split('/').pop(); }

    function reelCardHTML(reel) {
        var cat = String(reel.category || 'reels').toLowerCase();
        var label = REEL_LABEL[cat] || 'Reel';
        var own = /^gaa-?tha$/i.test(String(reel.company || '').trim());
        var title = esc(reel.title || (own || !reel.company ? label : reel.company));
        var src = esc(ensureHttp(reel.video || reel.videoUrl || ''));
        return '<button type="button" class="reel is-raw" data-id="' + esc(reel.id) + '" data-file="' + esc(fileOf(reel.video || reel.videoUrl)) + '" data-full="' + src + '" data-title="' + title + '" data-label="' + esc(label) + '">' +
            '<video data-src="' + src + '" muted loop playsinline preload="none"></video>' +
            '<span class="reel-poster has-media"><span class="reel-play">' + PLAY + '</span>' +
            '<span class="reel-meta"><span class="reel-label">' + title + '</span></span></span></button>';
    }

    /* Loads a card's video only when it is near the screen, plays it only while
       it is on screen. Nothing is fetched for someone who never scrolls there. */
    function lazyVideos(scope) {
        var vids = (scope || document).querySelectorAll('video[data-src]');
        if (!vids.length) return;
        var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var conn = navigator.connection || {};
        var saver = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
        function load(v) {
            if (v.src) return;
            v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
            v.addEventListener('loadeddata', function () { if (!v.poster) v.classList.add('is-on'); }, { once: true });
            v.src = v.getAttribute('data-src');
        }
        if (still || saver || !('IntersectionObserver' in window)) {
            /* The poster stays; cards without one still need a first frame. */
            Array.prototype.forEach.call(vids, function (v) { if (v.closest('.is-raw')) { v.preload = 'metadata'; load(v); } });
            return;
        }
        var io = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                var v = e.target;
                if (e.isIntersecting) { load(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
                else if (v.src) v.pause();
            });
        }, { rootMargin: '80px 0px', threshold: 0.2 });
        Array.prototype.forEach.call(vids, function (v) {
            if (v._lazy) return;
            v._lazy = true;
            /* [data-hover] cards keep their still until someone points at them. */
            var host = v.closest('[data-hover]');
            if (!host) { io.observe(v); return; }
            host.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { load(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); } });
            host.addEventListener('pointerleave', function () { if (v.src) v.pause(); });
        });
    }

    /* ---- Full-screen player: any .reel[data-full] opens it with sound ------ */
    function initPlayer() {
        if (!document.querySelector('.reel[data-full]') && !document.getElementById('reelGrid')) return;
        var dlg, video, cap, count, list = [], at = 0, opener;
        function build() {
            dlg = document.createElement('dialog');
            dlg.className = 'player';
            dlg.setAttribute('aria-label', 'Reel player');
            dlg.innerHTML = '<div class="player-in"><video controls playsinline preload="metadata"></video>' +
                '<div class="player-bar"><p class="player-cap"></p><span class="player-n"></span></div></div>' +
                '<button type="button" class="player-x" aria-label="Close">&times;</button>' +
                '<button type="button" class="player-prev" aria-label="Previous reel">&larr;</button>' +
                '<button type="button" class="player-next" aria-label="Next reel">&rarr;</button>';
            document.body.appendChild(dlg);
            video = dlg.querySelector('video'); cap = dlg.querySelector('.player-cap'); count = dlg.querySelector('.player-n');
            dlg.querySelector('.player-x').addEventListener('click', function () { dlg.close(); });
            dlg.querySelector('.player-prev').addEventListener('click', function () { show(at - 1); });
            dlg.querySelector('.player-next').addEventListener('click', function () { show(at + 1); });
            dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
            dlg.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
            });
            dlg.addEventListener('close', function () {
                video.pause(); video.removeAttribute('src'); video.load();
                document.documentElement.classList.remove('player-open');
                if (opener) opener.focus();
            });
        }
        function show(i) {
            at = (i + list.length) % list.length;
            var c = list[at], img = c.querySelector('img');
            video.poster = img ? img.currentSrc || img.src : '';
            video.src = c.getAttribute('data-full');
            cap.textContent = c.getAttribute('data-title') + ' · ' + c.getAttribute('data-label');
            count.textContent = (at + 1) + ' / ' + list.length;
            var p = video.play(); if (p && p.catch) p.catch(function () {});
        }
        document.addEventListener('click', function (e) {
            var card = e.target.closest && e.target.closest('.reel[data-full]');
            if (!card) return;
            if (!dlg) build();
            if (!dlg.showModal) { window.open(card.getAttribute('data-full')); return; }
            opener = card;
            list = Array.prototype.slice.call(document.querySelectorAll('.reel[data-full]'));
            document.documentElement.classList.add('player-open');
            dlg.showModal();
            show(list.indexOf(card));
        });
    }

    function initReels() {
        var grid = document.getElementById('reelGrid');
        if (!grid) return;
        var hidden = (grid.getAttribute('data-hidden') || '').split(',');
        once('reels').then(function (v) {
            if (!v) return; // keep what the page already has
            var live = toArray(v).filter(function (r) {
                return isVideo(r.video || r.videoUrl) && /^https?:\/\//i.test(r.video || r.videoUrl) && hidden.indexOf(fileOf(r.video || r.videoUrl)) < 0;
            });
            /* Gone, or its file was replaced: drop the card (a new one is added below). */
            var now = {}; live.forEach(function (r) { now[r.id] = fileOf(r.video || r.videoUrl); });
            grid.querySelectorAll('.reel[data-id]').forEach(function (c) { if (now[c.getAttribute('data-id')] !== c.getAttribute('data-file')) c.remove(); });
            var known = REEL_SEGMENTS.map(function (s) { return s[0]; });
            live.forEach(function (r) {
                if (grid.querySelector('.reel[data-id="' + r.id + '"]')) return;
                var cat = String(r.category || 'reels').toLowerCase();
                if (known.indexOf(cat) < 0) cat = 'reels';
                var sec = document.getElementById('seg-' + cat);
                if (!sec) {
                    sec = document.createElement('section');
                    sec.className = 'reel-seg'; sec.id = 'seg-' + cat;
                    sec.innerHTML = '<div class="reel-seg-head"><h2 class="display">' + esc(REEL_SEGMENTS[known.indexOf(cat)][1]) + '</h2></div><div class="reel-grid"></div>';
                    grid.appendChild(sec);
                }
                sec.querySelector('.reel-grid').insertAdjacentHTML('beforeend', reelCardHTML(r));
            });
            grid.querySelectorAll('.reel-seg').forEach(function (s) {
                if (!s.querySelector('.reel')) s.remove();
            });
            document.querySelectorAll('.reel-nav a').forEach(function (a) { a.hidden = !document.querySelector(a.getAttribute('href')); });
            lazyVideos(grid);
        });
    }

    /* ============================= WEBSITES ================================= */
    function websiteCardHTML(site) {
        var title = esc(site.title || site.company || 'Website');
        var link = ensureHttp(site.link || site.websiteUrl || '');
        var film = ensureHttp(site.video || ''), img = ensureHttp(site.image || site.imageUrl || '');
        var host = link ? esc(link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '')) : '';
        var shot = film && isVideo(film)
            ? '<video data-src="' + esc(film) + '" muted loop playsinline preload="none" class="proj-fill"></video>'
            : (img ? '<img src="' + esc(img) + '" alt="' + title + ' website" loading="lazy" class="proj-fill">' : '');
        if (!shot) return '';
        var card = '<div class="proj-shot"><div class="browser-bar"><i></i><i></i><i></i><span>' + host + '</span></div><div class="proj-view">' + shot + '</div></div>' +
            '<div class="proj-meta"><div><h3>' + title + '</h3></div>' + (link ? '<span class="link-arrow">Visit site <span class="arr">&rarr;</span></span>' : '') + '</div>';
        return link
            ? '<a class="proj is-raw" data-id="' + esc(site.id) + '" href="' + esc(link) + '" target="_blank" rel="noopener">' + card + '</a>'
            : '<div class="proj is-raw" data-id="' + esc(site.id) + '">' + card + '</div>';
    }

    function initWebsites() {
        var grid = document.getElementById('projGrid');
        if (!grid) return;
        once('websites').then(function (v) {
            if (!v) return;
            var sites = toArray(v), ids = sites.map(function (s) { return s.id; });
            grid.querySelectorAll('.proj[data-id]').forEach(function (c) { if (ids.indexOf(c.getAttribute('data-id')) < 0) c.remove(); });
            sites.forEach(function (s) {
                if (!grid.querySelector('.proj[data-id="' + s.id + '"]')) grid.insertAdjacentHTML('beforeend', websiteCardHTML(s));
            });
            lazyVideos(grid);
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
        lazyVideos(document);
        initPlayer();
        if (page === 'home' || document.querySelector('form.cform')) initHome();
        if (page === 'reels' || document.getElementById('reelGrid')) initReels();
        if (page === 'websites' || document.getElementById('projGrid')) initWebsites();
        if (page === 'branding' || document.getElementById('brandGrid')) initBranding();
    });
})();
