// Demo 2 refresh: progress line on "How hire works" and gentle photo drift on the spec plates.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = document.querySelector('.steps');
  const items = steps ? [...steps.querySelectorAll('li')] : [];
  const plates = [...document.querySelectorAll('.plate-photo img')];
  const clamp = v => Math.min(1, Math.max(0, v));
  let queued = false;
  function frame() {
    queued = false;
    const vh = innerHeight;
    if (steps) {
      const r = steps.getBoundingClientRect();
      const road = reduce.matches ? 1 : clamp((vh * 0.85 - r.top) / (vh * 0.55));
      steps.style.setProperty('--road', road.toFixed(3));
      items.forEach((li, i) => li.classList.toggle('done', road >= i / (items.length - 1) - 0.001));
    }
    if (!reduce.matches && innerWidth > 900) for (const img of plates) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      img.style.transform = `translate3d(0, ${(-clamp((vh - r.top) / (vh + r.height)) * 15).toFixed(2)}%, 0)`;
    }
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  request();
})();
