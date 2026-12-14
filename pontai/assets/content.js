/* PONT AI blog and FAQ pages. Plain JS, no libraries: menu, accordions,
   reading progress, table of contents, blog filters, FAQ search and links. */
(() => {
  const d = document;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];

  /* ---------------------------------------------------------- header */
  const header = $('[data-header]');
  const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------- menu sheet */
  const sheet = $('#menu-sheet'), openBtn = $('[data-menu-open]');
  if (sheet && openBtn) {
    const focusables = () => $$('a[href], button:not([disabled])', sheet);
    const close = (restore = true) => {
      if (sheet.hidden) return;
      sheet.hidden = true; openBtn.setAttribute('aria-expanded', 'false'); d.body.style.overflow = '';
      if (restore) openBtn.focus();
    };
    openBtn.addEventListener('click', () => {
      sheet.hidden = false; openBtn.setAttribute('aria-expanded', 'true'); d.body.style.overflow = 'hidden';
      focusables()[0].focus();
    });
    $('[data-menu-close]', sheet).addEventListener('click', () => close());
    $$('a', sheet).forEach((a) => a.addEventListener('click', () => close(false)));
    sheet.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------------------------------------------------------- accordions */
  const setOpen = (btn, open) => {
    btn.setAttribute('aria-expanded', String(open));
    d.getElementById(btn.getAttribute('aria-controls')).classList.toggle('open', open);
  };
  $$('.acc-btn').forEach((b) => b.addEventListener('click', () => setOpen(b, b.getAttribute('aria-expanded') !== 'true')));

  /* A link straight to one answer (#q-...) opens it. */
  const openFromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const item = d.getElementById(id);
    const btn = item && item.classList.contains('acc-item') && $('.acc-btn', item);
    if (!btn) return;
    setOpen(btn, true);
    item.classList.add('flash');
    setTimeout(() => item.classList.remove('flash'), 2000);
    requestAnimationFrame(() => item.scrollIntoView({ block: 'start' }));
  };
  addEventListener('hashchange', openFromHash);
  openFromHash();

  /* ---------------------------------------------------------- copy link */
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const hash = b.dataset.copy ? '#' + b.dataset.copy : '';
    const url = location.origin + location.pathname + hash;
    try { await navigator.clipboard.writeText(url); } catch (e) { history.replaceState(null, '', hash || location.pathname); }
    const label = $('.sr-only', b), old = label.textContent;
    b.classList.add('done'); label.textContent = b.dataset.done;
    setTimeout(() => { b.classList.remove('done'); label.textContent = old; }, 1800);
  }));

  /* ---------------------------------------------------------- reading progress */
  const bar = $('[data-progress]'), article = $('[data-article]');
  if (bar && article) {
    const upd = () => {
      const r = article.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      bar.style.transform = `scaleX(${p})`;
    };
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  /* ---------------------------------------------------------- table of contents */
  const tocLinks = $$('[data-toc] a');
  if (tocLinks.length) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const heads = [...map.keys()].map((id) => d.getElementById(id)).filter(Boolean);
    let current = null, ticking = false;
    const upd = () => {
      ticking = false;
      // The current section is the last heading above the top third of the screen.
      const line = innerHeight * 0.3;
      let hit = null;
      for (const h of heads) if (h.getBoundingClientRect().top < line) hit = h;
      if (hit === current) return;
      current = hit;
      tocLinks.forEach((a) => a.removeAttribute('aria-current'));
      if (hit) map.get(hit.id).setAttribute('aria-current', 'location');
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------------------------------------------------------- blog filters */
  const filters = $$('[data-filter]');
  if (filters.length) {
    const cards = $$('[data-cat]');
    const empty = $('[data-filter-empty]');
    filters.forEach((f) => f.addEventListener('click', () => {
      const cat = f.dataset.filter;
      filters.forEach((x) => x.setAttribute('aria-pressed', String(x === f)));
      let shown = 0;
      cards.forEach((c) => { const on = cat === 'all' || c.dataset.cat === cat; c.hidden = !on; shown += on; });
      if (empty) empty.hidden = shown > 0;
    }));
  }

  /* ---------------------------------------------------------- faq search */
  const search = $('[data-faq-search]');
  if (search) {
    const items = $$('.faq-hub .acc-item');
    const groups = $$('[data-group]');
    const count = $('[data-faq-count]');
    const none = $('[data-faq-none]');
    const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu, ' ');
    const texts = items.map((it) => norm(it.textContent));
    const run = () => {
      const words = norm(search.value).split(/\s+/).filter(Boolean);
      let total = 0;
      items.forEach((it, i) => { const on = words.every((w) => texts[i].includes(w)); it.hidden = !on; total += on; });
      groups.forEach((g) => { g.hidden = !$$('.acc-item', g).some((it) => !it.hidden); });
      count.textContent = `${total} ${total === 1 ? count.dataset.one : count.dataset.many}`;
      none.hidden = total > 0;
    };
    search.addEventListener('input', run);
    search.closest('form').addEventListener('submit', (e) => e.preventDefault());
    run();
  }
  const catLinks = $$('[data-cat-link]');
  if (catLinks.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      catLinks.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-30% 0px -60% 0px' });
    $$('[data-group]').forEach((g) => io.observe(g));
  }

  /* ---------------------------------------------------------- sticky mobile cta */
  const mcta = $('[data-mcta]');
  if (mcta) {
    const upd = () => mcta.classList.toggle('show', scrollY > innerHeight * 0.6 && innerHeight + scrollY < d.documentElement.scrollHeight - 600);
    addEventListener('scroll', upd, { passive: true });
    upd();
  }
})();
