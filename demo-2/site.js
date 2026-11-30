const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const menu = one('.menu-btn');
const nav = one('#site-nav');
const hireMenu = one('.hire-menu');
function closeMenus() {
  nav.classList.remove('is-open');
  menu.setAttribute('aria-expanded', 'false');
  hireMenu.open = false;
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(nav.classList.toggle('is-open')));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && (hireMenu.open || nav.classList.contains('is-open'))) {
    const trigger = nav.classList.contains('is-open') ? menu : one('summary', hireMenu);
    closeMenus();
    trigger.focus();
  }
});
for (const link of all('a', nav)) link.addEventListener('click', closeMenus);

const quote = one('#quote');
const quoteKey = 'emy-industrial-v2-quote';
let selected = [];
try { selected = JSON.parse(localStorage.getItem(quoteKey) || '[]'); } catch {}
if (!Array.isArray(selected)) selected = [];
function updateQuote() {
  try { localStorage.setItem(quoteKey, JSON.stringify(selected)); } catch {}
  const list = one('.quote-list', quote);
  list.replaceChildren();
  for (const title of selected) {
    const row = document.createElement('li');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + title);
    remove.addEventListener('click', () => {
      selected = selected.filter(item => item !== title);
      updateQuote();
      (one('button', list) || one('input', quote)).focus();
    });
    row.append(document.createTextNode(title), remove);
    list.append(row);
  }
  for (const button of all('.mast [data-quote]')) {
    button.setAttribute('aria-label', 'Get a Quote' + (selected.length ? ' (' + selected.length + ' selected items)' : ''));
  }
}
updateQuote();
for (const button of all('[data-quote]')) button.addEventListener('click', () => {
  const value = button.dataset.quote;
  if (value && !selected.includes(value)) selected.push(value);
  updateQuote();
  one('[data-draft]', quote).hidden = true;
  if (!quote.open) quote.showModal();
});
one('[data-close]', quote).addEventListener('click', () => quote.close());
one('#quote-form').addEventListener('submit', event => {
  event.preventDefault();
  const lines = [...new FormData(event.target)].filter(([, value]) => value.trim()).map(([name, value]) => name + ': ' + value);
  if (selected.length) lines.unshift('Selected equipment: ' + selected.join(', '));
  const body = lines.join('\n');
  const panel = one('[data-draft]', quote);
  const email = one('[data-email]', panel);
  one('textarea', panel).value = body;
  email.href = 'mailto:sales@emyhire.co.uk?subject=Hire%20enquiry&body=' + encodeURIComponent(body);
  panel.hidden = false;
  email.focus();
});

const hero = one('.hero');
if (hero) {
  const stage = one('.hero-images', hero);
  const playback = one('.hero-playback', hero);
  const photos = [one('img', stage)];
  const sources = [
    ['/demo-2/assets/campaign-access.webp', '/demo-2/assets/campaign-access-820.webp', 1586],
    ['/demo-2/assets/campaign-dumper.webp', '/demo-2/assets/campaign-dumper-820.webp', 1586],
    ['/demo-2/assets/site.webp']
  ];
  let active = 0;
  let timer;
  let paused = reduce.matches;
  let visible = true;
  function canRotate() {
    return !paused && visible && !document.hidden;
  }
  function schedulePhoto() {
    clearTimeout(timer);
    if (canRotate()) timer = setTimeout(nextPhoto, 6000);
  }
  function updatePlayback() {
    playback.textContent = paused ? 'Play' : 'Pause';
    playback.setAttribute('aria-label', paused ? 'Play automatic photo rotation' : 'Pause automatic photo rotation');
    schedulePhoto();
  }
  async function nextPhoto() {
    if (!canRotate()) return;
    const next = (active + 1) % (sources.length + 1);
    if (!photos[next]) {
      const [src, small, width] = sources[next - 1];
      const image = new Image();
      image.alt = '';
      image.className = 'hero-photo';
      image.decoding = 'async';
      if (small) {
        image.sizes = '100vw';
        image.srcset = small + ' 820w, ' + src + ' ' + width + 'w';
      }
      image.src = src;
      photos[next] = image;
      stage.append(image);
    }
    try { await photos[next].decode(); }
    catch {
      // Skip a failed image on the next turn through the gallery.
      if (next === 0) { playback.hidden = true; return; }
      photos[next].remove();
      photos.splice(next, 1);
      sources.splice(next - 1, 1);
      if (sources.length) schedulePhoto();
      else playback.hidden = true;
      return;
    }
    if (!canRotate()) return;
    const previous = photos[active];
    previous.classList.replace('is-current', 'is-outgoing');
    photos[next].classList.add('is-current');
    setTimeout(() => previous.classList.remove('is-outgoing'), 850);
    active = next;
    schedulePhoto();
  }
  playback.hidden = false;
  playback.addEventListener('click', () => { paused = !paused; updatePlayback(); });
  document.addEventListener('visibilitychange', schedulePhoto);
  reduce.addEventListener('change', event => { paused = event.matches; updatePlayback(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedulePhoto(); }, { threshold:.15 }).observe(hero);
  }
  updatePlayback();

  let frame = 0;
  function updateHeroScroll() {
    frame = 0;
    const progress = Math.min(1, Math.max(0, scrollY / 150));
    const eased = progress * progress * (3 - 2 * progress);
    document.body.style.setProperty('--mast-fill', reduce.matches ? Number(scrollY > 24) : eased.toFixed(3));
    if (!reduce.matches && scrollY < hero.offsetHeight) {
      hero.style.setProperty('--parallax', Math.min(scrollY * .06, 18) + 'px');
    }
  }
  function scheduleHeroScroll() {
    if (!frame) frame = requestAnimationFrame(updateHeroScroll);
  }
  addEventListener('scroll', scheduleHeroScroll, {passive:true});
  reduce.addEventListener('change',updateHeroScroll);
  updateHeroScroll();

}

if ('IntersectionObserver' in window && !reduce.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('in-view',isIntersecting);
  }, { rootMargin:'0px 0px 4% 0px',threshold:.06 });
  for (const element of all('main [data-reveal]')) {
    if (element.closest('[data-carousel]')) continue;
    element.classList.add('reveal-ready');
    element.classList.toggle('in-view',element.getBoundingClientRect().top < innerHeight);
    reveal.observe(element);
  }
}

const story = one('.expansion');
if (story) {
  const stage = one('.expansion-stage', story);
  const clamp = value => Math.min(1, Math.max(0, value));
  let pendingFrame = 0;
  function updateExpansion() {
    pendingFrame = 0;
    const distance = Math.max(1, story.offsetHeight - stage.offsetHeight);
    const progress = clamp(-story.getBoundingClientRect().top / distance);
    story.style.setProperty('--expand', clamp(progress / .65));
    story.style.setProperty('--intro', 1 - clamp((progress - .07) / .29));
    story.style.setProperty('--words', clamp((progress - .66) / .26));
  }
  function queueExpansion() {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(updateExpansion);
  }
  addEventListener('scroll', queueExpansion, { passive:true });
  addEventListener('resize', queueExpansion);
  updateExpansion();
}

const wheelOnly = matchMedia('(any-pointer: fine)');
let inertiaFrame = 0;
let wheelTarget = 0;
let wheelFrameTime = 0;
function cancelInertia() {
  cancelAnimationFrame(inertiaFrame);
  inertiaFrame = 0;
}
function easeWheel(now) {
  const remaining = wheelTarget - scrollY;
  if (reduce.matches || remaining === 0) {
    cancelInertia();
    return;
  }

  const elapsed = Math.min(50, Math.max(1, now - wheelFrameTime));
  wheelFrameTime = now;
  const fraction = 1 - Math.exp(-elapsed / 148);
  const distance = Math.abs(remaining);
  const step = distance <= 2 ? distance : Math.max(1, Math.round(distance * fraction));
  const previous = scrollY;
  scrollBy({top: Math.sign(remaining) * step, behavior: 'instant'});
  if (scrollY !== previous && scrollY !== wheelTarget) {
    inertiaFrame = requestAnimationFrame(easeWheel);
  } else {
    cancelInertia();
  }
}
addEventListener('wheel', event => {
  if (!event.cancelable || !wheelOnly.matches || reduce.matches || event.ctrlKey || event.shiftKey ||
      Math.abs(event.deltaX) >= Math.abs(event.deltaY) || event.deltaMode === 2 || quote.open || one('.photo-dialog[open]') ||
      event.target.closest('textarea, select, .mega')) {
    cancelInertia();
    return;
  }
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : 1);
  const limit = document.documentElement.scrollHeight - innerHeight;
  if ((delta < 0 && scrollY <= 0) || (delta > 0 && scrollY >= limit)) {
    cancelInertia();
    return;
  }
  event.preventDefault();
  const pending = wheelTarget - scrollY;
  const continues = inertiaFrame && Math.sign(pending) === Math.sign(delta);
  const base = continues ? scrollY + Math.sign(pending) * Math.min(Math.abs(pending), 180) : scrollY;
  wheelTarget = Math.round(Math.max(0, Math.min(limit, base + delta)));
  const immediate = wheelTarget - scrollY;
  scrollBy({top: Math.sign(immediate) * Math.max(1, Math.round(Math.abs(immediate)*.34)), behavior:'instant'});
  cancelInertia();
  wheelFrameTime = performance.now();
  inertiaFrame = requestAnimationFrame(easeWheel);
}, { passive: false });
for (const name of ['pointerdown','keydown','hashchange','touchstart']) addEventListener(name,cancelInertia,{ passive: true });

const filters = one('[data-filters]');
if (filters) {
  const search = one('[name=q]', filters);
  const category = one('[name=category]', filters);
  const cards = all('[data-catalogue-card]');
  function updateFilters() {
    const tokens = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      card.hidden = Boolean(category.value && card.dataset.category !== category.value) ||
        !tokens.every(token => card.dataset.catalogueCard.includes(token));
      if (!card.hidden) shown++;
    }
    one('[data-count]').textContent = shown + (shown === 1 ? ' item' : ' items');
    one('[data-empty]').hidden = shown > 0;
  }
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') || '';
  category.value = params.get('category') || '';
  updateFilters();
  filters.addEventListener('input', updateFilters);
  filters.addEventListener('submit', event => {
    event.preventDefault();
    const values = new URLSearchParams(new FormData(filters));
    history.replaceState(null, '', '?' + values.toString());
    updateFilters();
  });
}
const productImage = one('.product-image');
if (productImage) for (const button of all('.thumbs button')) button.addEventListener('click', () => {
  for (const thumb of all('.thumbs button')) thumb.setAttribute('aria-pressed', String(thumb === button));
  productImage.removeAttribute('srcset');
  productImage.src = button.dataset.src;
});


for (const carousel of all('[data-carousel]')) {
  const supportRail = one('[data-rail]', carousel);
  const controls = all('[data-rail-step]', carousel);
  function updateRailControls() {
    const limit = supportRail.scrollWidth - supportRail.clientWidth;
    for (const button of controls) {
      button.hidden = limit <= 2;
      const previous = Number(button.dataset.railStep) < 0;
      const atEnd = previous ? supportRail.scrollLeft <= 2 : supportRail.scrollLeft >= limit - 2;
      button.setAttribute('aria-disabled',String(atEnd));
    }
  }
  for (const button of controls) button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    const item = supportRail.firstElementChild;
    const gap = parseFloat(getComputedStyle(supportRail).gap) || 0;
    const distance = item.offsetWidth + gap;
    supportRail.scrollBy({left: distance * Number(button.dataset.railStep), behavior: reduce.matches ? 'instant' : 'smooth'});
  });
  supportRail.addEventListener('scroll',updateRailControls,{passive:true});
  new ResizeObserver(updateRailControls).observe(supportRail);
  updateRailControls();
}


for (const row of all('#support-rail')) {
  const gallery = row.closest('[data-logo-gallery]');
  const controls = gallery ? all('[data-rail-step]',gallery) : [];
  const originals = [...row.children];
  let cycle = 0;
  let position = 0;
  let impulse = 0;
  let previousTime = 0;
  let previousY = scrollY;
  let visible = false;
  let frame = 0;
  let manual = 0;
  let cloneStart;
  let nativeUntil = 0;
  function setUpLogos() {
    for (const item of all('[data-duplicate-logo]',row)) item.remove();
    row.classList.toggle('logo-loop',!reduce.matches);
    if (!reduce.matches) {
      for (let copy=0;copy<2;copy++) for (const original of originals) {
        const duplicate = original.cloneNode(true);
        duplicate.dataset.duplicateLogo = '';
        duplicate.setAttribute('aria-hidden','true');
        for (const control of all('button,a', duplicate)) control.tabIndex = -1;
        row.append(duplicate);
      }
    }
    cloneStart = row.children[originals.length];
    row.scrollLeft = 0;
    position = impulse = manual = 0;
    for (const button of controls) {
      button.hidden = false;
      if (!reduce.matches) button.removeAttribute('aria-disabled');
    }
    updateLogoControls();
  }
  function updateLogoControls() {
    if (!reduce.matches) return;
    const limit=row.scrollWidth-row.clientWidth;
    for (const button of controls) {
      const atEdge=Number(button.dataset.railStep)<0 ? row.scrollLeft<=2 : row.scrollLeft>=limit-2;
      button.setAttribute('aria-disabled',String(atEdge));
    }
  }
  function tick(time) {
    frame=0;
    const dt=Math.min(.05,(time-previousTime)/1000 || .016);
    previousTime=time;
    const y=scrollY;
    impulse=Math.max(-380,Math.min(380,impulse+(y-previousY)*5.4));
    previousY=y;
    impulse*=Math.exp(-dt*5.4);
    cycle=cloneStart ? cloneStart.offsetLeft-row.firstElementChild.offsetLeft : 0;
    if (cycle>0 && time >= nativeUntil) {
      const buttonShift=manual*(1-Math.exp(-dt*8));
      manual-=buttonShift;
      position=((position+(((row.matches(':hover,:focus-visible,:has(:focus-visible)') || (row.id==='support-rail' && one('.photo-dialog')?.open)) ? 0 : (row.id==='manufacturer-rail' ? 23 : 17))*dt + (row.id==='support-rail' ? 0 : impulse*dt))+buttonShift)%cycle+cycle)%cycle;
      row.scrollLeft=position;
    } else {
      position=row.scrollLeft;
    }
    if (visible && !reduce.matches) frame=requestAnimationFrame(tick);
  }
  function startLogos() {
    if (visible && !frame && !reduce.matches) {
      previousTime=performance.now();
      previousY=scrollY;
      frame=requestAnimationFrame(tick);
    }
  }
  for(const button of controls) button.addEventListener('click',()=>{
    const step=(originals[1].offsetLeft-originals[0].offsetLeft)*Number(button.dataset.railStep);
    if(reduce.matches) row.scrollBy({left:step,behavior:'instant'});
    else manual+=step;
  });
  row.addEventListener('scroll',updateLogoControls,{passive:true});
  for (const event of ['touchstart','touchmove','keydown']) {
    row.addEventListener(event,()=>{nativeUntil=performance.now()+900;},{passive:true});
  }
  row.addEventListener('wheel',event=>{if(Math.abs(event.deltaX)>Math.abs(event.deltaY)) nativeUntil=performance.now()+900;},{passive:true});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;startLogos();}).observe(row);
  reduce.addEventListener('change',()=>{setUpLogos();startLogos();});
  setUpLogos();
}


const photoDialog = one('.photo-dialog');
if (photoDialog) {
  const preview = one('img', photoDialog);
  const close = one('.photo-close', photoDialog);
  let trigger;
  let animation;
  function animatePhoto(source, reverse) {
    if (reduce.matches || !source) return null;
    const small = source.getBoundingClientRect();
    const large = preview.getBoundingClientRect();
    const scale = Math.min(small.width / large.width, small.height / large.height);
    const x = small.left + small.width / 2 - large.left - large.width / 2;
    const y = small.top + small.height / 2 - large.top - large.height / 2;
    const from = { transform: `translate(${x}px,${y}px) scale(${scale})`, opacity: .7 };
    const to = { transform:'none', opacity:1 };
    return preview.animate(reverse ? [to,from] : [from,to], {duration:reverse ? 270 : 420,easing:'cubic-bezier(.22,.72,.28,1)'});
  }
  one('#support-rail').addEventListener('click', event => {
    const button = event.target.closest('.photo-trigger');
    if (!button || photoDialog.open) return;
    trigger = button;
    const source = one('img',button);
    preview.src = source.currentSrc || source.src;
    preview.alt = source.alt;
    photoDialog.showModal();
    animation = animatePhoto(source,false);
  });
  function closePhoto() {
    if (!photoDialog.open) return;
    animation?.cancel();
    animation = animatePhoto(trigger?.querySelector('img'),true);
    if (animation) animation.onfinish = () => photoDialog.close();
    else photoDialog.close();
  }
  close.addEventListener('click',closePhoto);
  photoDialog.addEventListener('cancel',event => {event.preventDefault();closePhoto();});
  photoDialog.addEventListener('click',event => {if(event.target===photoDialog) closePhoto();});
  photoDialog.addEventListener('close',() => trigger?.focus({preventScroll:true}));
}

const newsItems = all('.news-item');
for (const item of newsItems) {
  item.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !item.parentElement.matches(':has(:focus-visible)')) {
      item.open = true;
    }
  });
}

const activePalette = document.documentElement.dataset.palette;
if (activePalette === 'sepia') {
  for (const photo of all('img[src^="/demo-2/assets/editorial-"]')) {
    if (photo.hasAttribute('srcset')) photo.srcset = photo.getAttribute('srcset').replaceAll('/demo-2/assets/editorial-', '/demo-2/assets/sepia-');
    photo.src = photo.getAttribute('src').replace('/demo-2/assets/editorial-', '/demo-2/assets/sepia-');
  }
}

if (activePalette) {
  for (const link of all('a[href^="/demo-2/"]')) {
    const url = new URL(link.href);
    if (url.origin === location.origin) {
      url.searchParams.set('palette', activePalette);
      link.href = url.pathname + url.search + url.hash;
    }
  }
}
