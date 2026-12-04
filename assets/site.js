/* mighty star — landing page interactions */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var isDesktop = function () { return window.matchMedia('(min-width: 1024px)').matches; };
  var zoom = function () { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1; };

  /* ---------------- clock ---------------- */
  function tick() {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    var ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    var t = h + ':' + (m < 10 ? '0' : '') + m;
    var c = $('#clock'); if (c) c.textContent = t + ' ' + ap;
    var s = $('#scene-clock'); if (s) s.textContent = t + ' ' + ap.toLowerCase();
  }
  tick();
  setInterval(tick, 15000);

  /* ---------------- hero background video ---------------- */
  var bgv = $('.hero-bg-video');
  if (bgv) {
    bgv.muted = true;
    if (reduce) { bgv.removeAttribute('autoplay'); bgv.pause(); }
    else {
      var p = bgv.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  /* ---------------- mobile menu ---------------- */
  var toggle = $('.menu-toggle'), nav = $('#mobile-nav');
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  }

  /* ---------------- draggable desktop bits ---------------- */
  $$('.draggable').forEach(function (el) {
    var target = el.closest('.abs') || el;
    var sx, sy, ox, oy, id = null;
    target.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) {
      if (!isDesktop() || e.button !== 0) return;
      id = e.pointerId;
      el.setPointerCapture(id);
      sx = e.clientX; sy = e.clientY;
      ox = parseFloat(target.style.left) || target.offsetLeft;
      oy = parseFloat(target.style.top) || target.offsetTop;
      target.classList.add('dragging');
      target.style.animation = 'none';
      e.preventDefault();
    });
    el.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId) return;
      var z = zoom();
      target.style.left = (ox + (e.clientX - sx) / z) + 'px';
      target.style.top = (oy + (e.clientY - sy) / z) + 'px';
    });
    var end = function (e) {
      if (id !== e.pointerId) return;
      id = null;
      target.classList.remove('dragging');
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });

  /* ---------------- hero demo ---------------- */
  var big = $('#big-video'), play = $('#play-demo'), bubble = $('#say-bubble'), sayText = $('#say-text');
  var lines = [
    "hi! i'm your companion.",
    'i live right here on your desktop.',
    'right-click me to chat, talk or change my settings.',
    'type to me, or just say it out loud.',
    "whenever you need company, i'm here."
  ];
  var demoTimer = null;
  function typeLine(el, text, done) {
    var i = 0;
    el.textContent = '';
    (function step() {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) demoTimer = setTimeout(step, reduce ? 0 : 34);
      else if (done) demoTimer = setTimeout(done, 1700);
    })();
  }
  function runDemo(idx) {
    bubble.classList.add('on');
    typeLine(sayText, lines[idx % lines.length], function () {
      bubble.classList.remove('on');
      demoTimer = setTimeout(function () { runDemo(idx + 1); }, 380);
    });
  }
  if (play && big) {
    play.addEventListener('click', function () {
      big.classList.add('played');
      clearTimeout(demoTimer);
      runDemo(0);
    });
  }

  /* ---------------- feature rows ---------------- */
  var tones = {
    blue: { fill: 'url(#bub-blue)', stroke: '#221898' },
    orange: { fill: 'url(#bub-orange)', stroke: '#9a5518' },
    teal: { fill: 'url(#bub-teal)', stroke: '#158479' }
  };
  function drawBubble(pill) {
    var svg = $('.bub', pill);
    var tone = tones[pill.getAttribute('data-tone')] || tones.blue;
    var W = Math.max(pill.offsetWidth, 60), H = pill.offsetHeight;
    var h = H - 8, r = h / 2;
    var cx = W - r, a = 50 * Math.PI / 180;
    var px = cx + (r - .5) * Math.cos(a), py = r + (r - .5) * Math.sin(a);
    var d = 'M' + r + ' .5H' + (W - r) +
      'A' + (r - .5) + ' ' + (r - .5) + ' 0 0 1 ' + px.toFixed(2) + ' ' + py.toFixed(2) +
      'Q' + (W - 3) + ' ' + (h + 3) + ' ' + (W + 3) + ' ' + (h + 7) +
      'Q' + (W - 12) + ' ' + (h + 7) + ' ' + (W - r - 3) + ' ' + (h - .5) +
      'H' + r + 'A' + (r - .5) + ' ' + (r - .5) + ' 0 0 1 ' + r + ' .5Z';
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = '<path d="' + d + '" fill="' + tone.fill + '" stroke="' + tone.stroke + '" stroke-width="1"/>';
  }

  var waveHeights = [12, 10, 9, 8, 20, 13, 25, 22, 10, 12, 18, 22];
  $$('.feat-row').forEach(function (row) {
    var bars = $('.wbars', row);
    waveHeights.forEach(function (h, i) {
      var b = document.createElement('i');
      b.style.height = h + 'px';
      b.style.opacity = (i === 0 || i === waveHeights.length - 1) ? .35 : (i === 1 || i === waveHeights.length - 2) ? .7 : 1;
      bars.appendChild(b);
    });
    var pill = $('.feat-pill', row), span = $('span', pill);
    span.textContent = row.getAttribute('data-say');
    drawBubble(pill);
  });

  var activeRow = null, waveTimer = null, typeTimer = null;
  function animateWave(row) {
    clearInterval(waveTimer);
    var bars = $$('.wbars i', row);
    var n = 0;
    waveTimer = setInterval(function () {
      n++;
      bars.forEach(function (b, i) {
        var base = waveHeights[i];
        b.style.height = Math.max(6, Math.min(28, base * (.45 + Math.abs(Math.sin(n * .9 + i * 1.7)) * .9))) + 'px';
      });
      if (n > 16) {
        clearInterval(waveTimer);
        bars.forEach(function (b, i) { b.style.height = waveHeights[i] + 'px'; });
        row.classList.remove('talking');
      }
    }, 110);
  }
  function activate(row) {
    if (row === activeRow) return;
    activeRow = row;
    $$('.feat-row').forEach(function (r) {
      r.classList.toggle('dimmed', r !== row && isDesktop());
      if (r !== row) {
        var p = $('.feat-pill', r), sp = $('span', p), full = r.getAttribute('data-say');
        if (sp.textContent !== full) { sp.textContent = full; drawBubble(p); }
        p.classList.remove('typing');
      }
    });
    var pill = $('.feat-pill', row), span = $('span', pill), text = row.getAttribute('data-say');
    clearTimeout(typeTimer);
    if (reduce) { span.textContent = text; drawBubble(pill); return; }
    row.classList.add('talking');
    animateWave(row);
    pill.classList.add('typing');
    var i = 0;
    span.textContent = '';
    drawBubble(pill);
    (function step() {
      span.textContent = text.slice(0, ++i);
      drawBubble(pill);
      if (i < text.length) typeTimer = setTimeout(step, 70);
      else typeTimer = setTimeout(function () { pill.classList.remove('typing'); }, 900);
    })();
  }
  function pickRow() {
    var rows = $$('.feat-row');
    var mid = window.innerHeight / 2, best = null, bestD = Infinity;
    rows.forEach(function (r) {
      var b = r.getBoundingClientRect();
      var c = b.top + b.height / 2, dd = Math.abs(c - mid);
      if (b.bottom > 0 && b.top < window.innerHeight && dd < bestD) { bestD = dd; best = r; }
    });
    if (best) activate(best);
    else { activeRow = null; rows.forEach(function (r) { r.classList.remove('dimmed'); }); }
  }

  /* ---------------- marquee ---------------- */
  var track = $('#fb-track');
  if (track) {
    for (var k = 0; k < 8; k++) {
      var s = document.createElement('span');
      s.textContent = 'say hi to the crew';
      track.appendChild(s);
    }
    var items = $$('span', track);
    var x = 0, last = 0, period = 0;
    var measure = function () { period = items[1].offsetLeft - items[0].offsetLeft; };
    measure();
    window.addEventListener('resize', measure);
    var mq = $('.fb-marquee');
    (function frame(t) {
      var dt = last ? Math.min(64, t - last) : 16;
      last = t;
      if (!reduce) x -= dt * .04;
      if (period && x <= -period) x += period;
      track.style.transform = 'translate3d(' + (x - period * 2) + 'px,0,0)';
      var mb = mq.getBoundingClientRect(), mc = mb.left + mb.width / 2;
      var best = null, bd = Infinity;
      items.forEach(function (el) {
        var b = el.getBoundingClientRect(), dd = Math.abs(b.left + b.width / 2 - mc);
        if (dd < bd) { bd = dd; best = el; }
      });
      items.forEach(function (el) { el.classList.toggle('on', el === best); });
      requestAnimationFrame(frame);
    })(0);
  }

  /* ---------------- pricing toggle ---------------- */
  var providers = {
    groq: { note: 'you pay groq directly for api usage', label: 'get a groq key', href: 'https://console.groq.com/keys' },
    openai: { note: 'you pay openai directly for api usage', label: 'get an openai key', href: 'https://platform.openai.com/api-keys' }
  };
  var segPill = $('.pr-seg-pill'), segs = $$('.pr-seg');
  function placePill(btn) {
    if (!segPill || !btn) return;
    segPill.style.left = btn.offsetLeft + 'px';
    segPill.style.width = btn.offsetWidth + 'px';
  }
  segs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      segs.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      placePill(btn);
      var p = providers[btn.getAttribute('data-provider')];
      $('#pr-note').textContent = p.note;
      var key = $('#pr-key');
      key.href = p.href;
      $('span', key).textContent = p.label;
    });
  });
  placePill($('.pr-seg.on'));
  window.addEventListener('resize', function () { placePill($('.pr-seg.on')); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    placePill($('.pr-seg.on'));
    $$('.feat-pill').forEach(drawBubble);
  });

  /* ---------------- sky clouds ---------------- */
  var sky = $('#sky');
  if (sky) {
    // cloud banks: [x, y, width, height]; each is drawn as a cluster of soft puffs
    var banks = [
      [40, 40, 380, 150], [470, 20, 420, 170], [960, 60, 380, 150], [1220, 10, 300, 160],
      [-60, 280, 360, 200], [300, 330, 340, 150], [700, 260, 300, 140], [1000, 300, 380, 190],
      [60, 560, 420, 200], [560, 520, 380, 170], [900, 600, 420, 210], [1240, 520, 260, 200],
      [140, 800, 520, 240], [720, 830, 560, 240], [1180, 780, 360, 230]
    ];
    var s0 = 3;
    var rand = function () { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
    banks.forEach(function (bk) {
      for (var p = 0; p < 7; p++) {
        var w = bk[2] * (.28 + rand() * .32), h = w * (.45 + rand() * .3);
        var x = bk[0] + rand() * (bk[2] - w), y = bk[1] + rand() * (bk[3] - h);
        var d = document.createElement('i');
        d.className = 'cloud ' + (['', 'c2', 'c3'][p % 3]);
        d.style.cssText = 'left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;width:' + w.toFixed(0) + 'px;height:' + h.toFixed(0) + 'px';
        sky.appendChild(d);
      }
    });
  }

  /* ---------------- faq ---------------- */
  $$('.faq-item').forEach(function (item) {
    var flip = function (e) {
      if (e && e.target.closest('a')) return;
      var open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      item.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    item.addEventListener('click', flip);
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
    });
  });

  /* ---------------- folder arches ---------------- */
  function useFolder(svg, x, y, w, delay) {
    var u = document.createElementNS(SVGNS, 'use');
    u.setAttribute('href', '#folder');
    u.setAttribute('x', x.toFixed(1));
    u.setAttribute('y', y.toFixed(1));
    u.setAttribute('width', w);
    u.setAttribute('height', (w * 56 / 72).toFixed(1));
    if (delay != null) u.style.setProperty('--fd', delay + 's');
    svg.appendChild(u);
    return u;
  }
  var arches = $('#arches-svg');
  if (arches) {
    arches.setAttribute('viewBox', '0 0 1440 511');
    // each arm: [x0, y0, cx, cy, x1, y1] quadratic curve, folders stacked along it
    var arms = [
      [70, 170, 120, 330, 160, 520],
      [420, 70, 230, 220, 200, 520],
      [1000, 70, 1190, 220, 1220, 520],
      [1350, 170, 1300, 330, 1260, 520]
    ];
    var W = 72, n = 26;
    arms.forEach(function (a, ai) {
      for (var i = 0; i < n; i++) {
        var t = i / (n - 1), mt = 1 - t;
        var x = mt * mt * a[0] + 2 * mt * t * a[2] + t * t * a[4];
        var y = mt * mt * a[1] + 2 * mt * t * a[3] + t * t * a[5];
        for (var j = 0; j < 2; j++) {
          useFolder(arches, x - W / 2 + (j ? (ai % 2 ? -20 : 20) : 0), y - 28 + j * 6, W, (i * .03 + ai * .05).toFixed(2));
        }
      }
    });
  }

  /* ---------------- footer wordmark (folders on a pixel grid) ---------------- */
  var glyphs = {
    m: ['.....', '.....', 'XXXX.', 'X.X.X', 'X.X.X', 'X.X.X', 'X.X.X', '.....', '.....'],
    i: ['X', '.', 'X', 'X', 'X', 'X', 'X', '.', '.'],
    g: ['.....', '.....', '.XXXX', 'X...X', 'X...X', 'X...X', '.XXXX', '....X', 'XXXX.'],
    h: ['X....', 'X....', 'XXXX.', 'X...X', 'X...X', 'X...X', 'X...X', '.....', '.....'],
    t: ['.X..', '.X..', 'XXXX', '.X..', '.X..', '.X..', '..XX', '....', '....'],
    y: ['.....', '.....', 'X...X', 'X...X', 'X...X', 'X...X', '.XXXX', '....X', 'XXXX.'],
    s: ['.....', '.....', '.XXXX', 'X....', '.XXX.', '....X', 'XXXX.', '.....', '.....'],
    a: ['.....', '.....', '.XXX.', '....X', '.XXXX', 'X...X', '.XXXX', '.....', '.....'],
    r: ['....', '....', 'X.XX', 'XX..', 'X...', 'X...', 'X...', '....', '....'],
    ' ': ['..', '..', '..', '..', '..', '..', '..', '..', '..']
  };
  var mark = $('#wordmark');
  if (mark) {
    var word = 'mighty star', col = 0, cells = [];
    for (var c = 0; c < word.length; c++) {
      var g = glyphs[word[c]];
      for (var r = 0; r < g.length; r++) {
        for (var q = 0; q < g[r].length; q++) if (g[r][q] === 'X') cells.push([col + q, r]);
      }
      col += g[0].length + 1;
    }
    col -= 1;
    var cw = 1100 / col, rh = 21, fw = cw * 1.8;
    mark.setAttribute('viewBox', '0 0 1139 ' + (rh * 9 + fw * 56 / 72).toFixed(0));
    cells.sort(function (p, q2) { return p[1] - q2[1] || p[0] - q2[0]; });
    var seed = 7;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 - .5; };
    cells.forEach(function (p) {
      useFolder(mark, 19.5 + p[0] * cw - (fw - cw) / 2 + rnd() * 3, p[1] * rh + rnd() * 3, +fw.toFixed(1));
    });
  }

  /* ---------------- scroll reveal ---------------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });

    var archesBox = $('.arches');
    var footer = $('#footer');
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        if (en.target === archesBox) archesBox.classList.add('drop');
        if (en.target === footer) footer.classList.add('revealed');
        io2.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -15% 0px' });
    if (archesBox) io2.observe(archesBox);
    if (footer) io2.observe(footer);
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    var f = $('#footer'); if (f) f.classList.add('revealed');
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; pickRow(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  pickRow();
})();
