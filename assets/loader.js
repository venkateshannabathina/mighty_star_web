/* Page loader: a 0-100 counter that stays up until every image, video, poster and font on the
   page has loaded. It counts like a real loader (quick start, steady middle, a few short pauses,
   a slow crawl at the end) but it can never pass what has really loaded, and it holds at 99
   until the last file is in. Runs right after <div id="loader"> so it paints before the page. */
(function () {
  var root = document.documentElement;
  var box = document.getElementById('loader');
  var num = document.getElementById('ld-num');
  if (!box || !num) return;
  root.classList.add('ld-lock');

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = false;
  try { seen = sessionStorage.getItem('ys-loaded') === '1'; } catch (e) {}

  /* ---- real progress: weighted list of things still loading ---- */
  var total = 1, done = 0, parsed = false;
  function task(promise, weight, maxMs) {
    weight = weight || 1; total += weight;
    var settled = false;
    function end() { if (!settled) { settled = true; done += weight; } }
    promise.then(end, end);
    if (maxMs) setTimeout(end, maxMs);
  }
  function waitImg(img) {
    if (img.complete && img.naturalWidth) return Promise.resolve();
    if (img.loading === 'lazy') img.loading = 'eager';
    return new Promise(function (r) { img.addEventListener('load', r); img.addEventListener('error', r); });
  }
  function waitSrc(src) {
    return new Promise(function (r) { var i = new Image(); i.onload = i.onerror = r; i.src = src; });
  }
  function waitVideo(v) {
    if (v.readyState >= 4) return Promise.resolve();
    v.preload = 'auto';
    if (v.readyState === 0 && v.networkState !== 2) { try { v.load(); } catch (e) {} }
    return new Promise(function (r) {
      v.addEventListener('canplaythrough', r);
      v.addEventListener('error', r);
    });
  }

  /* ---- loader-style timing curve (0..1 over `dur` ms) ---- */
  var dur = seen ? 600 : 2600;
  function curve(t) {
    if (t < 0.22) return 3.6 * t * t;                          // quick start
    if (t < 0.62) return 0.174 + (t - 0.22) / 0.4 * 0.5;       // steady middle
    if (t < 0.88) return 0.674 + Math.pow((t - 0.62) / 0.26, 1.4) * 0.2;  // slowing
    return 0.874 + Math.pow((t - 0.88) / 0.12, 3) * 0.126;     // crawl to the end
  }
  var pauses = [], at = 0.18;
  for (var i = 0, n = seen ? 0 : 2 + Math.floor(Math.random() * 2); i < n; i++) {
    at += 0.08 + Math.random() * 0.18;
    var w = 0.04 + Math.random() * 0.06;
    pauses.push([at, at + w]); at += w;
  }
  var t0 = performance.now(), lastShown = -1;
  var shown = 0, finished = false, allIn = false;

  function hide() {
    finished = true;
    try { sessionStorage.setItem('ys-loaded', '1'); } catch (e) {}
    box.classList.add('done');
    root.classList.remove('ld-lock');
    root.classList.add('ld-ready');
    setTimeout(function () { box.remove(); }, 900);
  }

  function frame(now) {
    if (finished) return;
    // clock time, minus the short "thinking" pauses, gives the curve position
    var raw = (now - t0) / dur, t = raw;
    if (!reduce) for (var i = 0; i < pauses.length; i++) {
      if (raw > pauses[i][0]) t -= Math.min(raw, pauses[i][1]) - pauses[i][0];
    }
    t = Math.max(0, Math.min(1, t));

    var real = parsed ? done / total : 0.05;
    if (parsed && done >= total) allIn = true;

    if (allIn && t >= 1) {
      // everything is in and the minimum time is up: finish the last stretch smoothly
      shown = Math.min(100, shown + Math.max(0.7, (100 - shown) * 0.12));
    } else {
      // follow the curve, but never pass what has really loaded; hold at 99 until the end
      shown = Math.max(shown, Math.min(curve(t), real, 0.99) * 100);
    }

    var v = Math.floor(shown);
    if (v !== lastShown) { num.textContent = v; lastShown = v; }
    if (shown >= 100) { num.textContent = '100'; setTimeout(hide, 260); return; }
    requestAnimationFrame(frame);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var imgs = document.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) task(waitImg(imgs[i]), 1, 15000);
    var svgImgs = document.querySelectorAll('image[href]');
    for (var j = 0; j < svgImgs.length; j++) task(waitSrc(svgImgs[j].getAttribute('href')), 1, 15000);
    var vids = document.querySelectorAll('video');
    for (var k = 0; k < vids.length; k++) {
      if (vids[k].poster) task(waitSrc(vids[k].poster), 1, 15000);
      task(waitVideo(vids[k]), 4, 20000);   // phones may refuse to preload video: don't wait forever
    }
    if (document.fonts && document.fonts.ready) task(document.fonts.ready, 1, 8000);
    task(new Promise(function (r) {
      if (document.readyState === 'complete') r(); else window.addEventListener('load', r);
    }), 1, 25000);
    done++; parsed = true;
  });

  setTimeout(function () { parsed = true; done = total; }, 30000);   // never get stuck
  requestAnimationFrame(frame);
})();
