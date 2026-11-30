(function () {
  var m = location.pathname.match(/^\/demo-(1|2)(\/.*)?$/);
  if (!m) return;
  var cur = m[1], rest = m[2] || '/';
  var other = cur === '1' ? '2' : '1';
  var css = '#demo-switch{position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;align-items:center;gap:4px;padding:5px;background:#111111e6;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid #ffffff2a;border-radius:999px;box-shadow:0 8px 24px #0006;font:600 13px/1 "Instrument Sans",Arial,sans-serif;color:#fff}' +
    '#demo-switch a{color:#fff;text-decoration:none;padding:8px 13px;border-radius:999px;white-space:nowrap}' +
    '#demo-switch a:hover{background:#ffffff1f}' +
    '#demo-switch a[aria-current=page]{background:#00b4ff;color:#111}' +
    '#demo-switch .ds-home{color:#bbb}' +
    '#demo-switch button{background:none;border:0;color:#bbb;font:inherit;font-size:16px;line-height:1;min-width:36px;min-height:32px;padding:6px 10px;cursor:pointer;border-radius:999px}#demo-switch button:hover{color:#fff}' +
    '#demo-switch.min a{display:none}#demo-switch .ds-cur{display:none;padding:8px 4px 8px 12px;color:#fff}#demo-switch.min .ds-cur{display:inline}' +
    '@media(max-width:480px){#demo-switch{bottom:10px;right:10px;font-size:12px}#demo-switch a{padding:7px 10px}}';
  var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
  var bar = document.createElement('nav');
  bar.id = 'demo-switch';
  bar.setAttribute('aria-label', 'Design demo switcher');
  function link(n) {
    return '<a href="/demo-' + n + rest + location.search + location.hash + '"' + (n === cur ? ' aria-current="page"' : '') + '>Demo ' + n + '</a>';
  }
  bar.innerHTML = '<span class="ds-cur">Demo ' + cur + '</span><a class="ds-home" href="/">← All demos</a>' + link('1') + link('2') +
    '<button type="button" aria-label="Minimise switcher" title="Minimise">–</button>';
  var toggle = bar.querySelector('button');
  function setMin(min) {
    bar.classList.toggle('min', min);
    toggle.textContent = min ? '+' : '–';
    toggle.setAttribute('aria-label', min ? 'Show demo switcher' : 'Minimise switcher');
    toggle.setAttribute('aria-expanded', String(!min));
  }
  toggle.addEventListener('click', function () { setMin(!bar.classList.contains('min')); });
  // On phones start small so it never covers page buttons.
  setMin(matchMedia('(max-width: 700px)').matches);
  document.body.appendChild(bar);
})();
