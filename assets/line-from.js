/* 手機按「加 LINE」時，聊天室先帶一句「我在網站看到「昇陽天廈」，想問：」，讓阿陞知道對方從哪一頁來（2026-12-23）
   - 對方要自己按送出才會送；這裡不記錄、不回傳任何資料，也不寫 cookie。
   - 只在 iPhone／Android 生效：LINE 官方文件寫明 oaMessage 這種連結不支援電腦版，電腦維持原本的加好友連結。
   - 「領取」按鈕、以及旁邊寫著「輸入「攻略」」「輸入「賣房」」的連結不動，避免影響關鍵字自動回覆。
   - 每頁 <head> 由 scripts/structured_data.py 自動帶入（THEME 標記），不要手動刪。要停用：把 ON 改成 false。 */
(function () {
  var ON = true, ADD = /line\.me\/R\/ti\/p\/(%40|@)banqiao\.asheng/i;
  if (!ON || !/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) return;
  var FIX = { '': '首頁', about: '關於阿陞', buy: '買房指南', sell: '賣房指南', price: '板橋房價', map: '商圈地圖',
    community: '社區總覽', area: '區域買房總覽', knowledge: '房屋知識', privacy: '隱私權說明', terms: '服務條款' };
  function h1() { var h = document.querySelector('h1'); return h ? h.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function page() {
    if (/^找不到這個頁面/.test(document.title)) return '';  // 404 頁的網址是對方打錯的，不拿來當頁名
    var p; try { p = decodeURIComponent(location.pathname); } catch (e) { p = location.pathname; }
    p = p.replace(/index\.html$/, '').split('/').filter(Boolean);
    var a = p[0] || '', b = p[1] || '';
    if (b && a === 'community') return b;
    if (b && a === 'area') return b + '買房';
    if (b && a === 'compare') return b.replace(/-/g, '、') + '比較';
    if (b && a === 'knowledge') return b;
    if (a === 'data') { var q = (location.search.match(/[?&]n=([^&]+)/) || [])[1]; try { q = q && decodeURIComponent(q); } catch (e) { q = ''; } return q ? q + (b === 'units' ? '每戶成交' : '配置圖') : '社區資料'; }
    if (/^S\d+$/.test(a)) return h1() ? h1() + '（' + a + '）' : '物件 ' + a;
    return FIX.hasOwnProperty(a) ? FIX[a] : '';
  }
  function keep(a) {
    if (/領取/.test(a.textContent)) return true;
    var box = a.closest('p,li,.book');
    return !!box && /輸入\s*「/.test(box.textContent);
  }
  function text(a) {
    var m = a.textContent.match(/問阿陞：(.+?)有沒有房子在賣/);  // 商圈地圖點社區後的按鈕
    if (m) return '我在網站看到「' + m[1] + '」，想問有沒有房子在賣';
    var n = page();
    return n ? '我在網站看到「' + n + '」，想問：' : '我從網站來，想問：';
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !ADD.test(a.href) || keep(a)) return;
    a.href = 'https://line.me/R/oaMessage/%40banqiao.asheng/?' + encodeURIComponent(text(a));
  }, true);
})();
