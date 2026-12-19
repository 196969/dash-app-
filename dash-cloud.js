/* Dash firm account (Item 494, Pass S in Dash Raptor). Loaded by Dash Raptor at start. It asks dash-api whether accounts are switched on.
   Until they are, it shows nothing and Dash works exactly as before: the book stays in this browser.
   Once switched on: sign in by emailed link, create or pick the firm, move this browser's book into the firm (the browser copy is kept),
   and the book then saves to the firm's shared record in Supabase. Row-level security decides who can read and write; a stale write is
   refused by the database, so two people cannot overwrite each other unseen. This file never decides access on its own. */
(function () {
  var API = (window.DASH_API || 'https://dash-api-steel.vercel.app').replace(/\/$/, '');
  var SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.3/dist/umd/supabase.js';
  var ORG = 'dash.cloud.org', PREV = 'dash.cloud.prevBook';
  var host = null, client = null, org = null, timer = null, paused = false;

  function el(tag, attrs, text) { var e = document.createElement(tag); for (var k in (attrs || {})) { if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); } if (text != null) e.textContent = text; return e; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error('timeout')); }, ms); })]); }

  var ui = { btn: null, box: null, msg: null };
  function shell() {
    if (ui.btn) return;
    ui.btn = el('button', { type: 'button', id: 'drCloudBtn', 'aria-haspopup': 'dialog', style: 'position:fixed;left:12px;bottom:12px;z-index:8500;padding:6px 12px;border-radius:999px;border:1px solid #243b66;background:#111b30;color:#e9e9ed;font:12px Inter,system-ui,sans-serif;cursor:pointer;' }, 'Firm account');
    ui.btn.addEventListener('click', function () { ui.box.hidden = !ui.box.hidden; });
    ui.box = el('section', { role: 'dialog', 'aria-label': 'Firm account', style: 'position:fixed;left:12px;bottom:52px;z-index:8500;width:min(380px,calc(100vw - 24px));background:#16223c;color:#e9e9ed;border:1px solid #243b66;border-radius:12px;padding:14px 16px;font:13px/1.5 Inter,system-ui,sans-serif;box-shadow:0 18px 48px rgba(0,0,0,.45);text-wrap:pretty;' });
    ui.box.hidden = true; document.body.appendChild(ui.btn); document.body.appendChild(ui.box);
  }
  function paint(title, parts) {
    ui.box.innerHTML = ''; ui.box.appendChild(el('div', { style: 'font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.75;' }, 'Firm account'));
    ui.box.appendChild(el('div', { style: 'font-weight:600;font-size:15px;margin:2px 0 6px;' }, title)); parts.forEach(function (p) { ui.box.appendChild(p); });
    ui.msg = el('div', { role: 'status', style: 'margin-top:8px;min-height:1em;font-size:12.5px;opacity:.9;' }); ui.box.appendChild(ui.msg);
    var legal = el('div', { style: 'margin-top:6px;font-size:11.5px;opacity:.75;' }); legal.appendChild(el('a', { href: 'terms.html', style: 'color:#6fb4ff;' }, 'Terms')); legal.appendChild(document.createTextNode(' · ')); legal.appendChild(el('a', { href: 'privacy.html', style: 'color:#6fb4ff;' }, 'Privacy')); ui.box.appendChild(legal);
  }
  function note(t, bad) { if (ui.msg) { ui.msg.textContent = t; ui.msg.style.color = bad ? '#ff8a8a' : '#c3c6d4'; } }
  function button(label, fn, pri) { var b = el('button', { type: 'button', style: 'margin:6px 8px 0 0;padding:6px 12px;border-radius:8px;cursor:pointer;font:inherit;font-weight:600;border:1px solid ' + (pri ? '#e0304a' : '#243b66') + ';background:' + (pri ? 'linear-gradient(135deg,#c8102e,#e0304a)' : 'transparent') + ';color:#fff;' }, label); b.addEventListener('click', fn); return b; }

  function start(dash) {
    host = dash;
    withTimeout(fetch(API + '/api/public-config').then(function (r) { return r.json(); }), 6000).then(function (cfg) {
      if (!cfg || !cfg.accounts || !cfg.accounts.enabled) return;   // switched off: show nothing, change nothing
      return loadScript(SB_JS).then(function () {
        client = window.supabase.createClient(cfg.accounts.supabaseUrl, cfg.accounts.supabaseAnonKey, { auth: { persistSession: true, detectSessionInUrl: true } });
        shell(); return client.auth.getSession().then(function (res) { var s = res && res.data && res.data.session; return s ? signedIn(s) : signedOut(); });
      });
    }).catch(function () { /* backend unreachable: Dash keeps working in this browser */ });
  }

  function signedOut() {
    var lab = el('label', { style: 'display:block;font-size:12.5px;margin-top:6px;' }, 'Email');
    var inp = el('input', { type: 'email', autocomplete: 'email', placeholder: 'you@company.com', style: 'display:block;width:100%;box-sizing:border-box;margin-top:4px;background:#0d1526;color:#e9e9ed;border:1px solid #243b66;border-radius:8px;padding:7px 10px;font:inherit;' });
    lab.appendChild(inp);
    var go = button('Email me a sign-in link', function () {
      var email = (inp.value || '').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { note('Enter a valid email address.', true); return; }
      go.disabled = true; client.auth.signInWithOtp({ email: email, options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) { go.disabled = false; note(r && r.error ? 'Could not send the link: ' + r.error.message : 'Check your email for the sign-in link. It opens Dash signed in.', !!(r && r.error)); });
    }, true);
    paint('Sign in to share the book with your firm', [el('div', {}, 'Your book stays in this browser until you sign in and move it into your firm.'), lab, go]);
  }

  function signedIn(session) {
    var email = (session.user && session.user.email) || 'your account';
    return client.from('organisations').select('id,name').order('created_at').then(function (r) {
      if (r.error) { paint('Signed in as ' + email, [el('div', {}, 'Could not read your firms: ' + r.error.message)]); return; }
      var firms = r.data || []; var keep = ls(ORG); var pick = firms.find(function (f) { return f.id === keep; });
      if (pick) return openFirm(pick, email);
      var parts = [el('div', {}, firms.length ? 'Choose the firm whose book you work in.' : 'You are not in a firm yet. Create one, and you become its owner.')];
      firms.forEach(function (f) { parts.push(button(f.name, function () { ls(ORG, f.id); openFirm(f, email); })); });
      var name = el('input', { type: 'text', placeholder: 'Firm name', 'aria-label': 'Firm name', style: 'display:block;width:100%;box-sizing:border-box;margin-top:8px;background:#0d1526;color:#e9e9ed;border:1px solid #243b66;border-radius:8px;padding:7px 10px;font:inherit;' });
      parts.push(name); parts.push(button('Create the firm', function () { var n = (name.value || '').trim(); if (!n) { note('Name the firm first.', true); name.focus(); return; }
        client.from('organisations').insert({ name: n }).select('id,name').single().then(function (x) { if (x.error) { note('Could not create the firm: ' + x.error.message, true); return; } ls(ORG, x.data.id); openFirm(x.data, email); }); }, true));
      parts.push(button('Sign out', signOut)); paint('Signed in as ' + email, parts);
    });
  }

  /* Item 495 · the firm book is kept section by section (one row per top-level part of the book: invoices, deals, people ...),
     so two people editing different parts never stop each other; a stale write is refused only when the same part changed. */
  var rows = {}, sent = {};
  /* screen state is each person's own: which screen, tab, filter or search is open never goes to the firm */
  var LOCAL = /^(view|toast|modal|tbMore|qlClosed|payId|payAmount|contactId)$|^ask[A-Z]|^hdr[A-Z]|(Tab|Open|Sel|Search|Filter|Draft)$/;
  function shared(b) { var o = {}; Object.keys(b || {}).forEach(function (k) { if (!LOCAL.test(k)) o[k] = b[k]; }); return o; }
  function openFirm(f, email) {
    org = f; return client.from('entities').select('id,version,data,updated_at').eq('org_id', f.id).eq('kind', 'booksec').then(function (r) {
      if (r.error) { paint(f.name, [el('div', {}, 'Could not read the firm book: ' + r.error.message), button('Sign out', signOut)]); return; }
      rows = {}; (r.data || []).forEach(function (x) { if (x.data && x.data.key) rows[x.data.key] = x; }); var n = Object.keys(rows).length; var parts = [];
      if (!n) { parts.push(el('div', {}, 'The firm has no book yet. Move the book in this browser into the firm; this browser keeps its own copy.')); parts.push(button('Move this browser’s book into the firm', moveIn, true)); }
      else { var last = Object.keys(rows).map(function (k) { return rows[k].updated_at; }).sort().pop(); parts.push(el('div', {}, 'The firm book holds ' + n + ' parts, last saved ' + new Date(last).toLocaleString('en-US') + '.')); parts.push(button('Work in the firm book', loadFirm, true)); }
      parts.push(button('Switch firm', function () { ls(ORG, null); stop(); signedIn({ user: { email: email } }); })); parts.push(button('Sign out', signOut));
      paint(f.name, parts); ui.btn.textContent = 'Firm: ' + f.name;
    });
  }
  function book() { try { var s = host.getBook(); return shared(JSON.parse(JSON.stringify(s))); } catch (e) { return null; } }
  function moveIn() { var b = book(); if (!b) { note('The book could not be read.', true); return; }
    var ins = Object.keys(b).map(function (k) { return { org_id: org.id, kind: 'booksec', data: { key: k, value: b[k] } }; });
    client.from('entities').insert(ins).select('id,version,data,updated_at').then(function (x) {
      if (x.error) { note('Could not move the book: ' + x.error.message, true); return; } rows = {}; sent = {}; (x.data || []).forEach(function (r) { rows[r.data.key] = r; sent[r.data.key] = JSON.stringify(r.data.value); });
      autosave(); note('The book is in the firm, ' + Object.keys(rows).length + ' parts. Changes now save to it.'); host.flash('Book moved into ' + org.name); });
  }
  function loadFirm() { var cur = book(); if (cur) ls(PREV, JSON.stringify({ savedAt: new Date().toISOString(), state: cur }));
    var b = {}; try { var mine = JSON.parse(JSON.stringify(host.getBook())); Object.keys(mine).forEach(function (k) { if (LOCAL.test(k)) b[k] = mine[k]; }); } catch (e) {} sent = {}; Object.keys(rows).forEach(function (k) { if (LOCAL.test(k)) return; b[k] = rows[k].data.value; sent[k] = JSON.stringify(rows[k].data.value); });
    host.setBook(b); autosave(); note('Working in the firm book. This browser’s previous book is kept as a backup.'); host.flash('Firm book loaded — ' + org.name);
  }
  function autosave() { stop(); paused = false; timer = setInterval(function () {
      if (paused) return; var b = book(); if (!b) return;
      Object.keys(b).forEach(function (k) { var j = JSON.stringify(b[k]); if (j === sent[k]) return; sent[k] = j; var row = rows[k];
        var q = row ? client.from('entities').update({ data: { key: k, value: b[k] }, version: row.version }).eq('org_id', org.id).eq('id', row.id).select('id,version,data,updated_at').single()
                    : client.from('entities').insert({ org_id: org.id, kind: 'booksec', data: { key: k, value: b[k] } }).select('id,version,data,updated_at').single();
        q.then(function (x) {
          if (x.error) { delete sent[k]; if (/stale write/i.test(x.error.message || '')) { paused = true; note('Someone else saved "' + k + '" in the firm book. Saving is paused; work in the firm book again to pick up their change.', true); host.flash('Firm book changed elsewhere — saving paused'); } else note('Save failed — the book is still in this browser. ' + x.error.message, true); return; }
          rows[k] = x.data; note('Saved "' + k + '" to the firm, version ' + x.data.version + '.');
        });
      });
    }, 5000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function signOut() { stop(); client.auth.signOut().then(function () { ls(ORG, null); ui.btn.textContent = 'Firm account'; signedOut(); }); }

  window.DashCloud = { start: start };
})();
