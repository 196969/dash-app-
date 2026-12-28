/* Item 661 · the link between Dash Raptor, Dash Books, QuickBooks and Dash Brain (the Chair, 28 Dec 2026).
   Dash Raptor (this browser's book) and the Dash Books standalone keep the same expenses, invoices and payments:
   - an expense filed in Dash Raptor becomes a receipt in Dash Books; a receipt entered in Dash Books is posted in Dash Raptor;
   - an invoice raised in Dash Raptor, its status and its payments go to Dash Books; an invoice raised in Dash Books is counted and shown, not copied back;
   - Dash Books then copies to QuickBooks on its own rules, and Dash Brain reads one summary of all three.
   Every record carries the other side's id once it is linked, so nothing is made twice. A record that was changed on one side only is listed, never overwritten.
   Nothing is deleted, emailed or paid here. DashTie.plan is pure: no network, no clock but the one passed in. */
(function (root) {
  var MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function A(x) { return Array.isArray(x) ? x : []; }
  function cents(n) { var v = Number(String(n == null ? '' : n).replace(/[^0-9.\-]/g, '')); return isFinite(v) ? Math.round(v * 100) : 0; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function low(v) { return String(v == null ? '' : v).trim().toLowerCase(); }
  function money(c) { return (c < 0 ? '−' : '') + '$' + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  /* "25 Nov 2026", "25 Nov" or 2026-11-25 to 2026-11-25. With no year: the latest one not after today, or on or after `from` when given (a due date). */
  function iso(d, today, from) {
    var t = String(d || '').trim(), m = /^(\d{4})-(\d{2})-(\d{2})/.exec(t); if (m) return m[0];
    m = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?(?:,?\s+(\d{4}))?/.exec(t); var day, mon, yr;
    if (m) { day = +m[1]; mon = MON.indexOf(m[2].toLowerCase()); yr = m[3]; }
    else { m = /([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?/.exec(t); if (!m) return ''; day = +m[2]; mon = MON.indexOf(m[1].toLowerCase()); yr = m[3]; }
    if (mon < 0 || day < 1 || day > 31) return '';
    var mk = function (y) { return y + '-' + two(mon + 1) + '-' + two(day); }; if (yr) return mk(yr);
    var y = +String(from || today).slice(0, 4), x = mk(y); if (from) return x < from ? mk(y + 1) : x; return x > today ? mk(y - 1) : x;
  }
  var METHODS = { card: 'Card', ach: 'ACH', check: 'Check', cash: 'Cash' };
  function method(m) { var k = Object.keys(METHODS).filter(function (x) { return new RegExp('\\b' + x, 'i').test(String(m || '')); })[0]; return k ? METHODS[k] : 'Other'; }

  /* an expense is found again by its words, not only its place in the list: a new one may have gone in above it meanwhile */
  function key(e) { return [e.date, e.merchant, cents(e.amount)].join('|'); }

  /* book: Dash Raptor's state. K: Dash Books' records by kind, each { id, ...data }. h: { gl(category), fund(paid), income(invoice) } from Dash Raptor. */
  function plan(book, K, h, today) {
    var acc = A(K.account), byCode = {}, byId = {}; acc.forEach(function (a) { byCode[String(a.code)] = a.id; byId[a.id] = String(a.code); });
    var out = { markExp: [], addReceipt: [], postExp: [], markInv: [], addInvoice: [], setInvoice: [], addPayment: [], notes: [] };
    var note = function (t) { out.notes.push(t); };
    if (!acc.length) { note('Dash Books has no chart of accounts yet'); return out; }
    // ---- expenses and receipts
    var rec = A(K.receipt), used = {}, recById = {}; rec.forEach(function (r) { recById[r.id] = r; });
    var exps = A(book.expenses).map(function (e, i) { return { e: e, i: i }; }).filter(function (x) { return x.e && cents(x.e.amount); });
    exps.forEach(function (x) { var id = x.e.dbk; if (!id) return; used[id] = 1; var r = recById[id];
      if (!r) note('Removed in Dash Books, still in Dash Raptor: ' + x.e.merchant + ' ' + money(cents(x.e.amount)));
      else if (cents(r.amount) !== cents(x.e.amount)) note('Different amounts for ' + x.e.merchant + ': Dash Raptor ' + money(cents(x.e.amount)) + ', Dash Books ' + money(cents(r.amount))); });
    var free = rec.filter(function (r) { return !used[r.id]; });
    var take = function (test) { for (var i = 0; i < free.length; i++) if (test(free[i])) return free.splice(i, 1)[0]; return null; };
    var left = exps.filter(function (x) { return !x.e.dbk; }).map(function (x) { return { i: x.i, e: x.e, d: iso(x.e.date, today), c: cents(x.e.amount), gl: String(h.gl(x.e.category) || '') }; });
    // the same day, amount and account first, then the same day and amount: what both sides already hold is joined, not copied
    [function (x) { return function (r) { return r.date === x.d && cents(r.amount) === x.c && byId[r.category] === x.gl; }; }, function (x) { return function (r) { return r.date === x.d && cents(r.amount) === x.c; }; }].forEach(function (mk) {
      left = left.filter(function (x) { var r = take(mk(x)); if (r) { out.markExp.push({ i: x.i, k: key(x.e), id: r.id }); return false; } return true; }); });
    left.forEach(function (x) {
      var f = String(h.fund(x.e.paid) || ''), who = x.e.merchant + ' ' + money(x.c);
      if (!x.d) return note('No date Dash can read on the expense ' + who); if (!byCode[x.gl]) return note('No matching account in Dash Books for the expense ' + who + ' (' + (x.e.category || 'no category') + ')');
      if (!byCode[f]) return note('What paid for it is not on the chart in Dash Books: ' + who + ' (' + (x.e.paid || 'not recorded') + ')');
      out.addReceipt.push({ i: x.i, k: key(x.e), data: { date: x.d, vendor: String(x.e.merchant || 'Expense').slice(0, 200), amount: (x.c / 100).toFixed(2), category: byCode[x.gl], paidfrom: byCode[f], by: 'Dash Raptor', src: 'raptor', ref: String(x.e.receiptId || '') } });
    });
    free.forEach(function (r) {
      if (!cents(r.amount)) return; var g = byId[r.category], f = byId[r.paidfrom];
      if (r.src === 'raptor') return note('In Dash Books from Dash Raptor, no longer in Dash Raptor: ' + r.vendor + ' ' + money(cents(r.amount)));
      if (!g || !f) return note('A receipt in Dash Books needs ' + (!g ? 'a category' : 'what it was paid from') + ' before it reaches Dash Raptor: ' + r.vendor + ' ' + money(cents(r.amount)));
      out.postExp.push({ id: r.id, date: r.date, vendor: r.vendor, amount: cents(r.amount) / 100, gl: g, fund: f });
    });
    // ---- invoices, their status and their payments
    var inv = A(K.invoice), invById = {}, claimed = {}; inv.forEach(function (i) { invById[i.id] = i; });
    var pays = A((book.connectors || {}).payments), mine = A(book.invoices).filter(function (i) { return i && i.id && cents(i.amount) > 0; }), link = {};
    mine.forEach(function (i) { if (i.dbk) { link[i.id] = i.dbk; claimed[i.dbk] = 1; } });
    mine.forEach(function (i) {
      var b = invById[link[i.id]];
      if (!b && !i.dbk) { b = inv.filter(function (x) { return !claimed[x.id] && low(x.no) === low(i.id); })[0]; if (b) { if (cents(b.amount) !== cents(i.amount)) return note('Invoice ' + i.id + ' is in both with different amounts: ' + money(cents(i.amount)) + ' and ' + money(cents(b.amount))); claimed[b.id] = 1; link[i.id] = b.id; out.markInv.push({ no: i.id, id: b.id }); } }
      var own = pays.filter(function (p) { return p && String(p.invoice) === String(i.id); }), want = i.status === 'Void' ? 'Void' : i.status === 'Draft' ? 'Draft' : i.status === 'Paid' && !own.length ? 'Paid' : 'Sent';
      if (b) {
        if (cents(b.amount) !== cents(i.amount)) return note('Invoice ' + i.id + ': Dash Raptor ' + money(cents(i.amount)) + ', Dash Books ' + money(cents(b.amount)));
        var fully = own.reduce(function (t, p) { return t + cents(p.amount); }, 0) >= cents(i.amount); if (own.length && fully && want === 'Sent') want = 'Paid';
        var rank = { Draft: 0, Sent: 1, Paid: 2, Void: 3 }; if (rank[want] > rank[b.status || 'Draft']) out.setInvoice.push({ id: b.id, status: want, paid: want === 'Paid' ? iso(i.paidLong || (own[own.length - 1] || {}).date, today) : '', last: own.length > 0 });
        return;
      }
      if (i.dbk) return note('Invoice ' + i.id + ' was removed in Dash Books'); if (want === 'Void') return;
      var d = iso(i.issuedLong, today), a = byCode[String(h.income(i) || '')]; if (!d) return note('Invoice ' + i.id + ' has no issue date Dash can read');
      if (!a) note('Invoice ' + i.id + ' has no matching income account in Dash Books');
      var data = { no: String(i.id), customer: String(i.customer || ''), date: d, due: iso(i.due, today, d) || d, amount: (cents(i.amount) / 100).toFixed(2), currency: 'USD', income: a || '', status: want, description: String(i.work || ''), src: 'raptor' }; if (want === 'Paid') data.paid = iso(i.paidLong, today) || d;
      out.addInvoice.push({ no: i.id, data: data });
    });
    // a payment already there under the same invoice, day and amount is joined too
    var bp = A(K.payment), seen = {}; pays.forEach(function (p) { if (p && p.dbk) seen[p.dbk] = 1; });
    pays.forEach(function (p) { if (!p || p.dbk || !p.id || !(cents(p.amount) > 0)) return; var d = iso(p.date, today), to = link[p.invoice];
      var hit = to && bp.filter(function (x) { return !seen[x.id] && x.invoice === to && x.date === d && cents(x.amount) === cents(p.amount); })[0]; if (hit) seen[hit.id] = 1;
      out.addPayment.push({ pid: p.id, no: p.invoice, id: hit ? hit.id : '', data: { invoice: to || '', date: d || today, amount: (cents(p.amount) / 100).toFixed(2), method: method(p.method), src: 'raptor' } }); });
    return out;
  }
  function size(p) { return p.addReceipt.length + p.postExp.length + p.addInvoice.length + p.setInvoice.length + p.addPayment.filter(function (x) { return !x.id; }).length; }

  /* What Brain reads: Dash Books' own figures for the year, the QuickBooks queue, and QuickBooks' figures when they were read. */
  function summary(book, K, today, tot) {
    var y = today.slice(0, 4), inY = function (d) { return String(d || '').slice(0, 4) === y; }, type = {}, bank = {}; A(K.account).forEach(function (a) { type[a.id] = a.type; if (a.bank === true || a.bank === 'true' || a.bank === 'Yes') bank[a.id] = a.type; });
    var q = A(K.qbomirror), base = {}, n = { Waiting: 0, Mirrored: 0, Refused: 0, 'Not copied': 0 }; q.forEach(function (r) { n[r.status || 'Waiting'] = (n[r.status || 'Waiting'] || 0) + 1; if (r.baseline) base[r.item] = 1; });
    var ex = 0, inc = 0, led = 0, bal = {}, owed = 0; var add = function (a, c) { if (a) bal[a] = (bal[a] || 0) + c; };
    A(K.receipt).forEach(function (r) { var c = cents(r.amount); if (inY(r.date)) ex += c; if (r.paidfrom && r.category) add(r.paidfrom, -c); });
    A(K.bill).forEach(function (b) { if (inY(b.date)) ex += cents(b.amount); });
    var paid = {}; A(K.payment).forEach(function (p) { paid[p.invoice] = (paid[p.invoice] || 0) + cents(p.amount); });
    A(K.invoice).forEach(function (i) { if (i.status === 'Draft' || i.status === 'Void') return; if (inY(i.date)) inc += Math.round(cents(i.amount) * (i.currency && i.currency !== 'USD' ? Number(i.fx) || 0 : 1)); if (i.status === 'Sent') owed += cents(i.amount) - (paid[i.id] || 0); });
    A(K.journal).forEach(function (j) { var c = cents(j.debit) - cents(j.credit); add(j.account, c); if (!base[j.id] && inY(j.date)) { if (type[j.account] === 'Expense') led += c; } });
    A(K.statement).forEach(function (s) { add(s.bank, cents(s.amount)); });
    var cash = 0, cards = 0; Object.keys(bank).forEach(function (id) { if (bank[id] === 'Liability') cards -= bal[id] || 0; else cash += bal[id] || 0; });
    var kd = A(K.setting).filter(function (s) { return s.key === 'qbo' && s.year === y; })[0] || {}, rx = 0; A(book.expenses).forEach(function (e) { if (e && inY(iso(e.date, today))) rx += cents(e.amount); });
    var S = { year: y, expenses: ex / 100, income: inc / 100, net: (inc - ex) / 100, cash: cash / 100, cards: cards / 100, owed: owed / 100, raptor: rx / 100, waiting: n.Waiting, mirrored: n.Mirrored, refused: n.Refused, kept: n['Not copied'] };
    if (tot && tot.ok) { S.qbo = { income: tot.income, expenses: tot.expenses, net: tot.net, at: tot.at, known: cents(kd.known_diff) / 100, why: kd.why || '', off: (cents(tot.expenses) - ex - led - cents(kd.known_diff)) / 100, offIncome: (cents(tot.income) - inc) / 100 }; }
    return S;
  }

  // ---------------------------------------------------------------- the runner: the signed-in owner's own access, one write at a time
  var FIRM = 'DashRite Advisory LLC', KINDS = ['account', 'receipt', 'invoice', 'payment', 'bill', 'journal', 'statement', 'qbomirror', 'setting'];
  function today() { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); }
  function Runner(client, host, api, say) {
    var co = null, busy = false, timer = null, tot = null, totAt = 0, mirAt = 0, me = this; this.last = null;
    function load() {
      var page = function (from, got) { return client.from('dash_items').select('id,kind,data,version').eq('company', co).eq('product', 'books').in('kind', KINDS).order('created_at', { ascending: true }).range(from, from + 999).then(function (r) { if (r.error) throw r.error; got = got.concat(r.data || []); return (r.data || []).length === 1000 ? page(from + 1000, got) : got; }); };
      return page(0, []).then(function (l) { var K = {}; l.forEach(function (x) { (K[x.kind] = K[x.kind] || []).push(Object.assign({}, x.data, { id: x.id, __v: x.version })); }); return K; });
    }
    function add(K, kind, data) { return client.from('dash_items').insert({ company: co, product: 'books', kind: kind, data: data }).select('id,data,version').then(function (r) { if (r.error) throw r.error; var x = Object.assign({}, r.data[0].data, { id: r.data[0].id, __v: r.data[0].version }); (K[kind] = K[kind] || []).push(x); return x; }); }
    function save(K, kind, id, patch) { var x = (K[kind] || []).filter(function (r) { return r.id === id; })[0]; var d = Object.assign({}, x, patch); delete d.id; delete d.__v; return client.from('dash_items').update({ data: d, version: x.__v + 1 }).eq('company', co).eq('id', id).eq('version', x.__v).select('id').then(function (r) { if (r.error) throw r.error; if (!r.data || !r.data.length) throw new Error('changed there at the same moment; it is tried again on the next pass'); Object.assign(x, patch); x.__v++; }); }
    function each(list, f) { return list.reduce(function (p, x) { return p.then(function () { return f(x); }); }, Promise.resolve()); }
    function server(op) { return client.auth.getSession().then(function (r) { var t = r.data && r.data.session && r.data.session.access_token; if (!t) throw new Error('signed out'); return fetch(api + '/api/qbo/data', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify({ op: op, company: co, year: today().slice(0, 4) }) }).then(function (x) { return x.json(); }); }); }
    this.find = function () { return client.rpc('dash_my_products', {}).then(function (r) { if (r.error) throw r.error; var x = A(r.data).filter(function (c) { return c.company_name === FIRM && c.product === 'books' && /^(owner|admin|manager)$/.test(c.role); })[0]; co = x ? x.company : null; return !!co; }); };
    this.look = function () { return load().then(function (K) { return { K: K, p: plan(host.getBook(), K, host.tie, today()) }; }); };
    this.run = function () {
      if (busy || !co || (host.tie.ok && !host.tie.ok())) return Promise.resolve(null);   /* a tab holding an older book moves nothing */ busy = true; var bad = [], done = 0;
      var tryIt = function (f, what) { return Promise.resolve().then(f).then(function () { done++; }, function (e) { bad.push(what + ': ' + (e.message || e)); }); };
      return me.look().then(function (L) {
        var K = L.K, p = L.p; if (p.markExp.length || p.markInv.length) host.tie.mark({ exp: p.markExp, inv: p.markInv });
        return each(p.addReceipt, function (x) { return tryIt(function () { return add(K, 'receipt', x.data).then(function (r) { host.tie.mark({ exp: [{ i: x.i, k: x.k, id: r.id }] }); }); }, x.data.vendor); })
          .then(function () { return each(p.postExp, function (x) { return tryIt(function () { var no = host.tie.post(x); if (no) throw new Error(no); }, x.vendor); }); })
          .then(function () { return each(p.addInvoice, function (x) { return tryIt(function () { return add(K, 'invoice', x.data).then(function (r) { host.tie.mark({ inv: [{ no: x.no, id: r.id }] }); p.addPayment.forEach(function (y) { if (String(y.no) === String(x.no)) y.data.invoice = r.id; }); }); }, 'Invoice ' + x.no); }); })
          .then(function () { return each(p.addPayment, function (x) { if (x.id) { host.tie.mark({ pay: [{ pid: x.pid, id: x.id }] }); return; } if (!x.data.invoice) return; return tryIt(function () { return add(K, 'payment', x.data).then(function (r) { host.tie.mark({ pay: [{ pid: x.pid, id: r.id }] }); }); }, 'Payment on ' + x.no); }); })
          .then(function () { return each(p.setInvoice, function (x) { return tryIt(function () { return save(K, 'invoice', x.id, x.paid ? { status: x.status, paid: x.paid } : { status: x.status }); }, 'Invoice status'); }); })
          .then(function () { return done ? load() : K; })
          .then(function (K2) {   /* QuickBooks: copy what waits, then read its totals, each at a measured pace */
            var w = A(K2.qbomirror).some(function (r) { return (r.status || 'Waiting') === 'Waiting'; }), chain = Promise.resolve(), off = '';
            if (w && Date.now() - mirAt > 60000) { mirAt = Date.now(); chain = server('mirror').then(function (r) { if (r && r.connect) off = 'connect'; else if (r && r.ok) { totAt = 0; return load().then(function (K3) { K2 = K3; }); } else if (r && r.error) bad.push('QuickBooks: ' + r.error); }).catch(function (e) { bad.push('QuickBooks: ' + e.message); }); }
            return chain.then(function () { if (off || Date.now() - totAt < 1800000) return; totAt = Date.now(); return server('totals').then(function (t) { if (t && t.ok) tot = t; else if (t && t.connect) { off = 'connect'; tot = null; } else if (t && t.error) bad.push('QuickBooks: ' + t.error); }).catch(function () {}); }).then(function () {
              var after = plan(host.getBook(), K2, host.tie, today()), S = summary(host.getBook(), K2, today(), tot); S.notes = after.notes.concat(bad).slice(0, 12); S.noteCount = after.notes.length + bad.length; S.connected = !!tot; S.at = new Date().toISOString(); S.moved = done; me.last = S; host.tie.keep(S); return S; });
          });
      }).then(function (S) { busy = false; if (say) say(S, null); return S; }, function (e) { busy = false; if (say) say(null, e); return null; });
    };
    this.start = function () { me.stop(); me.run(); timer = setInterval(function () { if (typeof document === 'undefined' || !document.hidden) me.run(); }, 60000); };
    this.stop = function () { if (timer) clearInterval(timer); timer = null; };
  }
  var api = { plan: plan, summary: summary, iso: iso, size: size, key: key, Runner: Runner, money: money };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DashTie = api;
})(typeof window !== 'undefined' ? window : this);
