// Demo 3 homepage motion: whole pictures move at different speeds (never zoomed or cropped),
// a pinned horizontal "diggers by weight" scroll on desktop, job tabs, and the hire-steps line.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 901px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const HEADER = 72;

  // Job tabs
  const tabs = $$('.tabs [role="tab"]');
  function select(i) {
    tabs.forEach((t, k) => {
      const on = k === i, panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      panel.hidden = !on; panel.classList.toggle('is-in', on);
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      select(n); tabs[n].focus();
    });
  });

  // Pinned weight section
  const sec = $('.s-weight'), pin = $('.w-pin'), stage = $('.w-stage'), track = $('.w-track');
  const panels = $$('.w-panel'), nums = panels.map(p => $('.w-num', p)), cards = panels.map(p => $('.w-card', p));
  const marker = $('.w-marker'), stops = $$('.w-scale button'), n = panels.length;
  let pinned = false;
  function setupPin() {
    pinned = wide.matches && !reduce.matches;
    sec.classList.toggle('is-pinned', pinned);
    if (pinned) pin.style.setProperty('--pin-h', (innerHeight - HEADER + (n - 1) * innerHeight * 0.9) + 'px');
    else { pin.style.removeProperty('--pin-h'); track.style.transform = ''; nums.forEach(e => e.style.transform = ''); cards.forEach(e => e.style.transform = ''); }
  }
  const progress = () => { const r = pin.getBoundingClientRect(), range = pin.offsetHeight - stage.offsetHeight; return range > 0 ? clamp((HEADER - r.top) / range) : 0; };
  stops.forEach((b, i) => b.addEventListener('click', () => {
    if (!pinned) { panels[i].scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); return; }
    const top = pin.getBoundingClientRect().top + scrollY - HEADER, range = pin.offsetHeight - stage.offsetHeight;
    scrollTo({ top: top + range * (i / (n - 1)) + 1, behavior: 'smooth' });
  }));

  // Elements that drift
  const heroPhoto = $('.hero-bg'), heroChip = $('.hero-chip'), heroText = $('.hero-text'), featurePhoto = $('.feature-photo');
  const strip = $('.strip'), stripSec = $('.s-strip');
  const steps = $('.steps'), stepItems = steps ? $$('li', steps) : [];

  let queued = false;
  function frame() {
    queued = false;
    const y = scrollY, vh = innerHeight, motion = !reduce.matches && wide.matches;
    if (motion && y < vh * 1.4) {
      heroPhoto.style.transform = `translate3d(0, ${(y * 0.3).toFixed(1)}px, 0)`;
      heroChip.style.transform = `translate3d(0, ${(y * -0.12).toFixed(1)}px, 0)`;
      heroText.style.transform = `translate3d(0, ${(y * -0.06).toFixed(1)}px, 0)`;
    }
    if (pinned) {
      const p = progress(), pos = p * (n - 1);
      track.style.transform = `translate3d(${-pos * 100}%, 0, 0)`;
      panels.forEach((_, i) => {
        const d = pos - i; if (Math.abs(d) > 1.2) return;
        nums[i].style.transform = `translate3d(${d * 40}%, 0, 0)`;
        cards[i].style.transform = `translate3d(${d * -8}%, ${Math.abs(d) * 26}px, 0) rotate(${d * -1.4}deg)`;
      });
      marker.style.left = (12.5 + p * 75) + '%';
      const cur = Math.round(pos);
      stops.forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
    }
    if (motion && strip) {
      const r = stripSec.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const t = clamp((vh - r.top) / (vh + r.height));
        strip.style.transform = `translate3d(${(-t * Math.max(0, strip.scrollWidth - innerWidth)).toFixed(1)}px, 0, 0)`;
      }
    }
    if (motion && featurePhoto) {
      const r = featurePhoto.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) featurePhoto.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -0.12).toFixed(1)}px, 0)`;
    }
    if (steps) {
      const r = steps.getBoundingClientRect();
      const road = reduce.matches ? 1 : clamp((vh * 0.85 - r.top) / (vh * 0.55));
      steps.style.setProperty('--road', road.toFixed(3));
      stepItems.forEach((li, i) => li.classList.toggle('done', road >= i / (stepItems.length - 1) - 0.001));
    }
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  function reset() {
    setupPin();
    if (!wide.matches || reduce.matches) [heroPhoto, heroChip, heroText, featurePhoto, strip].forEach(e => e && (e.style.transform = ''));
    request();
  }
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', reset);
  wide.addEventListener('change', reset);
  reduce.addEventListener('change', reset);
  reset();
})();
