/* PONT AI landing page: interactions and motion.
 * Works without this file (all content is in the HTML). With
 * prefers-reduced-motion it only fades sections in: no pinning, no typing.
 * Motion uses GSAP + ScrollTrigger + Lenis (self-hosted in assets/vendor). */
(() => {
  'use strict';
  window.__pa = 1;
  const d = document, html = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const G = window.gsap, ST = window.ScrollTrigger;
  const reduce = html.classList.contains('rm');
  const motion = !reduce && !!G && !!ST;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const HDR = () => (innerWidth < 900 ? 64 : 72);
  if (!motion) html.classList.remove('motion', 'intro');
  let lenis = null;

  /* Pause CSS loops (and registered tweens) while an element is off screen. */
  const loopIO = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle('paused', !e.isIntersecting);
    (e.target.__loops || []).forEach((t) => (e.isIntersecting ? t.resume() : t.pause()));
  }), { rootMargin: '80px' });
  const watchLoops = (el, tween) => { if (!el) return; if (tween) (el.__loops = el.__loops || []).push(tween); if (!el.__watched) { el.__watched = 1; loopIO.observe(el); } };
  watchLoops($('.hero'));
  watchLoops($('.cta'));

  /* ---------------------------------------------------------- header */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------- menu sheet */
  const sheet = $('#menu-sheet'), openBtn = $('[data-menu-open]');
  const focusables = () => $$('a[href], button:not([disabled])', sheet);
  function openMenu() {
    sheet.hidden = false; openBtn.setAttribute('aria-expanded', 'true');
    d.body.style.overflow = 'hidden'; lenis && lenis.stop();
    focusables()[0].focus();
  }
  function closeMenu(restore = true) {
    if (sheet.hidden) return;
    sheet.hidden = true; openBtn.setAttribute('aria-expanded', 'false');
    d.body.style.overflow = ''; lenis && lenis.start();
    if (restore) openBtn.focus();
  }
  openBtn.addEventListener('click', openMenu);
  $('[data-menu-close]').addEventListener('click', () => closeMenu());
  sheet.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------------------------------------------------------- anchors */
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id === '#' || id === '#main') { closeMenu(false); return; }
    const target = id === '#top' ? null : d.getElementById(id.slice(1));
    if (id !== '#top' && !target) return;
    e.preventDefault();
    closeMenu(false);
    const y = target ? target.getBoundingClientRect().top + scrollY - HDR() + (target.tagName === 'SECTION' ? 1 : -16) : 0;
    if (lenis) lenis.scrollTo(y, { duration: 1.3 });
    else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
    if (target) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
  });

  /* ---------------------------------------------------------- tabs */
  let refreshTimer;
  const refreshSoon = (ms = 60) => { if (!motion) return; clearTimeout(refreshTimer); refreshTimer = setTimeout(() => ST.refresh(), ms); };
  $$('[data-tabs]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const panels = tabs.map((t) => d.getElementById(t.getAttribute('aria-controls')));
    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].toggleAttribute('data-inactive', !on);
      });
      if (focus) tabs[i].focus();
      tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      root.dispatchEvent(new CustomEvent('tabchange', { detail: { panel: panels[i] } }));
      refreshSoon();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const n = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
        if (n !== undefined) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------------------------------------------------------- faq */
  $$('.cmp, .cmp-g').forEach((g) => g.addEventListener('toggle', () => refreshSoon()));
  $$('.acc-btn').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open));
    d.getElementById(b.getAttribute('aria-controls')).classList.toggle('open', open);
    refreshSoon(520);
  }));

  /* ---------------------------------------------------------- film */
  const dlg = $('[data-film]');
  if (dlg && dlg.showModal) {
    const vid = $('video', dlg);
    $$('[data-film-open]').forEach((b) => b.addEventListener('click', () => {
      if (vid && !vid.getAttribute('src')) vid.src = vid.dataset.src;
      dlg.showModal(); lenis && lenis.stop();
      if (vid) vid.play().catch(() => {});
    }));
    $('[data-film-close]', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (vid) vid.pause(); lenis && lenis.start(); });
  }
  const teaser = $('.ft-video');
  if (teaser && !reduce) {
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { if (!teaser.getAttribute('src')) teaser.load(); teaser.play().catch(() => {}); } else teaser.pause();
    })).observe(teaser);
    teaser.addEventListener('timeupdate', () => { if (teaser.currentTime > 8) teaser.currentTime = 0; });
  }

  /* ---------------------------------------------------------- demo form */
  const form = $('[data-demo-form]');
  if (form) {
    // A plan's button fills in the plan before the page moves to the form.
    $$('[data-plan]').forEach((a) => a.addEventListener('click', () => { form.elements.plan.value = a.dataset.plan; }));
    const phoneOk = (v) => {
      let n = v.replace(/[\s\-().]/g, '').replace(/^\+/, '');
      if (/^91\d{10}$/.test(n)) n = n.slice(2);
      else if (/^0\d{10}$/.test(n)) n = n.slice(1);
      return /^[1-9]\d{9}$/.test(n); // 10 digits: mobile (6 to 9) or landline with STD code
    };
    const setErr = (input, msg) => {
      const err = d.getElementById(input.id + '-err');
      err.textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      ['name', 'company', 'phone'].forEach((n) => {
        const input = form.elements[n], err = d.getElementById(input.id + '-err');
        const v = input.value.trim();
        let msg = '';
        if (!v) msg = err.dataset.req || err.dataset.msg;
        else if (n === 'phone' && !phoneOk(v)) msg = err.dataset.msg;
        setErr(input, msg);
        if (msg && !firstBad) firstBad = input;
      });
      if (firstBad) { firstBad.focus(); return; }
      const f = form.elements;
      const body = `${form.dataset.intro}\n\nName: ${f.name.value.trim()}\nCompany: ${f.company.value.trim()}\nPhone: ${f.phone.value.trim()}\nI am a: ${f.role.value}\nPlan: ${f.plan.value}\n`;
      location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
    });
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') setErr(e.target, ''); });
  }

  /* ---------------------------------------------------------- sticky mobile cta */
  const mcta = $('[data-mcta]');
  if (mcta) {
    let heroGone = false, ctaIn = false;
    const upd = () => mcta.classList.toggle('show', heroGone && !ctaIn);
    new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }).observe($('.hero'));
    new IntersectionObserver(([e]) => { ctaIn = e.isIntersecting; upd(); }, { rootMargin: '0px 0px -30% 0px' }).observe($('#demo'));
  }

  /* ---------------------------------------------------------- reduced motion */
  if (!motion) {
    if (reduce) {
      html.classList.add('fx');
      const els = $$('.r, .r3, .split, .tile, .feat, .check, .tl-step, .node, .cstep, .more').filter((el) => !el.closest('.hero'));
      els.forEach((el) => el.classList.add('fade'));
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -6% 0px' });
      els.forEach((el) => io.observe(el));
    }
    return;
  }

  /* ======================================================================
     Motion
     ====================================================================== */
  G.registerPlugin(ST);
  G.defaults({ ease: 'power3.out', duration: 0.8 });
  ST.config({ ignoreMobileResize: true });

  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }

  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const setTimer = (timer, s) => {
    const txt = fmt(s), cells = $$('.timer-val > span', timer);
    if (cells.length !== txt.length) { $('.timer-val', timer).innerHTML = [...txt].map((c) => `<span class="${c === ':' ? 'tc' : 'td'}">${c}</span>`).join(''); return; }
    cells.forEach((c, i) => { if (c.textContent !== txt[i]) c.textContent = txt[i]; });
  };
  const freeze = (timer, on) => {
    if (on === timer.classList.contains('frozen')) return;
    timer.classList.toggle('frozen', on);
    timer.classList.remove('blink');
    if (on) { void timer.offsetWidth; timer.classList.add('blink'); }
  };
  const mark = (root) => $$('.hl', root).forEach((m) => m.classList.add('on'));

  /* ---------------------------------------------------------- 1. intro */
  const introOn = html.classList.contains('intro');
  // The lead paragraph is the LCP element: it only slides (never fades) so it counts as painted at once.
  const heroCopy = $$('.hero .hr:not(.lead)'), heroLead = $('.hero .lead'), heroWords = $$('.hero-h1 .wi'), heroH1 = $('.hero-h1'), heroVisual = $('.hero-visual');
  if (introOn) {
    // The page already painted under the overlay (good for LCP); hide the hero copy for its reveal.
    G.set(heroWords, { yPercent: 115, rotate: 6 });
    G.set(heroH1, { scale: 1.04, transformOrigin: '0% 100%' });
    G.set(heroCopy, { autoAlpha: 0, y: 20 });
    G.set(heroLead, { y: 24 });
    G.set(heroVisual, { autoAlpha: 0, y: 40 });
  }
  function heroReveal(delay) {
    G.timeline({ delay })
      .to(heroWords, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out' }, 0)
      .to(heroH1, { scale: 1, duration: 1.1, ease: 'expo.out' }, 0)
      .to(heroCopy, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: 'expo.out' }, 0.2)
      .to(heroLead, { y: 0, duration: 0.9, ease: 'expo.out' }, 0.26)
      .to(heroVisual, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out' }, 0.3);
  }
  if (introOn) {
    const ov = $('.intro-overlay');
    ov.style.animation = 'none';
    try { sessionStorage.setItem('pa-intro', '1'); } catch (e) { /* private mode */ }
    lenis && lenis.stop();
    const bars = $$('.ib', ov), cur = $('.ic', ov), letters = $$('.il', ov);
    const ends = [189.2, 289.2, 383.2, 521.2, 552.2]; // right edge of O N T A I
    const tl = G.timeline({
      onComplete: () => { html.classList.remove('intro'); ov.remove(); lenis && lenis.start(); },
    });
    tl.fromTo(bars, { x: -46, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, stagger: 0.028, ease: 'expo.out' }, 0);
    [0.36, 0.44, 0.52, 0.6, 0.68].forEach((t, i) => tl.set(cur, { opacity: i % 2 ? 0 : 1 }, t)); // blinks twice
    letters.forEach((l, i) => {
      const at = 0.72 + i * 0.05;
      tl.fromTo(l, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' }, at);
      tl.set(cur, { x: ends[i] + 6 - 35, y: 0 }, at);
    });
    tl.set(cur, { x: 0 }, 1.0);
    tl.to(ov, { yPercent: -100, duration: 0.42, ease: 'expo.inOut' }, 0.98);
    heroReveal(1.04);
  }

  /* ---------------------------------------------------------- 2. hero: bars become a prompt */
  (function heroChat() {
    const card = $('.chat');
    if (!card) return;
    const bars = $$('.hp-bar', card), cur = $('.hp-cur', card), input = $('.ci-text', card), send = $('.ci-send', card);
    const user = $('.chat-body > .msg-user', card), typing = $('.typing', card), lines = $$('.rl', card);
    const voucher = $('.voucher', card), vRows = $$('.v-row', voucher), stamp = $('.stamp', voucher);
    G.set(vRows, { autoAlpha: 0, y: 6 });
    G.set(stamp, { autoAlpha: 0, scale: 1.7, rotate: -18 });
    const blink = G.to(cur, { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: 'steps(1)' });
    watchLoops($('.hero'), blink);

    let started = false, scrolled = false, visible = false, idle;
    const textWidth = (txt) => {
      const c = textWidth.c || (textWidth.c = d.createElement('canvas').getContext('2d'));
      c.font = getComputedStyle(input).font;
      return c.measureText(txt).width;
    };
    const start = () => {
      if (started) return;
      started = true; clearTimeout(idle);
      removeEventListener('scroll', onFirstScroll);
      blink.kill();
      const prompt = input.dataset.prompt;
      const ir = input.getBoundingClientRect();
      const widths = bars.map((b) => b.getBoundingClientRect().width);
      const gap = 5, th = 5;
      const total = Math.min(textWidth(prompt), ir.width - 8);
      const k = (total - gap * (bars.length - 1)) / widths.reduce((a, b) => a + b, 0);
      let x = ir.left;
      const tgt = bars.map((b, i) => {
        const r = b.getBoundingClientRect(), tw = Math.max(4, widths[i] * k);
        const t = { x: x - r.left, y: ir.top + ir.height / 2 - th / 2 - r.top, sx: tw / r.width, sy: th / r.height };
        x += tw + gap;
        return t;
      });
      const p = { n: 0 };
      G.timeline()
        .to(cur, { autoAlpha: 0, duration: 0.2 }, 0)
        .to(bars, { x: (i) => tgt[i].x, y: (i) => tgt[i].y, scaleX: (i) => tgt[i].sx, scaleY: (i) => tgt[i].sy, transformOrigin: '0 0', duration: 0.75, stagger: 0.04, ease: 'power3.inOut' }, 0)
        .add(() => { input.classList.add('typed'); input.textContent = ''; }, 0.98)
        .to(p, { n: prompt.length, duration: prompt.length * 0.03, ease: 'none', onUpdate: () => { input.textContent = prompt.slice(0, Math.round(p.n)); } }, 0.98)
        .to(bars, { autoAlpha: 0, duration: 0.18, stagger: 0.08, ease: 'none' }, 0.98)
        .to(send, { scale: 1.16, duration: 0.16, yoyo: true, repeat: 1, ease: 'power2.out' }, '+=0.12')
        .fromTo(send, { boxShadow: '0 0 0 0 rgba(18,181,166,.6)' }, { boxShadow: '0 0 0 12px rgba(18,181,166,0)', duration: 0.6, ease: 'power2.out', clearProps: 'boxShadow' }, '<')
        .add(() => { input.classList.remove('typed'); input.textContent = input.dataset.placeholder; }, '>-0.35')
        .fromTo(user, { autoAlpha: 0, y: 14, scale: 0.96, transformOrigin: '100% 100%' }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'expo.out' }, '<')
        .set(typing, { display: 'flex', autoAlpha: 1 }, '+=0.12')
        .set(typing, { display: 'none' }, '+=0.7')
        .add(lines.map((l, i) => G.fromTo(l, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out', delay: i * 0.3, onStart: () => mark(l) })))
        .fromTo(voucher, { autoAlpha: 0, y: 18, rotationX: -14, transformPerspective: 900, transformOrigin: '50% 0%' }, { autoAlpha: 1, y: 0, rotationX: 0, duration: 0.7, ease: 'expo.out' }, '-=0.1')
        .to(vRows, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.07 }, '<0.1')
        .to(stamp, { autoAlpha: 1, scale: 1, rotate: -4, duration: 0.55, ease: 'back.out(2.4)' }, '>-0.05');
    };
    const check = () => {
      if (started || !visible) return;
      if (scrolled) { start(); return; }
      clearTimeout(idle);
      idle = setTimeout(start, introOn ? 4600 : 3200); // nobody scrolled: play anyway
    };
    const onFirstScroll = () => { if (scrollY > 4) { scrolled = true; check(); } };
    addEventListener('scroll', onFirstScroll, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.intersectionRatio >= 0.3; check(); }, { threshold: [0, 0.3, 0.6] }).observe(card);
  })();

  /* Gentle scroll tilt on the hero card as it leaves. */
  G.to(heroVisual, { rotationX: 7, y: -24, transformPerspective: 1400, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });

  /* ======================================================================
     Pinned chapters: created first and in page order so later triggers
     measure the pin spacing correctly.
     ====================================================================== */
  const mm = G.matchMedia();

  /* ---------------------------------------------------------- 3. problem clock */
  const prob = $('.problem'), cSteps = $$('.cstep', prob), peach = $('.peach-layer', prob);
  mm.add('(min-width: 900px)', () => {
    prob.classList.add('pin-mode');
    const stage = $('.clock-stage', prob);
    const tl = G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: stage, start: 'center 54%', end: () => '+=' + innerHeight * 2.6, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 30 },
    });
    const freezeAt = [];
    cSteps.forEach((st, i) => {
      const rows = $$('.er', st), vals = $$('.er-v', st), focus = $('.ec-focus', st), timer = $('.timer', st), save = $('.ec-save', st);
      const secs = +timer.dataset.seconds, p = { s: 0 };
      G.set(vals, { autoAlpha: 0, x: -8 });
      G.set(focus, { autoAlpha: 0 });
      setTimer(timer, 0);
      let t0 = tl.duration();
      if (i > 0) {
        tl.to(cSteps[i - 1], { autoAlpha: 0, y: -40, duration: 1, ease: 'power2.inOut' }, t0)
          .fromTo(st, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.inOut' }, t0);
        t0 += 1;
      }
      tl.to(p, { s: secs, duration: rows.length, onUpdate: () => setTimer(timer, p.s) }, t0);
      rows.forEach((r, j) => {
        tl.to(focus, { autoAlpha: 1, y: () => r.offsetTop - 10, height: () => r.offsetHeight, duration: 0.3, ease: 'power2.inOut' }, t0 + j)
          .to(vals[j], { autoAlpha: 1, x: 0, duration: 0.6, ease: 'power2.out' }, t0 + j + 0.25);
      });
      const end = t0 + rows.length;
      tl.to(save, { scale: 0.92, duration: 0.12, yoyo: true, repeat: 1 }, end - 0.25)
        .to(focus, { autoAlpha: 0, duration: 0.3 }, end)
        .to(peach, { opacity: i === 0 ? 0.6 : 1, duration: 0.8 }, end)
        .to({}, { duration: 1.4 }, end);
      freezeAt[i] = end;
    });
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      cSteps.forEach((st, i) => {
        freeze($('.timer', st), t >= freezeAt[i] - 0.01);
        $('.ec-save', st).classList.toggle('press', t >= freezeAt[i] - 0.25);
      });
    });
    return () => {
      prob.classList.remove('pin-mode');
      cSteps.forEach((st) => { const tm = $('.timer', st); setTimer(tm, +tm.dataset.seconds); freeze(tm, false); $('.ec-save', st).classList.remove('press'); });
    };
  });
  mm.add('(max-width: 899px)', () => {
    cSteps.forEach((st) => {
      const timer = $('.timer', st), vals = $$('.er-v', st), secs = +timer.dataset.seconds;
      setTimer(timer, 0);
      G.set(vals, { autoAlpha: 0, x: -8 });
      ST.create({
        trigger: st, start: 'top 72%', once: true,
        onEnter: () => {
          const p = { s: 0 };
          G.timeline()
            .to(vals, { autoAlpha: 1, x: 0, stagger: 0.16, duration: 0.4 }, 0)
            .to(p, { s: secs, duration: 1.6, ease: 'power1.inOut', onUpdate: () => setTimer(timer, p.s), onComplete: () => freeze(timer, true) }, 0);
        },
      });
    });
    G.to(peach, { opacity: 0.85, ease: 'none', scrollTrigger: { trigger: prob, start: 'top 30%', end: 'top -40%', scrub: true } });
    return () => cSteps.forEach((st) => { const tm = $('.timer', st); setTimer(tm, +tm.dataset.seconds); freeze(tm, false); });
  });

  /* ---------------------------------------------------------- 4. the bridge */
  const how = $('.how'), track = $('.flow-track', how), packet = $('.packet', how), fill = $('.flow-fill', how), back = $('.flow-back', how);
  const nodes = $$('.node', how), nodeBodies = $$('.node-body', how), prog = $('.t-prog i', how);
  const ripple = G.timeline({ paused: true }).fromTo($$('.ripple', how), { scale: 1, opacity: 0.9 }, { scale: 2.2, opacity: 0, duration: 1.1, stagger: 0.22, ease: 'power2.out' });
  mm.add('(min-width: 900px)', () => {
    packet.style.display = 'block';
    G.set(fill, { scaleX: 0 });
    G.set(back, { scaleX: 0 });
    G.set(prog, { scaleX: 0 });
    G.set(nodeBodies, { autoAlpha: 0, y: 12 });
    const W = () => track.offsetWidth;
    const tl = G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: $('.flow-stage', how), start: 'center 54%', end: () => '+=' + innerHeight * 2.2, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 20 },
    });
    tl.fromTo(packet, { x: 0 }, { x: W, duration: 3, ease: 'power1.inOut' }, 0.3)
      .to(fill, { scaleX: 1, duration: 3, ease: 'power1.inOut' }, 0.3)
      .to(packet, { x: 0, duration: 3, ease: 'power1.inOut' }, 4)
      .to(back, { scaleX: 1, duration: 3, ease: 'power1.inOut' }, 4)
      .to(prog, { scaleX: 1, duration: 7 }, 0)
      .to({}, { duration: 0.6 }, 7);
    nodeBodies.forEach((b, i) => tl.to(b, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, Math.max(0, 0.3 + i - 0.2)));
    let last = 0;
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      nodes.forEach((n, i) => n.classList.toggle('on', t >= 0.3 + i - 0.05));
      packet.classList.toggle('back', t >= 3.6);
      if (last < 3.3 && t >= 3.3) ripple.restart();
      last = t;
    });
    return () => { packet.style.display = ''; nodes.forEach((n) => n.classList.remove('on')); packet.classList.remove('back'); };
  });
  mm.add('(max-width: 899px)', () => {
    G.fromTo(fill, { scaleY: 0, scaleX: 1 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: $('.nodes', how), start: 'top 70%', end: 'bottom 55%', scrub: 0.6 } });
    nodes.forEach((n, i) => ST.create({
      trigger: n, start: 'top 68%',
      onEnter: () => { n.classList.add('on'); if (i === 3) ripple.restart(); },
      onLeaveBack: () => n.classList.remove('on'),
    }));
    G.fromTo(prog, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: $('.flow-meta', how), start: 'top 90%', end: 'top 55%', scrub: true } });
    return () => nodes.forEach((n) => n.classList.remove('on'));
  });

  /* ---------------------------------------------------------- 5. checks */
  const chk = $('.checks'), cStage = $('.checks-stage', chk), svg = $('.check-lines', chk), items = $$('.check', chk), cVoucher = $('.voucher-big', chk);
  const NS = 'http://www.w3.org/2000/svg';
  const lines = items.map(() => {
    const p = d.createElementNS(NS, 'path'); p.setAttribute('pathLength', '1');
    const c = d.createElementNS(NS, 'circle'); c.setAttribute('r', '3.5'); c.style.opacity = '0';
    svg.append(p, c);
    return { p, c };
  });
  const targetOf = (it) => $(`[data-t="${it.dataset.target}"]`, cVoucher);
  function drawLines() {
    const sr = cStage.getBoundingClientRect();
    items.forEach((it, i) => {
      const left = !!it.closest('.cl-left');
      const tick = $('.tick', it).getBoundingClientRect(), ir = it.getBoundingClientRect();
      const tgt = targetOf(it), row = tgt.closest('.v-row') || tgt, rr = row.getBoundingClientRect();
      const x1 = (left ? ir.right + 10 : ir.left - 10) - sr.left, y1 = tick.top + tick.height / 2 - sr.top;
      const x2 = (left ? rr.left - 4 : rr.right + 4) - sr.left, y2 = rr.top + rr.height / 2 - sr.top;
      const dx = Math.max(24, Math.abs(x2 - x1) * 0.5) * (left ? 1 : -1);
      lines[i].p.setAttribute('d', `M${x1.toFixed(1)},${y1.toFixed(1)} C${(x1 + dx).toFixed(1)},${y1.toFixed(1)} ${(x2 - dx).toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`);
      lines[i].c.setAttribute('cx', x2.toFixed(1));
      lines[i].c.setAttribute('cy', y2.toFixed(1));
    });
  }
  const tickParts = (it) => [$('.tick-ring', it), $('.tick-mark', it)];
  mm.add('(min-width: 900px)', () => {
    drawLines();
    G.set(items, { opacity: 0.3 });
    items.forEach((it) => G.set(tickParts(it), { strokeDashoffset: 1 }));
    G.set(lines.map((l) => l.p), { strokeDashoffset: 1 });
    const tl = G.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: cStage, start: 'center 54%', end: () => '+=' + innerHeight * 2, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 10, onRefresh: drawLines },
    });
    items.forEach((it, i) => {
      const [ring, mk] = tickParts(it), at = 0.2 + i;
      tl.to(it, { opacity: 1, duration: 0.35 }, at)
        .to(ring, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, at)
        .to(mk, { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, at + 0.35)
        .to(lines[i].p, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' }, at + 0.25)
        .to(lines[i].c, { opacity: 1, duration: 0.1 }, at + 0.78);
    });
    tl.to({}, { duration: 0.8 }, 6.2);
    tl.eventCallback('onUpdate', () => {
      const t = tl.time();
      items.forEach((it, i) => targetOf(it).classList.toggle('on', t >= 0.2 + i + 0.8));
    });
    const onResize = () => drawLines();
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); items.forEach((it) => targetOf(it).classList.remove('on')); };
  });
  mm.add('(max-width: 899px)', () => {
    items.forEach((it) => {
      const parts = tickParts(it);
      G.set(parts, { strokeDashoffset: 1 });
      G.set(it, { autoAlpha: 0, y: 20 });
      ST.create({
        trigger: it, start: 'top 85%', once: true,
        onEnter: () => {
          G.timeline().to(it, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' })
            .to(parts[0], { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, 0.1)
            .to(parts[1], { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, 0.45)
            .add(() => targetOf(it).classList.add('on'), 0.5);
        },
      });
    });
    return () => items.forEach((it) => targetOf(it).classList.remove('on'));
  });

  /* ======================================================================
     Everything else (no pins)
     ====================================================================== */

  /* Signature heading reveal: words rise out of a mask, line settles from 1.04. */
  $$('.split').forEach((h) => {
    if (h.classList.contains('hero-h1')) return;
    const words = $$('.wi', h);
    G.set(words, { yPercent: 115, rotate: 6 });
    G.set(h, { scale: 1.04, transformOrigin: h.closest('.center') ? '50% 100%' : '0% 100%' });
    ST.create({
      trigger: h, start: 'top 88%', once: true,
      onEnter: () => {
        G.to(words, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out' });
        G.to(h, { scale: 1, duration: 1.1, ease: 'expo.out' });
      },
    });
  });

  /* Fade-up blocks and 3D cards. */
  G.set('.r', { autoAlpha: 0, y: 28 });
  ST.batch('.r', { start: 'top 90%', once: true, onEnter: (els) => G.to(els, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', overwrite: true }) });
  G.set('.r3', { autoAlpha: 0, y: 64, rotationX: 10, transformPerspective: 1200, transformOrigin: '50% 100%' });
  ST.batch('.r3', {
    start: 'top 88%', once: true,
    onEnter: (els) => {
      G.to(els, { autoAlpha: 1, y: 0, rotationX: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', overwrite: true });
      els.forEach((el, i) => { const s = $('.stamp', el); if (s) G.fromTo(s, { autoAlpha: 0, scale: 1.7, rotate: -18 }, { autoAlpha: 1, scale: 1, rotate: -4, duration: 0.55, ease: 'back.out(2.4)', delay: 0.6 + i * 0.12 }); });
    },
  });

  /* Markers sweep when their line is on screen (hero ones are driven by the chat). */
  $$('.hl').filter((m) => !m.closest('.hero')).forEach((m) => ST.create({ trigger: m, start: 'top 85%', once: true, onEnter: () => m.classList.add('on') }));

  /* Ageing bars grow. */
  $$('.ageing').forEach((a) => {
    const bars = $$('.ag-bar i', a);
    G.set(bars, { scaleX: 0 });
    ST.create({ trigger: a, start: 'top 90%', once: true, onEnter: () => G.to(bars, { scaleX: (i, el) => +getComputedStyle(el).getPropertyValue('--v') || 1, duration: 1, stagger: 0.08, ease: 'expo.out' }) });
  });

  /* Features: cards rise in, and again on every tab change. */
  const feats = (panel) => $$('.feat, .soon', panel);
  G.set(feats($('#features .tabpanel:not([data-inactive])')), { autoAlpha: 0, y: 24 });
  ST.create({ trigger: '#features .tabs', start: 'top 80%', once: true, onEnter: () => G.to(feats($('#features .tabpanel:not([data-inactive])')), { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.7, ease: 'expo.out' }) });
  $$('[data-tabs]').forEach((root) => root.addEventListener('tabchange', (e) => {
    const p = e.detail.panel;
    const kids = p.querySelector('.who-panel') ? [$('.who-panel', p), ...$$('.who-copy > *, .who-illo > *', p)] : feats(p);
    G.fromTo(kids, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, stagger: 0.04, duration: 0.6, ease: 'expo.out', overwrite: true });
  }));

  /* Company switcher: the pill follows whichever company you name. */
  (function switcher() {
    const sw = $('[data-switcher]');
    if (!sw) return;
    const steps = JSON.parse(sw.dataset.switcher);
    const name = $('.sw-name', sw), say = $('.sw-say', sw), co = $('.sw-co', sw), reply = co.parentNode, lis = $$('.sw-list li', sw);
    let idx = 1, timer = null;
    const cycle = () => {
      idx = (idx + 1) % steps.length;
      const s = steps[idx];
      G.timeline()
        .to(say, { autoAlpha: 0, y: -6, duration: 0.25 })
        .add(() => { say.textContent = s.say; })
        .to(say, { autoAlpha: 1, y: 0, duration: 0.35 })
        .to(name, { yPercent: -110, duration: 0.3, ease: 'power2.in' }, '+=0.3')
        .add(() => { name.textContent = s.company; co.textContent = s.company + ':'; lis.forEach((l, i) => l.classList.toggle('on', i === idx)); })
        .fromTo(name, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: 'expo.out' })
        .fromTo(reply, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'expo.out' }, '<0.05');
    };
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(cycle, 3200);
    }, { threshold: 0.4 }).observe(sw);
  })();

  /* Security tiles: rise in while their icon draws itself. */
  const tiles = $$('.tile');
  tiles.forEach((t) => $$('.draw > *', t).forEach((s) => s.setAttribute('pathLength', '1')));
  G.set(tiles, { autoAlpha: 0, y: 32 });
  G.set($$('.tile .draw > *'), { strokeDasharray: 1, strokeDashoffset: 1 });
  ST.batch(tiles, {
    start: 'top 88%', once: true,
    onEnter: (els) => {
      G.to(els, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out' });
      els.forEach((el, k) => G.to($$('.draw > *', el), { strokeDashoffset: 0, duration: 1.2, delay: 0.15 + k * 0.08, stagger: 0.08, ease: 'power2.inOut' }));
    },
  });

  /* Set-up timeline draws itself; steps light up as the line reaches them. */
  (function timeline() {
    const tlEl = $('.timeline'), line = $('.tl-line i', tlEl), steps = $$('.tl-step', tlEl);
    mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899px)' }, (ctx) => {
      const prop = ctx.conditions.desk ? 'scaleX' : 'scaleY';
      G.fromTo(line, { [prop]: 0 }, {
        [prop]: 1, ease: 'none',
        scrollTrigger: {
          trigger: tlEl, start: 'top 75%', end: ctx.conditions.desk ? 'bottom 55%' : 'bottom 65%', scrub: 0.6,
          onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle('on', self.progress >= i / (steps.length - 1) - 0.02)),
        },
      });
      return () => steps.forEach((s) => s.classList.remove('on'));
    });
  })();

  /* ---------------------------------------------------------- 6. outro */
  (function outro() {
    const stage = $('.fold-stage');
    if (!stage) return;
    const card = $('.answer-card', stage), bars = $$('.al-bar', card), texts = $$('.al-text', card);
    const fbs = $$('.fold-p .fb', stage), fc = $('.fold-p .fc', stage);
    const tt = $('.tt-text'), full = tt.dataset.text;
    tt.textContent = '';
    let done = false;
    const place = () => bars.map((b, i) => {
      b.style.width = texts[i].offsetWidth + 'px';
      G.set(b, { clearProps: 'transform' });
      const r = b.getBoundingClientRect(), f = fbs[i].getBoundingClientRect();
      return { x: f.left - r.left, y: f.top - r.top, sx: f.width / r.width, sy: f.height / r.height };
    });
    const run = () => {
      const tg = place();
      const p = { n: 0 };
      G.timeline({ onComplete: () => { done = true; } })
        .to(texts, { autoAlpha: 0, duration: 0.35, stagger: 0.04 }, 0)
        .to(bars, { opacity: 1, duration: 0.3, stagger: 0.04 }, 0.05)
        .to(card, { backgroundColor: 'rgba(255,255,255,0)', boxShadow: '0 0 0 0 rgba(0,0,0,0)', duration: 0.5 }, 0.3)
        .to(bars, { x: (i) => tg[i].x, y: (i) => tg[i].y, scaleX: (i) => tg[i].sx, scaleY: (i) => tg[i].sy, transformOrigin: '0 0', duration: 0.9, stagger: 0.04, ease: 'expo.inOut' }, 0.45)
        .to(fc, { opacity: 1, duration: 0.01 }, 1.6).to(fc, { opacity: 0, duration: 0.01 }, 1.75).to(fc, { opacity: 1, duration: 0.01 }, 1.9)
        .to(fc, { opacity: 0, duration: 0.01 }, 2.05).to(fc, { opacity: 1, duration: 0.01 }, 2.2)
        .to(p, { n: full.length, duration: full.length * 0.045, ease: 'none', onUpdate: () => { tt.textContent = full.slice(0, Math.round(p.n)); } }, 2.0);
    };
    ST.create({ trigger: stage, start: 'top 70%', once: true, onEnter: run });
    addEventListener('resize', () => {
      if (!done) return;
      const tg = place();
      bars.forEach((b, i) => G.set(b, { x: tg[i].x, y: tg[i].y, scaleX: tg[i].sx, scaleY: tg[i].sy, transformOrigin: '0 0' }));
    });
  })();

  /* ---------------------------------------------------------- pointer polish */
  if (fine) {
    $$('.magnetic').forEach((b) => {
      const xTo = G.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), yTo = G.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width - 0.5) * 12);
        yTo(((e.clientY - r.top) / r.height - 0.5) * 12);
      });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
    $$('.tilt').forEach((el) => {
      G.set(el, { transformPerspective: 1100 });
      const rx = G.quickTo(el, 'rotationX', { duration: 0.7, ease: 'power3' }), ry = G.quickTo(el, 'rotationY', { duration: 0.7, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 10);  // max 5 degrees
        rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
      });
      el.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  ST.sort();
  addEventListener('load', () => ST.refresh());
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => ST.refresh());
})();
