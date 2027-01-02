/* 深色模式開關（2026-11-24）
   - 預設淺色：不跟手機／電腦的深色設定，按了才變深色。
   - 選擇記在這台瀏覽器（localStorage sa-theme），下次打開同一頁、其他頁都一樣。
   - 做法：整頁反轉亮度＋色相轉回；照片、影片、地圖、3D 畫面、深色主視覺再轉回原色。
   - 按鈕位置：11/24 改到右下角（原本左下擋到頁尾文字）；
     12/05 改放頁首「加 LINE」左邊、只留月亮／太陽圖示，不再蓋到內文。
     頁首找不到「加 LINE」按鈕的頁面（例如轉址頁）才退回右下角。
   - 錄影版（html.rec）、列印一律淺色、不顯示按鈕。
   每頁 <head> 由 scripts/structured_data.py 自動帶入（THEME 標記），不要手動刪。 */
(function () {
  var K = 'sa-theme', R = document.documentElement;
  function saved() { try { return localStorage.getItem(K) === 'dark'; } catch (e) { return false; } }
  function save(dark) { try { localStorage.setItem(K, dark ? 'dark' : 'light'); } catch (e) {} }
  var D = 'html.sa-dark:not(.rec)';
  var keep = ['img', 'video', 'canvas', 'iframe', 'svg#map', '.leaflet-container', '.sa-keep'];
  var css =
    D + '{filter:invert(.9) hue-rotate(180deg);background:#fff}' +
    keep.map(function (s) { return D + ' ' + s; }).join(',') + '{filter:invert(1) hue-rotate(180deg)!important}' +
    ['svg#map', '.leaflet-container', '.sa-keep'].map(function (p) {
      return ['img', 'video', 'canvas', 'iframe'].map(function (s) { return D + ' ' + p + ' ' + s; }).join(',');
    }).join(',') + '{filter:none!important}' +
    D + ' img[src*="logo"]:not(.sa-keep img),' + D + ' img[src*="brand/icon"]:not(.sa-keep img){filter:none!important}' +  // 近黑 LOGO 在深色頁首跟著反轉成淺色才看得到

    '#sa-theme-btn{position:fixed;right:12px;bottom:12px;z-index:2147483000;display:flex;align-items:center;gap:6px;' +
    'font:600 14px/1 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;padding:9px 13px;border-radius:999px;' +
    'border:1px solid #B9D0DE;background:#FFFFFF;color:#0F2233;box-shadow:0 2px 10px rgba(15,34,51,.18);cursor:pointer}' +
    '#sa-theme-btn:hover{background:#F2F8FB}' +
    '#sa-theme-btn.sa-head{position:static;flex:none;padding:7px 9px;margin:0 8px 0 0;box-shadow:none;font-size:16px}' +
    '@media(min-width:1100px){html.sa-headbtn header nav a{padding-left:8px;padding-right:8px}}' +  // 電腦版頁首選單左右留白 11→8，讓出開關的位置（不然「關於我」會被擠掉）
    'html.rec #sa-theme-btn{display:none}@media print{#sa-theme-btn{display:none}html.sa-dark{filter:none}}';
  var st = document.createElement('style');
  st.id = 'sa-theme-css';
  st.textContent = css;
  (document.head || R).appendChild(st);
  if (saved()) R.classList.add('sa-dark');

  function dark() { return R.classList.contains('sa-dark'); }
  function label(b) {
    var head = b.classList.contains('sa-head');  // 放在頁首時只留圖示
    b.innerHTML = dark() ? '<span class="sa-keep">☀️</span>' + (head ? '' : '淺色') : '<span class="sa-keep">🌙</span>' + (head ? '' : '深色');
    b.setAttribute('aria-label', dark() ? '切換成淺色' : '切換成深色');
    b.title = b.getAttribute('aria-label');
  }
  function isDark(cs) {  // 底色（或漸層第一個顏色）本來就是深色、不透明
    var bi = cs.backgroundImage, m;
    if (bi && bi !== 'none' && bi.indexOf('gradient') >= 0) m = bi.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
    if (!m) m = cs.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
    if (!m || (m[4] !== undefined && +m[4] < 0.6)) return false;
    return (+m[1] + +m[2] + +m[3]) / 3 < 90;
  }
  function markDark() {  // 深藍主視覺、深色卡片、深色按鈕本來就是深色：維持原色不反轉（外層已保留的就不再重複）
    var els = document.body.getElementsByTagName('*');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = el.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || el.id === 'sa-theme-btn' || el.closest('#sa-theme-btn')) continue;
      if (el.parentElement && el.parentElement.closest('.sa-keep')) continue;
      if (el.classList.contains('sa-keep')) continue;
      var pb = getComputedStyle(el, '::before');  // 首頁主視覺的深藍是畫在 ::before 這層
      var big = parseFloat(pb.height) >= el.offsetHeight * 0.6 && parseFloat(pb.width) >= el.offsetWidth * 0.6;  // 上緣細線不算
      var cs = getComputedStyle(el);
      if (isDark(cs) || cs.backgroundImage.indexOf('url(') >= 0 || (pb.content !== 'none' && pb.position === 'absolute' && big && isDark(pb)))
        el.classList.add('sa-keep', 'sa-auto');
    }
  }
  function headLine() {  // 頁首的「加 LINE」按鈕（各版型 class 不同：btn-line、linebtn、sc-line）
    var hs = document.querySelectorAll('header');
    for (var i = 0; i < hs.length; i++) {
      var as = hs[i].querySelectorAll('a[href*="line.me"]');
      for (var j = 0; j < as.length; j++) if (/加\s*LINE/.test(as[j].textContent)) return as[j];
    }
    return null;
  }
  function place(b) {  // 手機底部有固定列（LINE、電話）時，開關移到它上面，不擋按鈕
    if (b.classList.contains('sa-head')) return;
    var off = 0, vh = window.innerHeight, els = document.body.getElementsByTagName('*');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el === b || b.contains(el)) continue;
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
      var r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < vh * 0.4 && r.bottom >= vh - 4 && r.right > window.innerWidth - 120) off = Math.max(off, vh - r.top);
    }
    b.style.bottom = (off + 12) + 'px';
  }
  function init() {
    if (document.getElementById('sa-theme-btn')) return;
    markDark();
    var b = document.createElement('button');
    b.id = 'sa-theme-btn';
    b.type = 'button';
    var ln = headLine();
    if (ln) { b.classList.add('sa-head'); R.classList.add('sa-headbtn'); }
    label(b);
    b.onclick = function () {
      R.classList.toggle('sa-dark');
      save(dark());
      label(b);
    };
    if (ln) ln.parentNode.insertBefore(b, ln);
    else document.body.appendChild(b);
    function pair() {  // 頁首換行時開關跟「加 LINE」被拆到不同列（例如新濠一滙手機版）→ 兩個包成一組一起換行
      if (!ln || b.parentNode !== ln.parentNode) return;
      var r1 = b.getBoundingClientRect(), r2 = ln.getBoundingClientRect();
      if (Math.abs((r1.top + r1.height / 2) - (r2.top + r2.height / 2)) <= 8) return;
      var g = document.createElement('span');
      g.className = 'sa-linegrp';
      g.style.cssText = 'display:inline-flex;align-items:center;flex:none';
      ln.parentNode.insertBefore(g, b);
      g.appendChild(b); g.appendChild(ln);
    }
    function snug() {  // 「加 LINE」被推到最右邊的版型（社區簡報頁），開關跟著靠過去，不要黏在品牌名稱旁
      if (!ln || b.parentNode !== ln.parentNode || getComputedStyle(b.parentNode).display.indexOf('flex') < 0) return;
      var r1 = b.getBoundingClientRect(), r2 = ln.getBoundingClientRect();
      if (Math.abs((r1.top + r1.height / 2) - (r2.top + r2.height / 2)) > 8 || r2.left - r1.right <= 24) return;
      b.style.marginLeft = 'auto'; ln.style.marginLeft = '0';
    }
    pair(); snug();
    place(b);
    var tm;
    window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { pair(); snug(); place(b); }, 300); });
    window.addEventListener('load', function () { markDark(); pair(); snug(); place(b); });  // 簡報頁有些區塊是載入後才畫出來的，再找一次
    setTimeout(function () { markDark(); pair(); snug(); place(b); }, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* 快速上下（2027-01-02）：右下角「最上、章節、最下」。章節清單直接讀這一頁的大標題，不用每頁另外寫。
   三個畫面以內的短頁不放；錄影版、3D 簡報、列印不顯示；手機底部有固定列時放在它上面。 */
(function () {
  var R = document.documentElement, box, up, down, sheet, list, rows = [], last, tip, tipT, cache = [], stop = 0, raf = 0;
  if (R.classList.contains('rec')) return;
  var css =
    '#sa-go{position:fixed;right:0;bottom:14px;z-index:40;display:none;flex-direction:column;border-radius:12px 0 0 12px;overflow:hidden;background:#fff;border:1px solid #D9CFEF;border-right:0;box-shadow:0 2px 12px rgba(28,18,48,.22)}' +
    '#sa-go.on{display:flex}html.rec #sa-go,html.rd3d #sa-go{display:none}' +
    '@media(max-width:859px){#analysis.rd .list li,#analysis.rd .door summary,#analysis.rd .door .body,#analysis.rd .more summary,#analysis.rd .rdnear li{padding-right:16px}#analysis.rd .talk p,#analysis.rd .more .body p,#analysis.rd .more .body li{padding-right:10px}#analysis:not(.rd){padding-right:32px!important}}' +
    '@media(pointer:coarse){html:not(.rec) canvas{touch-action:pan-y!important}}' +   // 手機：在 3D 上面上下滑＝捲網頁，左右滑＝轉動，兩指＝放大   // 右邊讓出按鈕的位置，價錢、箭頭才不會被蓋住
    '#sa-go .mid,#sa-go .mid:hover{background:#7C3AED;color:#fff}#sa-now{position:fixed;right:46px;z-index:40;max-width:min(64vw,300px);padding:8px 14px;border-radius:999px;background:#1C1230;color:#fff;font:600 15px/1.4 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity .2s;pointer-events:none}#sa-now.on{opacity:1}html.rec #sa-now,html.rd3d #sa-now{display:none}' +
    '#sa-go button{width:34px;height:48px;margin:0;padding:0;border:0;border-radius:0;background:#fff;color:#5B21B6;cursor:pointer;display:flex;align-items:center;justify-content:center;font:700 15px/1.2 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif}' +
    '#sa-go button+button{border-top:1px solid #E3DCF1}#sa-go button:hover{background:#F5F2FB}#sa-go button:disabled{color:#C9C3DA;cursor:default}' +
    '#sa-go .m{width:1em}#sa-go svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
    '#sa-sheet{position:fixed;inset:0;z-index:2147482000;display:none;background:rgba(28,18,48,.45)}#sa-sheet.on{display:block}' +
    '#sa-sheet>div{position:absolute;left:0;right:0;bottom:0;max-height:76vh;display:flex;flex-direction:column;background:#fff;color:#1C1230;border-radius:18px 18px 0 0;font:400 17px/1.5 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;text-align:left}' +
    '#sa-sheet .hd{display:flex;align-items:center;justify-content:space-between;padding:10px 12px 10px 20px;border-bottom:1px solid #E3DCF1;font-weight:800;font-size:19px}' +
    '#sa-sheet button{margin:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;text-align:left}' +
    '#sa-sheet .x{min-width:64px;height:44px;border-radius:999px;background:#F5F2FB;color:#5B21B6;font-size:16px;font-weight:700;text-align:center}' +
    '#sa-sheet .ls{overflow-y:auto;overscroll-behavior:contain;padding:4px 0 calc(14px + env(safe-area-inset-bottom))}' +
    '#sa-sheet .h{display:block;width:100%;min-height:50px;padding:11px 20px;border-bottom:1px solid #F0EBF9;font-weight:600}' +
    '#sa-sheet .h small{display:block;font-size:15px;font-weight:400;line-height:1.5;color:#5C5470;margin-top:1px}' +
    '#sa-sheet .h.now{color:#7C3AED;background:#F5F2FB;box-shadow:inset 4px 0 #7C3AED}' +
    '#sa-sheet .subs{display:flex;flex-wrap:wrap;gap:8px;padding:12px 20px 14px;border-bottom:1px solid #F0EBF9}' +
    '#sa-sheet .s{min-height:44px;padding:0 14px;border:1px solid #D9CFEF;border-radius:999px;font-size:16px}' +
    '@media(min-width:860px){#sa-go{bottom:26px}#sa-go button{width:46px}#sa-now{right:58px}#sa-sheet>div{left:auto;right:22px;bottom:22px;width:400px;border-radius:18px}}' +
    '@media print{#sa-go,#sa-now,#sa-sheet{display:none!important}}';
  function shown(e) { return e.getClientRects().length > 0; }
  function text(e) { return (e.textContent || '').replace(/\s+/g, ' ').trim(); }
  function heads() {
    var A = document.getElementById('analysis'), a = A && shown(A) ? A : document, out = [], had = {};
    [].forEach.call(a.querySelectorAll('h2,.more>details>summary'), function (e) {
      if (!shown(e) || e.closest('#sa-sheet,dialog,[hidden],[role=dialog]')) return;
      var sub = e.tagName === 'SUMMARY', t = text(e);
      if (!t || had[t] || (sub && t.length > 12)) return;   // 問句很長的小題不列，從「大家常問的」進去看
      if (!sub && e.closest('details:not([open])')) return;
      had[t] = 1; out.push({ e: e, t: t, sub: sub });
    });
    return out;
  }
  function short(t) {   // 社區頁每題都用社區名開頭，清單裡不重複寫
    var n = '';
    try { n = decodeURIComponent(location.pathname).split('/').filter(Boolean).pop() || ''; } catch (e) {}
    if (t.indexOf(n.replace(/-/g, '、')) === 0) n = n.replace(/-/g, '、');
    return n && t.indexOf(n) === 0 && t.length > n.length + 3 && !/^[？，。！]/.test(t.slice(n.length)) ? t.slice(n.length).replace(/^[的：、\s]+/, '') : t;
  }
  function cut(t, n) {   // 太長就退到前一個標點收尾，不切在數字中間
    if (t.length <= n) return t;
    for (var i = 0, k; i < 3; i++) if ((k = t.lastIndexOf('；，、'[i], n)) > 7) {
      t = t.slice(0, k); k = t.lastIndexOf('（');
      return k > t.lastIndexOf('）') ? t.slice(0, k) : t;
    }
    return '';
  }
  function price(t) {   // 講房價的段落：把數字挑出來，不要只剩前半句
    if (t.indexOf('單價中位數') < 0) return '';
    var re = /(?:^|[，、：；（）\s]|中位數)([^，、：；（）\s約]{0,12}?) ?約 ?([\d.]+) ?萬\/坪/g, m, out = [], when = (t.match(/\d+年[上下]半年|近[一二三]年/) || [''])[0];
    var s = t.slice(t.indexOf('單價中位數') + 5).replace(/大樓、華廈/g, '大樓華廈');   // 價格前面的名稱
    while ((m = re.exec(s)) && out.length < 4) { if (!m[1] && out.length) break; out.push((m[1] ? m[1].replace(/中位數$/, '') + ' ' : '') + m[2]); if (!m[1]) break; }
    return out.length ? when + (out.length > 1 || / /.test(out[0]) ? (when ? '：' : '') : '每坪約 ') + out.join('、') + ' 萬' : '';
  }
  function gist(e) {   // 這一段的重點：頁面有寫 data-go 就用它，沒有就取大標題下面第一句
    if (e.dataset.go !== undefined) return e.dataset.go;
    for (var n = e.nextElementSibling, k = 0; n && k < 3 && !/^H[12]$/.test(n.tagName); n = n.nextElementSibling, k++) {
      if (n.tagName !== 'P' || !shown(n) || n.querySelector('a[class],button')) continue;
      var pr = price(text(n));
      if (pr) return pr;
      var q = text(n).replace(/（(?:[A-Z]+\d+|截至|最近的|步行距離|依|參考)[^）]*）/g, '').replace(/^依[^，。]{2,30}，/, '').split(/[。！？]/), t = q[0];
      if (/^(可以|不可以|不一樣|沒有|會|不會)$/.test(t) && !/^[，、]/.test(q[1] || '')) return t;
      var li = t.match(/^(我目前整理了\d+個[^：]{2,20})：/);
      if (li) return li[1];
      if (t.length < 6 && q[1]) t += '，' + q[1];   // 「有。○○設有管理委員會。」
      if (t.length < 6) continue;
      t = short(t);
      return cut(t, 40);
    }
    return '';
  }
  function topBar() {   // 黏在最上面的頁首或章節列有多高，跳過去才不會被蓋住
    var h = 0;
    [].forEach.call(document.querySelectorAll('header,nav,.toc,.top,.sc-top,.topbar'), function (e) {
      var c = getComputedStyle(e);
      if ((c.position !== 'sticky' && c.position !== 'fixed') || !shown(e)) return;
      var r = e.getBoundingClientRect(), t = parseFloat(c.top);
      if (!(t >= 0 && t < 120) || r.width < innerWidth * .6 || r.height > 160) return;
      if (e.contains(box) || (c.position === 'sticky' && r.top > t + 2 && r.top > 200)) return;
      h = Math.max(h, t + r.height);
    });
    return h;
  }
  function jump(y) { window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); }
  function to(e) {
    var n = 0;
    var me = ++stop;
    (function fix() {   // 圖片是捲到才載入，高度會變：再對準幾次；這時手又開始滑就不再動
      if (me !== stop) return;
      var d = e.getBoundingClientRect().top - topBar() - 14;
      if (Math.abs(d) > 3) jump(scrollY + d);
      if (++n < 4) setTimeout(fix, n * 120);
    })();
  }
  function bottom() { var me = ++stop; jump(R.scrollHeight); setTimeout(function () { if (me === stop) jump(R.scrollHeight); }, 250); }
  function close() {
    if (!sheet || !sheet.classList.contains('on')) return;
    sheet.classList.remove('on'); R.style.overflow = last || '';
  }
  function where(rs) {   // 標題進到畫面上半部，就算在看那一段
    var n = -1, line = innerHeight * .45;
    rs.forEach(function (r, i) { if (!r.sub && shown(r.e) && r.e.getBoundingClientRect().top <= line) n = i; });
    return n;
  }
  function deck() {   // 舊版社區頁最上面的互動簡報：頁籤列
    var q = document.querySelector('nav.rail,#rail');
    return q && shown(q) && q.querySelectorAll('button').length > 2 ? q : null;
  }
  function open() {
    rows = heads(); list.textContent = '';
    var now = where(rows), wrap = null, dk = deck();
    if (dk) {
      var d = document.createElement('button'); d.type = 'button'; d.className = 'h' + (now < 0 ? ' now' : ''); d.textContent = '互動簡報';
      var dm = document.createElement('small'); dm.textContent = '空中看社區、走路地圖、日照、成交'; d.appendChild(dm);
      d.onclick = function () { close(); stop++; jump(0); }; list.appendChild(d);
      wrap = document.createElement('div'); wrap.className = 'subs'; list.appendChild(wrap);
      [].forEach.call(dk.querySelectorAll('button'), function (b) {
        var c = document.createElement('button'); c.type = 'button'; c.className = 's'; c.textContent = text(b).replace(/^\d+\s*/, '');
        c.onclick = function () { close(); stop++; jump(0); b.click(); }; wrap.appendChild(c);
      });
      wrap = null;
    }
    rows.forEach(function (r, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = short(r.t);
      var g = r.sub ? '' : gist(r.e);
      if (g && g !== r.t) { var m = document.createElement('small'); m.textContent = g; b.appendChild(m); }
      b.className = r.sub ? 's' : 'h' + (i === now ? ' now' : '');
      if (i === now) b.setAttribute('aria-current', 'true');
      b.onclick = function () {
        close();
        if (r.sub) r.e.parentNode.open = true;
        to(r.e);
      };
      if (!r.sub) { wrap = null; list.appendChild(b); return; }
      if (!wrap) { wrap = document.createElement('div'); wrap.className = 'subs'; list.appendChild(wrap); }
      wrap.appendChild(b);
    });
    try { history.pushState({ saGo: 1 }, ''); } catch (e) {}   // 手機按上一頁：先關清單；跳過去以後按上一頁，回到剛才看的地方
    last = R.style.overflow; R.style.overflow = 'hidden'; sheet.classList.add('on');
    var c = list.querySelector('.now');
    list.scrollTop = c ? Math.max(0, c.offsetTop - list.offsetTop - 120) : 0;
    sheet.querySelector('.x').focus({ preventScroll: true });
  }
  function back() { if (history.state && history.state.saGo) history.back(); else close(); }
  function dockTop() {   // 底部固定列（打電話、加 LINE）的高度
    var off = 0;
    [].forEach.call(document.querySelectorAll('.dock,.dock2,.sheet,.bar,nav.rail,#rail'), function (e) {
      var c = getComputedStyle(e);
      if ((c.position !== 'fixed' && c.position !== 'sticky') || !shown(e)) return;
      var r = e.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom >= innerHeight - 4 && r.height < innerHeight * .4) off = Math.max(off, innerHeight - r.top);
    });
    return off;
  }
  function tell() {   // 捲動時短短顯示現在看到哪一段、第幾段
    raf = 0;
    if (!box.classList.contains('on') || sheet.classList.contains('on')) return;
    var hs = cache.filter(function (r) { return !r.sub; }), n = where(hs);
    if (n < 0 || hs.length < 3) { tip.classList.remove('on'); return; }
    tip.textContent = (n + 1) + '／' + hs.length + '　' + short(hs[n].t);
    tip.style.bottom = parseFloat(getComputedStyle(box).bottom) + 55 + 'px';
    tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(function () { tip.classList.remove('on'); }, 1100);
  }
  function scrolled() { state(); if (deckEl) lift(); if (!raf) raf = requestAnimationFrame(tell); }
  var deckEl = null;
  function lift() { var d = dockTop(); box.style.bottom = d ? d + 12 + 'px' : ''; }
  function state() {
    var y = window.scrollY, max = R.scrollHeight - innerHeight;
    var z = document.querySelector('.leaflet-control-zoom'), zr = z && shown(z) ? z.getBoundingClientRect() : null;   // 商圈地圖的加減號還在畫面右下時先不出現
    box.classList.toggle('on', max > innerHeight * 2 && y > 120 && !(zr && zr.bottom > 0 && zr.top < innerHeight && zr.bottom > innerHeight * .35));
    up.disabled = y < 4; down.disabled = y > max - 4;
  }
  function place() { deckEl = document.querySelector('nav.rail,#rail'); cache = heads(); lift(); state(); }
  function make(label, html, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.innerHTML = html; b.onclick = fn;
    box.appendChild(b); return b;
  }
  function init() {
    if (document.getElementById('sa-go') || document.querySelector('meta[http-equiv=refresh]')) return;
    var st = document.createElement('style'); st.id = 'sa-go-css'; st.textContent = css; document.head.appendChild(st);
    box = document.createElement('div'); box.id = 'sa-go'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '快速上下');
    up = make('回到最上面', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14M12 20V9M6.5 14.5 12 9l5.5 5.5"/></svg>', function () { jump(0); });
    var mid = make('選章節', '<span class="m">章節</span>', open); mid.className = 'mid';
    tip = document.createElement('div'); tip.id = 'sa-now'; tip.setAttribute('aria-hidden', 'true');
    down = make('到最下面', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20h14M12 4v11M6.5 9.5 12 15l5.5-5.5"/></svg>', bottom);
    sheet = document.createElement('div'); sheet.id = 'sa-sheet';
    sheet.innerHTML = '<div role="dialog" aria-modal="true" aria-label="選章節"><div class="hd">要看哪一段？<button type="button" class="x">關閉</button></div><div class="ls"></div></div>';
    list = sheet.querySelector('.ls');
    sheet.querySelector('.x').onclick = function () { back(); mid.focus({ preventScroll: true }); };
    sheet.addEventListener('click', function (ev) { if (ev.target === sheet) back(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && sheet.classList.contains('on')) back(); });
    window.addEventListener('popstate', close);
    ['touchstart', 'wheel', 'keydown'].forEach(function (k) { window.addEventListener(k, function () { stop++; }, { passive: true }); });
    document.body.appendChild(box); document.body.appendChild(tip); document.body.appendChild(sheet);
    if (heads().filter(function (r) { return !r.sub; }).length < 2) mid.style.display = 'none';
    window.addEventListener('scroll', scrolled, { passive: true });
    window.addEventListener('resize', place); window.addEventListener('load', place); window.addEventListener('hashchange', function () { close(); setTimeout(place, 50); });
    if (history.state && history.state.saGo) try { history.replaceState(null, ''); } catch (e) {}
    if (matchMedia('(pointer:coarse)').matches) ['touchstart', 'touchmove'].forEach(function (k) {   // 3D 套件會擋掉單指捲動：單指時不讓它擋，上下滑照樣捲網頁
      document.addEventListener(k, function (ev) { if (ev.touches.length === 1 && ev.target.tagName === 'CANVAS') ev.preventDefault = function () {}; }, { capture: true, passive: true });
    });
    if (matchMedia('(pointer:coarse)').matches) [].forEach.call(document.querySelectorAll('.hint'), function (h) {
      if (/拖曳旋轉\s*[・·]\s*滾輪縮放/.test(h.textContent)) h.innerHTML = h.innerHTML.replace(/拖曳旋轉\s*[・·]\s*滾輪縮放/, '左右滑轉動・兩指放大');
      else h.innerHTML = h.innerHTML.replace('拖曳平移・滾輪縮放', '拖曳移動・兩指放大');
    });
    place(); setTimeout(place, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* 太長的地方先收短，點開才看全部（2027-01-02 林津陞「都做」）。內容都還在網頁裡，只是先不攤開；電腦版表格照舊。
   - 手機上的長表格：一列一行（名稱＋最重要的一兩個數字），點一下看細項。
   - 舊版社區頁的長附註：先看兩行，點一下看全部。 */
(function () {
  var R = document.documentElement;
  if (R.classList.contains('rec')) return;
  var css = '@media(max-width:600px){' +
    '#analysis .sa-fold tbody tr{display:flex!important;flex-wrap:wrap;align-items:center;gap:0 10px;min-height:52px;padding:6px 34px 6px 12px!important;margin:0 0 6px!important;position:relative;cursor:pointer}' +
    '#analysis .sa-fold tr::after{content:"";position:absolute;right:15px;top:20px;width:8px;height:8px;border:solid #7C3AED;border-width:0 2px 2px 0;transform:rotate(45deg)}#analysis .sa-fold tr.open::after{transform:rotate(225deg);top:24px}' +
    '#analysis .sa-fold tr>td{display:none!important}#analysis .sa-fold tr>td:first-child{display:block!important;flex:1 1 auto;min-width:0!important;padding:0!important;white-space:normal!important}' +
    '#analysis .sa-fold tr:not(.open)>td.key{display:block!important;flex:0 1 auto;width:auto;padding:0!important;font-size:15px;color:#4F5359;text-align:right}#analysis .sa-fold tr:not(.open)>td.key::before{content:none!important}#analysis .sa-fold tr:not(.open)>td.key[data-u]::after{content:" 萬／坪"}' +
    '#analysis .sa-clip>tbody>tr:nth-child(n+6),#analysis ul.sa-clip>li:nth-child(n+6){display:none}' +
    '#analysis .sa-fold tr.open>td:not(:first-child):not(:empty){display:flex!important;flex:0 0 100%;padding:3px 0!important}#analysis .sa-fold tr.open>td:first-child{flex:0 0 100%;min-height:38px;display:flex!important;align-items:center}' +
    '#analysis:not(.rd) .sa-note.cut{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;cursor:pointer}#analysis .sa-more{display:block;margin:-6px 0 12px;padding:10px 0;border:0;background:none;color:#7C3AED;font-family:inherit;font-size:16px;font-weight:600;line-height:1.4;cursor:pointer}' +
    '}@media(min-width:601px){.sa-more{display:none!important}}@media print{#analysis .sa-note.cut{display:block}.sa-more{display:none!important}}';
  var PICK = [/最近捷運/, /單價中位數|中間值/, /權狀/, /完工/, /筆數/];
  function keys(heads) {   // 收起來時要露出哪一格
    for (var i = 0; i < PICK.length; i++) for (var k = 1; k < heads.length; k++) if (PICK[i].test(heads[k])) return k;
    return heads.length > 1 ? 1 : 0;
  }
  function init() {
    var A = document.getElementById('analysis');
    if (!A) return;
    var st = document.createElement('style'); st.id = 'sa-fold-css'; st.textContent = css; document.head.appendChild(st);
    [].forEach.call(A.querySelectorAll('table.sa-wide'), function (t) {
      var rows = t.querySelectorAll('tbody tr');
      if (rows.length < 4) return;
      var many = t.closest('.sa-many');   // 棟數很多的社區原本另有一套手機排法，改用同一種
      if (many && matchMedia('(max-width:600px)').matches) many.classList.remove('sa-many');
      var k = keys([].map.call(t.querySelectorAll('thead th'), function (h) { return h.textContent; }));
      t.classList.add('sa-fold');
      [].forEach.call(rows, function (r) {
        var c = r.children[k];
        if (c && /萬\/坪/.test(c.getAttribute('data-l') || '') && /\d/.test(c.textContent)) c.setAttribute('data-u', '1');
        if (c && k) c.classList.add('key');
        r.tabIndex = 0; r.setAttribute('role', 'button'); r.setAttribute('aria-expanded', 'false');
        function flip(ev) {
          if (!matchMedia('(max-width:600px)').matches || ev.target.closest('a')) return;
          if (ev.type === 'keydown') { if (ev.key !== 'Enter' && ev.key !== ' ') return; ev.preventDefault(); }
          r.setAttribute('aria-expanded', String(r.classList.toggle('open')));
        }
        r.addEventListener('click', flip); r.addEventListener('keydown', flip);
      });
    });
    if (!A.classList.contains('rd')) [].forEach.call(A.querySelectorAll('table:not(.sa-wide),ul'), function (t) {   // 一長串社區：先列 5 個
      var n = t.tagName === 'UL' ? t.children.length : t.querySelectorAll('tbody tr').length;
      if (n < 10 || t.closest('details,nav') || !t.querySelector('a[href*="/community/"]')) return;
      var b = document.createElement('button'), box = t.closest('.sa-scroll') || t;
      b.type = 'button'; b.className = 'sa-more'; b.textContent = '看全部 ' + n + ' 個社區'; b.style.marginTop = '4px';
      b.onclick = function () { t.classList.remove('sa-clip'); b.remove(); };
      t.classList.add('sa-clip'); box.parentNode.insertBefore(b, box.nextSibling);
    });
    if (!A.classList.contains('rd')) [].forEach.call(A.querySelectorAll('p.sa-note'), function (p) {
      if (p.textContent.length < 110 || p.closest('details,.sa-disc')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sa-more'; b.textContent = '看完整說明';
      function show() { p.classList.remove('cut'); b.remove(); }
      b.onclick = show; p.onclick = show; p.classList.add('cut'); p.parentNode.insertBefore(b, p.nextSibling);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
