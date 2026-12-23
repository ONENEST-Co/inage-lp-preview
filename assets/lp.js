/* 稲毛海岸アクティブ整骨院 LP 共通スクリプト */
(function () {
  // 予約ボタンの計測：WEB予約・LINE → Lead、電話 → Contact（ピクセル未設定なら何もしない）
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cta]');
    if (!a || typeof fbq !== 'function') return;
    var cta = a.getAttribute('data-cta');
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
