(function () { /* Item 560 · the Dash chart kit, one kit for the app, the standalones and the dashboards. Every chart gets a name and a summary for screen readers, keyboard focus, View as table (press T or Enter on a focused chart), CSV and PNG export, reduced motion and a 390px fit. Read-only. */
  if (typeof window === 'undefined' || window.DashChartKit) return;
  var NAME = 'Dash Raptor · A World-Class ERP Software Program';
  var css = '@media (prefers-reduced-motion: reduce){svg[data-ck560],svg[data-ck560] *{animation:none!important;transition:none!important}}svg[data-ck560]:focus{outline:2px solid #e0304a;outline-offset:3px}@media (max-width:420px){svg[data-ck560]{max-width:100%;height:auto}}#ck560pop{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px}#ck560pop .ck-b{background:#141821;color:#f3f1ec;border:1px solid #3a4150;border-radius:12px;max-width:720px;width:100%;max-height:86vh;overflow:auto;padding:16px;font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}#ck560pop table{border-collapse:collapse;width:100%;margin:10px 0}#ck560pop th,#ck560pop td{border-bottom:1px solid #3a4150;padding:6px 8px;text-align:left;vertical-align:top}#ck560pop button{font:inherit;font-size:13px;padding:6px 12px;margin:4px 8px 0 0;border-radius:8px;border:1px solid #5a6375;background:#232a36;color:#f3f1ec;cursor:pointer}#ck560pop .ck-m{font-size:12px;opacity:.85}';
  function addCss() { if (document.getElementById('ck560css')) return; var st = document.createElement('style'); st.id = 'ck560css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
  function near(svg) { var n = svg, k = 0; while (n && k < 8) { n = n.parentElement; k++; if (!n) break; var h = n.querySelector && n.querySelector('.card-kicker, h1, h2, h3, h4, .kicker, .t, .title'); if (h && h.textContent.trim()) return h.textContent.trim().slice(0, 90); } return ''; }
  function rows(svg) {
    var out = [], seen = {};
    Array.prototype.forEach.call(svg.querySelectorAll('title'), function (t) { var v = (t.textContent || '').trim(); if (v && t.parentNode !== svg && !seen[v]) { seen[v] = 1; var m = /^(.*?)\s*[:—–-]\s+(.*)$/.exec(v); out.push(m ? [m[1], m[2]] : [v, '']); } });
    if (out.length) return out;
    var tx = Array.prototype.map.call(svg.querySelectorAll('text'), function (t) { return (t.textContent || '').trim(); }).filter(Boolean);
    tx.forEach(function (v) { if (!seen[v]) { seen[v] = 1; out.push([v, '']); } });
    return out;
  }
  function label(svg) { var tt = svg.querySelector(':scope > title'); var nm = (tt && tt.textContent.trim()) || near(svg) || 'Chart'; var r = rows(svg); return nm + (r.length ? '. ' + r.length + ' labeled value' + (r.length === 1 ? '' : 's') : '') + '. Press T for the table and exports.'; }
  function tag() {
    try { Array.prototype.forEach.call(document.querySelectorAll('svg'), function (svg) {
      if (svg.getAttribute('data-ck560') || svg.closest('button, a, [aria-hidden="true"]')) return;
      var b = svg.getBoundingClientRect(); if (b.width < 80 || b.height < 40) return;
      svg.setAttribute('data-ck560', '1'); if (!svg.getAttribute('role')) svg.setAttribute('role', 'img');
      if (!svg.getAttribute('aria-label') && !svg.getAttribute('aria-labelledby')) svg.setAttribute('aria-label', label(svg));
      if (!svg.hasAttribute('tabindex') && !(svg.closest('main') && window.DashFin)) svg.setAttribute('tabindex', '0');   /* inside Dash, the app's own chart kit (Item 553) owns keyboard focus */
    }); } catch (e) {}
  }
  function csvOf(R, nm) { var q = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return ['Item,Value'].concat(R.map(function (r) { return q(r[0]) + ',' + q(r[1]); })).join('\n') + '\n'; }
  function dl(name, blob) { try { var u = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 400); } catch (e) {} }
  function png(svg, name) {
    try { var c = svg.cloneNode(true); var src = svg.querySelectorAll('*'), dst = c.querySelectorAll('*');
      for (var i = 0; i < src.length && i < 6000; i++) { var cs = getComputedStyle(src[i]); ['fill', 'stroke', 'stroke-width', 'opacity', 'font-size', 'font-family', 'font-weight'].forEach(function (p) { var v = cs.getPropertyValue(p); if (v) dst[i].style.setProperty(p, v); }); }
      var b = svg.getBoundingClientRect(); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', b.width); c.setAttribute('height', b.height);
      var img = new Image(); var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
      img.onload = function () { var k = 2, cv = document.createElement('canvas'); cv.width = b.width * k; cv.height = b.height * k; var x = cv.getContext('2d'); x.fillStyle = '#141821'; x.fillRect(0, 0, cv.width, cv.height); x.scale(k, k); x.drawImage(img, 0, 0); cv.toBlob(function (bl) { if (bl) dl(name, bl); }, 'image/png'); };
      img.src = url; } catch (e) {}
  }
  function open(svg) {
    var nm = (svg.getAttribute('aria-label') || 'Chart').replace(/\. Press T.*$/, ''); var R = rows(svg); var file = nm.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'chart';
    var pop = document.createElement('div'); pop.id = 'ck560pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', nm + ', as a table');
    var h = '<div class="ck-b"><div style="font-weight:600;font-size:15px">' + nm.replace(/</g, '&lt;') + '</div><div class="ck-m">' + NAME + ' · read from the chart on screen</div>';
    h += R.length ? '<table><thead><tr><th scope="col">Item</th><th scope="col">Value</th></tr></thead><tbody>' + R.map(function (r) { return '<tr><td>' + String(r[0]).replace(/</g, '&lt;') + '</td><td>' + String(r[1]).replace(/</g, '&lt;') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p>Empty — this chart carries no labeled values to list.</p>';
    h += '<button data-a="csv">Download CSV</button><button data-a="png">Download PNG</button><button data-a="x">Close</button></div>';
    pop.innerHTML = h; document.body.appendChild(pop); var back = document.activeElement;
    var close = function () { pop.remove(); try { (back || svg).focus(); } catch (e) {} };
    pop.addEventListener('click', function (e) { var a = e.target && e.target.getAttribute && e.target.getAttribute('data-a'); if (e.target === pop || a === 'x') close(); if (a === 'csv') dl(file + '.csv', new Blob([csvOf(R)], { type: 'text/csv' })); if (a === 'png') png(svg, file + '.png'); });
    pop.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); close(); } });
    var f = pop.querySelector('button'); if (f) f.focus();
  }
  function init() { addCss(); tag(); setInterval(tag, 1500); document.addEventListener('keydown', function (e) { var t = e.target; if (!t || !t.getAttribute || !t.getAttribute('data-ck560')) return; if (e.key === 't' || e.key === 'T' || e.key === 'Enter') { e.preventDefault(); open(t); } }); }
  window.DashChartKit = { tag: tag, open: open, rows: rows, name: NAME };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
