(function () { /* Item 560 · the standalone reads the live book: a read-only strip from the Dash book in this browser, if there is one. Nothing here writes to the book. */
  if (typeof window === 'undefined' || document.getElementById('live560')) return;
  function money(n) { n = Number(n) || 0; return (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'); }
  function run() {
    var d = null, at = '';
    try { var raw = localStorage.getItem('dashrite.book.v8'); if (raw) { var j = JSON.parse(raw); d = j && j.data ? j.data : null; at = j && j.savedAt ? String(j.savedAt) : ''; } } catch (e) { d = null; }
    var el = document.createElement('div'); el.id = 'live560'; el.setAttribute('role', 'status');
    el.style.cssText = 'font:12.5px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;padding:8px 14px;margin:0;border-bottom:1px solid rgba(128,128,128,.35);background:rgba(128,128,128,.10);';
    if (!d) { el.textContent = 'Live book: Empty — no Dash book in this browser yet. Open Dash Raptor · A World-Class ERP Software Program to start one.'; }
    else {
      var inv = Array.isArray(d.invoices) ? d.invoices : []; var open = 0; inv.forEach(function (v) { var a = Number(v.total != null ? v.total : v.amount) || 0, r = Number(v.paidAmount || v.received || 0) || 0; if (String(v.status || '').toLowerCase() !== 'paid' && a - r > 0.005) open += a - r; });
      var x = (d.connectors && d.connectors.x473) || {}; var rules = x.rulebook && Array.isArray(x.rulebook.entries) ? x.rulebook.entries.length : 0;
      var clients = Array.isArray(d.contacts) ? d.contacts.length : 0;
      el.textContent = 'Live book, read-only: ' + clients + ' contact' + (clients === 1 ? '' : 's') + ' · ' + inv.length + ' invoice' + (inv.length === 1 ? '' : 's') + ', ' + money(open) + ' open · ' + rules + ' rule' + (rules === 1 ? '' : 's') + ' in the Rulebook' + (at ? ' · book saved ' + at.slice(0, 10) : '') + '. Your figures below still stay in this page.';
    }
    document.body.insertBefore(el, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
