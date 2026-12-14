/* Navigation menu, project-card tilt and email copy. Shared by every page. */
(function () {
  // Load the decorative 3D stage only after the first paint and when it is visible.
  const script = document.currentScript;
  const sceneModule = script && script.dataset.sceneModule;
  const host = document.querySelector('[data-scene]');
  if (sceneModule && host) {
    const url = new URL(sceneModule, script.src).href;
    let observer, scheduled = false, loaded = false;
    const load = () => {
      if (loaded || document.hidden) return;
      const rect = host.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      loaded = true;
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', schedule);
      import(url).catch(() => host.classList.add('no-webgl'));
    };
    function schedule() {
      if (loaded || scheduled || document.hidden) return;
      scheduled = true;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        scheduled = false;
        load();
      }));
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) schedule();
      });
      observer.observe(host);
    } else schedule();
    document.addEventListener('visibilitychange', schedule);
  }

  /* ── mobile menu ── */
  const nav = document.querySelector('.nav');
  const btn = nav && nav.querySelector('.menu-btn');
  if (btn) {
    const set = (open) => {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('span').textContent = open ? 'Close' : 'Menu';
    };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) set(false); });
  }

  /* ── 3D tilt on project cards ── */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      let frame = 0, rect, clientX, clientY;
      el.addEventListener('pointerenter', () => { rect = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', (e) => {
        clientX = e.clientX; clientY = e.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (!rect) return;
          const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
          const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
          el.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
          el.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
          el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        });
      }, { passive: true });
      el.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0; rect = null;
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ── copy email ── */
  document.querySelectorAll('[data-copy]').forEach((b) => {
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = 'Email copied';
      } catch (e) {
        b.textContent = 'Press Ctrl+C to copy';
        const range = document.createRange();
        range.selectNodeContents(document.querySelector('.email'));
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      }
      setTimeout(() => { b.textContent = 'Copy email'; }, 2200);
    });
  });
})();
