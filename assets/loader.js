/* Page loader: a 0-100 counter that stays up until the hero video, images and fonts are ready.
   Runs right after <div id="loader"> so it shows before anything else paints. */
(function () {
  var root = document.documentElement;
  var box = document.getElementById('loader');
  var num = document.getElementById('ld-num');
  if (!box || !num) return;
  root.classList.add('ld-lock');

  var total = 1, done = 0, ready = false;   // the one starting task is "the page has been parsed"
  var shown = 0, finished = false;
  var seen = false;
  try { seen = sessionStorage.getItem('ys-loaded') === '1'; } catch (e) {}

  function task(promise, maxMs) {
    total++;
    var settled = false;
    function end() { if (!settled) { settled = true; done++; } }
    promise.then(end, end);
    if (maxMs) setTimeout(end, maxMs);
  }
  function waitImg(img) {
    if (img.complete) return Promise.resolve();
    return new Promise(function (r) { img.addEventListener('load', r); img.addEventListener('error', r); });
  }
  function waitSrc(src) {
    return new Promise(function (r) { var i = new Image(); i.onload = i.onerror = r; i.src = src; });
  }
  function waitVideo(v) {
    if (v.readyState >= 2) return Promise.resolve();
    return new Promise(function (r) { v.addEventListener('loadeddata', r); v.addEventListener('error', r); });
  }

  function hide() {
    finished = true;
    try { sessionStorage.setItem('ys-loaded', '1'); } catch (e) {}
    box.classList.add('done');
    root.classList.remove('ld-lock');
    setTimeout(function () { box.remove(); }, 700);
  }

  function frame() {
    if (finished) return;
    var target = ready ? (done / total) * 100 : Math.min(30, shown + 0.3);
    if (done < total) target = Math.min(target, 99);
    // later pages in the same visit: skip the count once everything is in
    if (seen && ready && done >= total) { num.textContent = '100'; hide(); return; }
    // ease toward the real progress, but never stall and never take less than ~0.7s for 0-100
    var step = Math.max(0.6, (target - shown) * 0.08);
    shown = Math.min(target, shown + Math.min(step, 2.4));
    num.textContent = Math.floor(shown);
    if (shown >= 100) { setTimeout(hide, 180); return; }
    requestAnimationFrame(frame);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var imgs = document.querySelectorAll('img:not([loading="lazy"])');
    for (var i = 0; i < imgs.length; i++) task(waitImg(imgs[i]), 8000);
    var hero = document.querySelector('.hero-bg-video');
    if (hero) {
      if (hero.poster) task(waitSrc(hero.poster), 8000);
      task(waitVideo(hero), 6000);          // some browsers won't load video data until it plays
    }
    if (document.fonts && document.fonts.ready) task(document.fonts.ready, 5000);
    task(new Promise(function (r) { window.addEventListener('load', r); }), 12000);
    done++; ready = true;                    // parsing finished
  });

  setTimeout(function () { done = total; ready = true; }, 15000);  // never get stuck
  requestAnimationFrame(frame);
})();
