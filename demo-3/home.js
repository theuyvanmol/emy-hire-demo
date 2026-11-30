// Demo 2 homepage motion. Transforms only, one rAF loop, respects reduced motion.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 901px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const heroMedia = $('.yh-hero-media');
  const heroInner = $('.yh-hero-inner');
  const hero = $('.yh-hero');
  const bands = $$('.yb').map(b => [b, $('.yb-media', b)]);
  const plates = $$('.plate-photo img');
  const steps = $('.steps');

  // ---------- Diggers by weight: pinned horizontal scroll ----------
  const yw = $('.yw');
  const pin = $('.yw-pin');
  const stage = $('.yw-stage');
  const track = $('.yw-track');
  const panels = $$('.yw-panel');
  const nums = panels.map(p => $('.yw-num', p));
  const machines = panels.map(p => $('.yw-machine', p));
  const marker = $('.yw-marker');
  const stops = $$('.yw-scale button');
  const n = panels.length;
  let pinned = false;

  function setupPin() {
    pinned = wide.matches && !reduce.matches;
    yw.classList.toggle('is-pinned', pinned);
    if (pinned) {
      const stageH = innerHeight - 70;
      // Scroll distance: a little more than one screen per panel feels unhurried.
      pin.style.setProperty('--pin-h', (stageH + (n - 1) * innerHeight * 0.95) + 'px');
    } else {
      pin.style.removeProperty('--pin-h');
      track.style.transform = '';
      nums.forEach(el => el.style.transform = '');
      machines.forEach(el => el.style.transform = '');
    }
  }

  function pinProgress() {
    const r = pin.getBoundingClientRect();
    const range = pin.offsetHeight - stage.offsetHeight;
    return range > 0 ? clamp((70 - r.top) / range) : 0;
  }

  stops.forEach((b, i) => b.addEventListener('click', () => {
    if (!pinned) { panels[i].scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); return; }
    const top = pin.getBoundingClientRect().top + scrollY - 70;
    const range = pin.offsetHeight - stage.offsetHeight;
    scrollTo({ top: top + range * (i / (n - 1)) + 1, behavior: 'smooth' });
  }));

  // ---------- Directory: photo preview that follows the pointer ----------
  const peek = $('.yd-peek'), peekImg = peek && $('img', peek);
  let px = 0, py = 0, tx = 0, ty = 0, peekOn = false;
  $$('.yd-list a[data-img]').forEach(a => {
    a.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      if (peekImg.getAttribute('src') !== a.dataset.img) peekImg.src = a.dataset.img;
      peekOn = true; peek.classList.add('on');
      if (!px) { px = tx = e.clientX; py = ty = e.clientY; }
    });
    a.addEventListener('pointerleave', () => { peekOn = false; peek.classList.remove('on'); });
  });
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });

  // ---------- Main loop ----------
  let ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    const motion = !reduce.matches;

    if (motion && hero && innerWidth > 900) {
      const h = hero.offsetHeight;
      if (y < h * 1.2) {
        heroMedia.style.transform = `translate3d(0, ${y * 0.32}px, 0)`;
        heroInner.style.transform = `translate3d(0, ${y * -0.12}px, 0)`;
        heroInner.style.opacity = String(clamp(1 - y / (h * 0.85)));
      }
    }

    if (pinned) {
      const p = pinProgress();
      const pos = p * (n - 1);
      track.style.transform = `translate3d(${-pos * 100}%, 0, 0)`;
      panels.forEach((panel, i) => {
        const d = pos - i; // -1 … 0 … 1 as the panel passes through
        if (Math.abs(d) > 1.2) return;
        nums[i].style.transform = `translate3d(${d * 38}%, 0, 0)`;
        machines[i].style.transform = `translate3d(${d * -6}%, ${Math.abs(d) * 24}px, 0) rotate(${d * -1.2}deg)`;
      });
      marker.style.left = (12.5 + p * 75) + '%';
      const cur = Math.round(pos);
      stops.forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
    }

    const big = innerWidth > 900;
    if (motion && big) for (const [band, media] of bands) {
      const r = band.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const t = (r.top + r.height / 2 - vh / 2) / vh;
        media.style.transform = `translate3d(0, ${t * -12}%, 0)`;
      }
    }

    if (motion && innerWidth > 900) for (const img of plates) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const t = clamp((vh - r.top) / (vh + r.height));
      img.style.transform = `translate3d(0, ${(-t * 15).toFixed(2)}%, 0)`;
    }

    if (steps) {
      const r = steps.getBoundingClientRect();
      const road = clamp((vh * 0.85 - r.top) / (vh * 0.55));
      steps.style.setProperty('--road', road.toFixed(3));
      $$('li', steps).forEach((li, i, all) => li.classList.toggle('done', road >= i / (all.length - 1) - 0.001));
    }

    if (peek && (peekOn || peek.classList.contains('on'))) {
      px += (tx - px) * 0.18; py += (ty - py) * 0.18;
      peek.style.transform = `translate3d(${px + 24}px, ${py - 110}px, 0)`;
      if (Math.abs(tx - px) > 0.5 || Math.abs(ty - py) > 0.5) request();
    }
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  addEventListener('scroll', request, { passive: true });
  addEventListener('pointermove', () => { if (peekOn) request(); }, { passive: true });
  addEventListener('resize', () => { setupPin(); request(); });
  wide.addEventListener('change', () => { setupPin(); request(); });
  reduce.addEventListener('change', () => { setupPin(); request(); });
  setupPin();
  request();
})();
