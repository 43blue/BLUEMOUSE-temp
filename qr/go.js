/* 転送ページの共通の動き：印を読む → 表から行き先と数え方を出す → （GA4があれば）数える → 行き先へ移る */
(function () {
  var cfg = window.BM_QR || {}; var codes = cfg.CODES || {};
  var parts = location.pathname.split("/").filter(Boolean);
  var code = (parts[1] || "").toUpperCase();
  var row = codes[code];
  var dest = row ? row.dest : "https://bluemouse.blue/";
  // 行き先が同じサイトの中のページで fallback があるときは、開いているか（404でないか）を確かめてから移る。
  // 特設サイトを公開すれば自動でそちらへ、公開前・取り下げ中は fallback（地図）へ移る。
  function go() {
    var fb = row && row.fallback;
    if (!fb || dest.indexOf(location.origin + "/") !== 0 || !window.fetch) { location.replace(dest); return; }
    function to(u) { var a = document.getElementById("go"); if (a) a.href = u; location.replace(u); }
    var t = setTimeout(function(){ to(fb); }, 2500);
    fetch(dest, {method: "HEAD", cache: "no-store"}).then(function (r) { clearTimeout(t); to(r.ok ? dest : fb); })
      .catch(function () { clearTimeout(t); to(fb); });
  }
  var link = document.getElementById("go"); if (link) link.href = (row && row.fallback) || dest;   // 字の案内のリンクは、確実に開く方（fallbackがあればそちら）
  if (!row || !cfg.GA4_ID) { go(); return; }
  // ホームページのほかのページと同じ決まり：本番のドメイン以外と、スタッフの端末（?noga=1 で登録）は数えない
  var off = !/(^|\.)bluemouse\.blue$/.test(location.hostname);
  try { if (localStorage.getItem("bm_noga") === "1") off = true; } catch (e) {}
  if (off) { go(); return; }
  // GA4が読むよう、ページのURLにUTMを付け直す（QRのURLは短いまま）
  var q = new URLSearchParams({utm_source: row.utm_source, utm_medium: row.utm_medium, utm_campaign: row.utm_campaign, utm_content: row.utm_content, qr: code});
  history.replaceState(null, "", location.pathname + "?" + q.toString());
  var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + cfg.GA4_ID; document.head.appendChild(s);
  window.dataLayer = window.dataLayer || []; function gtag(){ dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", cfg.GA4_ID, {send_page_view: false});
  var done = false; function once(){ if (!done) { done = true; go(); } }
  // page_view を1つだけ送る：UTM（どの刷り物・どの回）と印（qr_code）が入る。送り終えたら行き先へ。
  // 「QRで読まれた数」をGA4のキーイベントにしたいときは、GA4の管理画面で
  // 「ページの場所に /Q/ を含む page_view」からイベントを作る（コードは変えなくてよい）
  gtag("event", "page_view", {qr_code: code, event_date: row.event_date, event_callback: once});
  setTimeout(once, 1200);  // GA4が止められていても、1.2秒で行き先へ移る
})();
