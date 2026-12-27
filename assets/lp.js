/* 稲毛海岸アクティブ整骨院 LP 共通スクリプト */
(function () {
  // 予約ボタンの計測：WEB予約・LINE → Lead、電話 → Contact（ピクセル未設定なら何もしない）
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cta]');
    if (!a || typeof fbq !== 'function') return;
    var cta = a.getAttribute('data-cta');
    if (cta === 'pick') return; // 選ぶ画面を開くだけ。片足・両足を選んだときに数える
    fbq('track', cta === 'tel' ? 'Contact' : 'Lead', { content_name: cta, content_category: a.getAttribute('data-pos') || '' });
  });
  // お悩みチェック：1つでも選ぶと、下のひとことを出す
  var boxes = document.querySelectorAll('.checks input');
  var msg = document.getElementById('check-msg');
  boxes.forEach(function (b) {
    b.addEventListener('change', function () {
      var n = document.querySelectorAll('.checks input:checked').length;
      msg.hidden = n === 0;
      msg.querySelector('b').textContent = n;
    });
  });
})();

/* アスチャレ：ピラミッドの切り替え。見えたら一度だけ、逆三角形から正しい形へ動かす */
(function () {
  var box = document.querySelector('.stagebox');
  if (!box) return;
  var touched = false;
  function show(state) {
    box.setAttribute('data-state', state);
    document.querySelectorAll('.tabs button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.to === state)); });
    document.querySelectorAll('.say [data-for]').forEach(function (e) { e.hidden = e.dataset.for !== state; });
  }
  document.querySelectorAll('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () { touched = true; show(b.dataset.to); });
  });
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (en) {
    if (!en[0].isIntersecting) return;
    io.disconnect();
    setTimeout(function () { if (!touched) show('good'); }, 3200);
  }, { threshold: 0.7 });
  io.observe(box);
})();

/* 予約リンクの目印（utm）を、広告から来た人のものに差し替える。
   HTMLには「LPの、どのページから」（utm_source=lp / utm_campaign=ページ名）が入っている。
   広告のURLに付いた値があればそちらを優先し、別のページへ移っても同じタブの間は引き継ぐ */
(function () {
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'];
  var here = new URLSearchParams(location.search), src = {};
  KEYS.forEach(function (k) { if (here.get(k)) src[k] = here.get(k); });
  if (src.fbclid && !src.utm_source) src.utm_source = 'meta';
  try {
    if (Object.keys(src).length) sessionStorage.setItem('lp_src', JSON.stringify(src));
    else src = JSON.parse(sessionStorage.getItem('lp_src')) || {};
  } catch (e) { /* 保存できない設定でも、予約リンクはそのまま使える */ }
  if (src.utm_source) document.querySelectorAll('a[data-cta="web"],a[data-cta="pick"]').forEach(function (a) {
    var u = new URL(a.href);
    if (!src.utm_medium) u.searchParams.delete('utm_medium');
    KEYS.forEach(function (k) { if (src[k]) u.searchParams.set(k, src[k]); });
    a.href = u.href;
  });
})();

/* 予約ボタンを押したら、コース（片足・両足）を選ぶ画面を出す。出せない環境では、リンク先の予約ページで選んでもらう */
(function () {
  var dlg = document.getElementById('course-dlg');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  document.querySelectorAll('a[data-cta="pick"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      dlg.querySelectorAll('a').forEach(function (l) { l.setAttribute('data-pos', a.getAttribute('data-pos') || ''); });
      dlg.showModal();
    });
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('a,button')) dlg.close(); });
})();
