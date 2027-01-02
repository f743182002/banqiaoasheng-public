/* 統計哪一頁有人按「加 LINE」「打電話」（2026-12-31）
   - 只送三樣：頁面網址、按了哪一種、手機或電腦。不送姓名、不寫 cookie、不給訪客編號，認不出是誰。
   - 同一次開頁，同一種按鈕只算一次。送不出去就算了，不影響按鈕本身。
   - 自己人不要被算進去：用那支手機開一次「網址#nocount」；要恢復開「網址#count」。
   - 要停用：把 ON 改成 false，最下面那句告知也會一起不見。 */
(function () {
  var ON = true, LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var EP = LOCAL ? '/hit' : 'https://msi.taile4023c.ts.net:8443/hit';
  if (!ON || (!LOCAL && location.hostname !== 'banqiaoasheng.com')) return;

  function note() {
    if (document.getElementById('stat-note')) return;
    var box = document.querySelector('.sa-disc') || document.querySelector('footer .wrap') || document.querySelector('footer');
    if (!box && document.body) {  // 物件頁沒有頁尾：放在最後一處揭露文字下面
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (/經紀業/.test(n.data) && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) box = n.parentElement;
    }
    if (!box) return;
    var p = document.createElement('p');
    p.id = 'stat-note'; p.style.cssText = 'margin:8px 0 0;font-size:inherit;color:inherit';
    p.textContent = '我們會使用網站分析技術來提升服務品質';
    box.appendChild(p);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', note); else note();

  var off = false;
  try {
    if (location.hash === '#nocount') localStorage.setItem('nocount', '1');
    if (location.hash === '#count') localStorage.removeItem('nocount');
    off = localStorage.getItem('nocount') === '1';
  } catch (e) {}
  if (off || !navigator.sendBeacon) return;

  var sent = {};
  function kind(a) {
    if (/^tel:/i.test(a.getAttribute('href') || '')) return 'tel';
    if (!/^https:\/\/(line\.me|lin\.ee)\//i.test(a.href)) return '';
    return /屋主/.test(a.textContent) ? 'owner' : 'line';
  }
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null, k = a && kind(a);
    if (!k || sent[k]) return;
    sent[k] = 1;
    var p = location.pathname; try { p = decodeURIComponent(p); } catch (x) {}
    try {
      navigator.sendBeacon(EP, JSON.stringify({ p: p, k: k, d: /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? 'm' : 'c' }));
    } catch (x) {}
  }, true);
})();
