/* Price converter: tap a Syrian-pound price to see today's equivalent in another currency.
   data-syp (new SYP per 1 USD) is written by pricing-src/apply_rate.py, so it always matches the prices on the page. */
(function () {
  var SYP = parseFloat(document.currentScript.getAttribute('data-syp'));
  if (!(SYP > 0) || !window.HTMLDialogElement) return;
  var CUR = [['USD', 'دولار أمريكي', '🇺🇸'], ['KWD', 'دينار كويتي', '🇰🇼'], ['SAR', 'ريال سعودي', '🇸🇦'], ['EGP', 'جنيه مصري', '🇪🇬'],
    ['AED', 'درهم إماراتي', '🇦🇪'], ['QAR', 'ريال قطري', '🇶🇦'], ['BHD', 'دينار بحريني', '🇧🇭'], ['OMR', 'ريال عماني', '🇴🇲'],
    ['JOD', 'دينار أردني', '🇯🇴'], ['IQD', 'دينار عراقي', '🇮🇶'], ['LBP', 'ليرة لبنانية', '🇱🇧'], ['TRY', 'ليرة تركية', '🇹🇷'],
    ['EUR', 'يورو', '🇪🇺'], ['GBP', 'جنيه إسترليني', '🇬🇧']];
  var rates = { USD: 1 }, asked = false, state = 'idle', amounts = [], label = '', pick = 'USD';
  try { pick = localStorage.getItem('aw_cur') || 'USD'; } catch (e) {}
  if (!CUR.some(function (c) { return c[0] === pick; })) pick = 'USD';

  var css = document.createElement('style');
  css.textContent = '.fxp{cursor:pointer;text-decoration:underline dotted;text-decoration-thickness:1.5px;text-underline-offset:5px}' +
    '.fxp:focus-visible,#fx button:focus-visible{outline:3px solid #B8924A;outline-offset:3px;border-radius:6px}' +
    '.pl li{flex-wrap:wrap}.pl li b{white-space:normal!important}' + // long prices used to run over the next column on desktop
    '.fxp::after{content:"💱";display:inline-block;margin-inline-start:5px;font-size:1.05em;text-decoration:none}' +
    '.fxh{display:flex;align-items:center;gap:14px;width:100%;margin:6px 0 18px;padding:16px 18px;border:3px solid #B8924A;border-radius:18px;background:linear-gradient(135deg,#980B1B,#6E0715);color:#fff;font-family:Almarai,Tahoma,sans-serif;line-height:1.55;text-align:right;cursor:pointer;box-shadow:0 10px 24px rgba(110,7,21,.28)}' +
    '.fxh:focus-visible{outline:3px solid #141414;outline-offset:3px}.fxh i{font-style:normal;font-size:40px;line-height:1}.fxh span{flex:1;min-width:0}' +
    '.fxh b{display:block;font-size:21px;font-weight:800}.fxh small{display:block;font-size:16px;color:#f7e7cf;margin-top:2px}' +
    '.fxh em{font-style:normal;font-weight:800;font-size:16px;white-space:nowrap;background:#F4D58D;color:#4a0610;border-radius:12px;padding:10px 14px}' +
    '@media(max-width:620px){.fxh{flex-wrap:wrap}.fxh em{flex-basis:100%;text-align:center}}' +
    '#fx{border:0;padding:0;width:min(440px,calc(100vw - 24px));max-height:88dvh;border-radius:22px;background:#fff;color:#141414;font-family:Almarai,Tahoma,sans-serif;line-height:1.6;direction:rtl;box-shadow:0 24px 60px rgba(0,0,0,.4)}' +
    '#fx::backdrop{background:rgba(20,5,8,.6)}' +
    '#fx .h{background:#980B1B;color:#fff;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px}' +
    '#fx .h b{font-size:18px}#fx .x{width:44px;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;font-size:24px;line-height:1;cursor:pointer}' +
    '#fx .b{padding:16px 18px 18px}#fx .s{font-size:15px;color:#5f5446;text-align:center}' +
    '#fx .v{font-size:30px;font-weight:800;color:#980B1B;text-align:center;line-height:1.35;margin:4px 0 14px;min-height:40px}' +
    '#fx .v.w{font-size:16px}' +
    '#fx .c{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '#fx .c button{min-height:46px;border:1.5px solid #e8dccb;border-radius:12px;background:#F7F2EA;color:#141414;font:700 15px Almarai,Tahoma,sans-serif;cursor:pointer;text-align:right;padding:6px 12px}' +
    '#fx .c button[aria-pressed=true]{background:#980B1B;border-color:#980B1B;color:#fff}' +
    '#fx .n{margin:14px 0 0;font-size:13px;color:#5f5446}#fx .n a{color:inherit}';
  document.head.appendChild(css);

  var d = document.createElement('dialog');
  d.id = 'fx'; d.setAttribute('aria-labelledby', 'fxT');
  d.innerHTML = '<div class="h"><b id="fxT">السعر بعملتك</b><button type="button" class="x" aria-label="إغلاق">×</button></div>' +
    '<div class="b"><div class="s"></div><div class="v" aria-live="polite"></div><div class="c"></div>' +
    '<p class="n">المبلغ تقريبي للعلم بسعر الصرف اليومي، والسعر المعتمد بالعيادة هو بالليرة السورية. ' +
    '<a href="https://www.exchangerate-api.com" target="_blank" rel="noopener" dir="ltr">Rates By Exchange Rate API</a></p></div>';
  document.body.appendChild(d);
  var box = d.querySelector('.c'), val = d.querySelector('.v');
  CUR.forEach(function (c) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = c[2] + ' ' + c[1]; b.dataset.c = c[0];
    b.onclick = function () { pick = c[0]; try { localStorage.setItem('aw_cur', pick); } catch (e) {} if (state === 'fail') load(); draw(); };
    box.appendChild(b);
  });
  d.querySelector('.x').onclick = function () { d.close(); };
  d.addEventListener('click', function (e) { if (e.target === d) d.close(); });

  function fmt(n) {
    // The page rounds to whole pounds, so 2 USD can come back as 2.003: snap to the whole number.
    if (n >= 1 && Math.abs(n - Math.round(n)) < 0.02) n = Math.round(n);
    return n.toLocaleString('en-US', { maximumFractionDigits: n < 100 ? 2 : 0 });
  }
  function draw() {
    [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === pick)); });
    var c = CUR.filter(function (x) { return x[0] === pick; })[0], r = rates[pick];
    val.className = r ? 'v' : 'v w';
    if (!r) { val.textContent = state === 'loading' ? 'لحظة، عم نجيب سعر اليوم…' : 'سعر هالعملة مو متوفر الآن، جرّب بعد شوي'; return; }
    var t = amounts.map(function (a) { return fmt(a / SYP * r); });
    val.textContent = '≈ ' + (t.length > 1 ? 'من ' + t[0] + ' لـ ' + t[1] : t[0]) + ' ' + c[1];
  }
  function load() {
    state = 'loading'; asked = true;
    fetch('/api/fx').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      for (var k in j.rates) rates[k] = j.rates[k];
      state = 'ok'; draw();
    }).catch(function () { state = 'fail'; draw(); });
  }
  function open(el) {
    amounts = el.dataset.fx.split('|').map(Number); label = el.textContent.trim();
    d.querySelector('.s').textContent = label;
    if (!asked) load();
    draw(); d.showModal();
  }

  // Wrap every visible price on the page (struck-through prices and text inside links or forms are left alone).
  var RE = /(?:من )?([\d,]+) لـ ([\d,]+) ل\.س جديدة(?: \(من [\d,]+ لـ [\d,]+ قديمة\))?|([\d,]+) ل\.س جديدة(?: \([\d,]+ قديمة\))?/g;
  var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes = [], n;
  while ((n = walk.nextNode())) if (n.data.indexOf('ل.س جديدة') > -1 && !n.parentElement.closest('script,style,s,a,button,summary,select,textarea,label,dialog')) nodes.push(n);
  nodes.forEach(function (t) {
    var f = document.createDocumentFragment(), i = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(t.data))) {
      f.appendChild(document.createTextNode(t.data.slice(i, m.index)));
      var s = document.createElement('span');
      s.className = 'fxp'; s.tabIndex = 0; s.setAttribute('role', 'button'); s.title = 'اضغط لتشوف السعر بعملتك';
      s.dataset.fx = (m[3] ? [m[3]] : [m[1], m[2]]).join('|').replace(/,/g, '');
      s.textContent = m[0]; f.appendChild(s); i = m.index + m[0].length;
    }
    f.appendChild(document.createTextNode(t.data.slice(i)));
    t.replaceWith(f);
  });
  document.addEventListener('click', function (e) { var p = e.target.closest && e.target.closest('.fxp'); if (p) open(p); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('fxp')) { e.preventDefault(); open(e.target); }
  });
  // A large banner above every group of prices; tapping it opens the converter on the first price below it.
  function banner(sec, put) {
    var first = sec.querySelector('.fxp');
    if (!first) return;
    var h = document.createElement('button'); h.type = 'button'; h.className = 'fxh';
    h.innerHTML = '<i aria-hidden="true">💱</i><span><b>بدك تعرف السعر بالدولار أو بعملتك؟</b><small>اضغط على أي سعر، واختار العملة، وبيطلعلك المبلغ بسعر صرف اليوم</small></span><em>جرّبها الآن</em>';
    h.onclick = function () { open(first); };
    put(h);
  }
  [].forEach.call(document.querySelectorAll('.pl'), function (p) { banner(p, function (h) { p.before(h); }); });
  ['smile', 'offers'].forEach(function (id) {
    var sec = document.getElementById(id), hd = sec && sec.querySelector('.hd');
    if (hd && !sec.querySelector('.pl')) banner(sec, function (h) { hd.after(h); });
  });
})();
