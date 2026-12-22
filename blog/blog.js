/* BLUE MOUSE ブログ（/blog/）の動き。2026-12-22 作成。
   このファイルは <body> のいちばん上、読み込みの幕のすぐ後ろで読む（幕をすぐ動かすため。defer にしない）。
   ・読み込みの幕：privacy.html と同じ（12-22 時点）。ものさしマルシェの一行は入れていない
   ・メニューのボタン、一覧の絞り込み、画面に入ったらふわっと、ブルが走ってくる、
     記事の読み進めた長さの帯、右下の丸ボタンを隠す、リンクのコピー・LINE で送る */
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  /* ---------- 読み込みの幕（三輪車のブル） ---------- */
  var loaderDone = false, onDone = [];
  function whenLoaderDone(fn) { if (loaderDone) fn(); else onDone.push(fn); }
  function finishLoader() { if (loaderDone) return; loaderDone = true; onDone.forEach(function (f) { f(); }); onDone = []; }

  (function () {
    var el = document.getElementById('bmLoader');
    if (!el) { finishLoader(); return; }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // サイト内リンクでの移動・戻る/進むでは出さない。直接・外から・読み直しのときは毎回出す（ほかのページと同じ）
    var navType = '';
    try { var navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; if (navEntry) navType = navEntry.type; } catch (e) {}
    var fromSameSite = false;
    try { fromSameSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    var isInternalNav = (fromSameSite && navType !== 'reload') || navType === 'back_forward';
    if (reduce || isInternalNav) { if (el.parentNode) el.parentNode.removeChild(el); finishLoader(); return; }
    root.classList.add('bm-loading');
    var removed = false;
    function done() {
      if (removed) return;
      removed = true;
      el.classList.add('is-done');
      root.classList.remove('bm-loading');
      finishLoader();
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 900);
    }
    // 1秒でペダル1回転。区切りでだけ幕を上げる。最低2回転、最初の画面の画像がそろわなくても3回転で上げる
    var CYCLE = 1000, MIN = 2 * CYCLE, MAX = 3 * CYCLE;
    var shownAt = 0, ready = false, timer = 0;
    function schedule() {
      if (!shownAt || removed) return;
      var t = Date.now() - shownAt;
      var at = ready ? Math.max(MIN, Math.ceil(t / CYCLE) * CYCLE) : MAX;
      clearTimeout(timer);
      timer = setTimeout(done, Math.max(0, at - t));
    }
    var pic = new Image();
    pic.onload = function () { if (removed) return; el.classList.add('is-in'); shownAt = Date.now(); schedule(); };
    pic.src = '/chara/sanrinsha_loader.png';
    var firstView = null;
    function markReady() { if (ready) return; ready = true; schedule(); }
    function check() { if (!firstView) return; for (var i = 0; i < firstView.length; i++) { if (!firstView[i].complete) return; } markReady(); }
    function collect() {
      var vh = window.innerHeight; firstView = [];
      for (var i = 0; i < document.images.length; i++) {
        var im = document.images[i], r = im.getBoundingClientRect();
        if (!r.width || r.top >= vh) continue;
        firstView.push(im); im.addEventListener('load', check); im.addEventListener('error', check);
      }
      check();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', collect); else collect();
    window.addEventListener('load', markReady);
    setTimeout(done, 4500); // 何かが失敗しても、必ず幕を上げる保険
  })();

  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  ready(function () {
    /* ---------- メニューのボタン ---------- */
    var burger = document.getElementById('burger');
    var mobileNav = document.getElementById('mobile-nav');
    if (burger && mobileNav) {
      burger.addEventListener('click', function () {
        var open = !mobileNav.classList.contains('is-open');
        burger.classList.toggle('is-open', open); mobileNav.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mobileNav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { burger.classList.remove('is-open'); mobileNav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); });
      });
    }

    /* ---------- ブルが道を走ってくる（幕が上がってから） ---------- */
    var road = document.querySelector('.bl-road');
    if (road) whenLoaderDone(function () { requestAnimationFrame(function () { road.classList.add('is-ride'); }); });

    /* ---------- 画面に入ったら、下からふわっと ---------- */
    var reveals = document.querySelectorAll('.bl-reveal');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    } else { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

    /* ---------- 一覧の絞り込み（?cat=〇〇 でも開ける） ---------- */
    var chips = document.querySelectorAll('.bl-chip');
    if (chips.length) {
      var items = document.querySelectorAll('[data-item]');
      var empty = document.querySelector('.bl-empty');
      // 札ごとの数
      chips.forEach(function (c) {
        var cat = c.getAttribute('data-cat'), n = 0;
        items.forEach(function (it) { if (cat === 'all' || it.getAttribute('data-cat') === cat) n++; });
        var b = c.querySelector('.bl-chip__n'); if (b) b.textContent = n;
        if (!n && c.parentNode) c.parentNode.style.display = 'none'; // まだ記事のない分け方は出さない
      });
      function apply(cat, push) {
        var shown = 0;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-cat') === cat ? 'true' : 'false'); });
        items.forEach(function (it) {
          var hit = cat === 'all' || it.getAttribute('data-cat') === cat;
          it.classList.toggle('is-filtered-out', !hit);
          if (hit) { shown++; it.querySelectorAll('.bl-reveal').forEach(function (r) { r.classList.add('is-in'); }); if (it.classList.contains('bl-reveal')) it.classList.add('is-in'); }
        });
        if (empty) empty.classList.toggle('is-shown', shown === 0);
        if (push && history.replaceState) {
          var u = new URL(location.href);
          if (cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
          history.replaceState(null, '', u.pathname + u.search + u.hash);
        }
      }
      chips.forEach(function (c) {
        c.addEventListener('click', function () {
          apply(c.getAttribute('data-cat'), true);
          // 押した札が見えるように横へ寄せる
          if (c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        });
      });
      var start = 'all';
      try { var q = new URLSearchParams(location.search).get('cat'); if (q && document.querySelector('.bl-chip[data-cat="' + q + '"]')) start = q; } catch (e) {}
      apply(start, false);
    }

    /* ---------- 記事：読み進めた長さの帯 ---------- */
    var bar = document.querySelector('.bl-progress i');
    var body = document.querySelector('.bl-body');
    if (bar && body) {
      var ticking = false;
      function update() {
        ticking = false;
        var r = body.getBoundingClientRect();
        var total = r.height - window.innerHeight * 0.5;
        var p = total > 0 ? Math.min(1, Math.max(0, (window.innerHeight * 0.5 - r.top) / total)) : 1;
        bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      }
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
      window.addEventListener('resize', update);
      update();
    }

    /* ---------- 見学の札が見えている間は、右下の丸ボタンを隠す ---------- */
    var fab = document.querySelector('.floating-cta');
    var visits = document.querySelectorAll('.bl-visit');
    if (fab && visits.length && 'IntersectionObserver' in window) {
      var seen = new Set();
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
        fab.classList.toggle('is-hidden', seen.size > 0);
      }, { threshold: 0.15 });
      visits.forEach(function (v) { io2.observe(v); });
    }

    /* ---------- この記事を送る ---------- */
    var canon = document.querySelector('link[rel="canonical"]');
    var url = canon ? canon.href : location.href;
    var line = document.querySelector('[data-share="line"]');
    if (line) line.href = 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url);
    var copy = document.querySelector('[data-share="copy"]');
    if (copy) {
      copy.addEventListener('click', function () {
        var label = copy.querySelector('span');
        function ok() { if (label) { var t = label.textContent; label.textContent = 'コピーしました'; setTimeout(function () { label.textContent = t; }, 1800); } }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () {});
        else { var ta = document.createElement('textarea'); ta.value = url; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) {} document.body.removeChild(ta); }
      });
    }
  });
})();
