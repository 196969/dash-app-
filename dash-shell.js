/* dash-shell.js · the DashRite standalone shell helpers (Item 577, 13 Dec 2026). First used by Dash Ascend; built for every app-*.html.
   window.DashShell gives a page: the light/dark switch (remembered in this browser), Jump to (Ctrl+K or Cmd+K), a toast, the
   "newer build is ready" bar, CSV and calendar (.ics) downloads, and a print report. It stores nothing but the theme choice and sends
   nothing anywhere. Every call is safe to make more than once. */
(function () {
  'use strict';
  var KEY = 'dash-theme';
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag); attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) { var v = attrs[k]; if (v == null) return; if (k === 'text') e.textContent = v; else if (k === 'class') e.className = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); });
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  // ---- theme
  function theme(set) {
    var root = document.documentElement;
    if (set === 'light' || set === 'dark') { root.setAttribute('data-theme', set); store(KEY, set); try { if (/(^|\.)dashriteadvisory\.com$/i.test(location.hostname)) document.cookie = KEY + '=' + set + '; Domain=.dashriteadvisory.com; Path=/; Max-Age=31536000; Secure; SameSite=Lax'; } catch (e) {} }
    else if (!root.getAttribute('data-theme')) { var ck = (document.cookie.match(/(?:^|; )dash-theme=(light|dark)/) || [])[1]; root.setAttribute('data-theme', (ck || store(KEY)) === 'light' ? 'light' : 'dark'); }   /* DashRite dark by default; Item 645: the choice follows you across the Dash apps */
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', root.getAttribute('data-theme') === 'dark' ? '#0D1526' : '#0D1625');
    return root.getAttribute('data-theme');
  }
  function themeButton() {
    var b = el('button', { type: 'button', 'class': 'dk-iconbtn', id: 'dkTheme' });
    function label() { var d = theme() === 'dark'; b.textContent = d ? 'Light mode' : 'Dark mode'; b.setAttribute('aria-pressed', d ? 'true' : 'false'); }
    b.addEventListener('click', function () { theme(theme() === 'dark' ? 'light' : 'dark'); label(); });
    label(); return b;
  }

  // ---- Jump to: a list of { label, hint, run } filtered as you type
  var palItems = function () { return []; };
  function openPalette() {
    if (document.querySelector('.dk-pal')) return;
    var back = el('div', { 'class': 'dk-pal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Jump to' });
    var box = el('div'); var input = el('input', { type: 'search', placeholder: 'Jump to a screen or a person', 'aria-label': 'Jump to' });
    var ul = el('ul', { role: 'listbox', 'aria-label': 'Matches' }); var shown = [], at = 0; var before = document.activeElement;
    function close() { back.remove(); document.removeEventListener('keydown', keys, true); if (before && before.focus) try { before.focus(); } catch (e) {} }
    function pick(i) { var it = shown[i]; close(); if (it) it.run(); }
    function draw() {
      var q = input.value.trim().toLowerCase(); shown = palItems().filter(function (i) { return !q || (i.label + ' ' + (i.hint || '')).toLowerCase().indexOf(q) !== -1; }).slice(0, 40);
      at = Math.min(at, Math.max(0, shown.length - 1)); while (ul.firstChild) ul.removeChild(ul.firstChild);
      if (!shown.length) ul.appendChild(el('li', { 'aria-disabled': 'true' }, ['Nothing matches. Try a screen name or a person.']));
      shown.forEach(function (it, i) { var li = el('li', { role: 'option', 'aria-selected': i === at ? 'true' : 'false', onclick: function () { pick(i); } }, [el('span', { text: it.label }), it.hint ? el('small', { text: it.hint }) : null]); ul.appendChild(li); });
    }
    function keys(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); at = Math.min(at + 1, shown.length - 1); draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(at - 1, 0); draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(at); }
    }
    input.addEventListener('input', function () { at = 0; draw(); });
    back.addEventListener('click', function (e) { if (e.target === back) close(); });
    box.appendChild(input); box.appendChild(ul); back.appendChild(box); document.body.appendChild(back);
    document.addEventListener('keydown', keys, true); draw(); input.focus();
  }
  function palette(getItems) {
    palItems = getItems || palItems;
    if (!window.__dkPalKeys) { window.__dkPalKeys = 1; document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); openPalette(); } }); }
    var b = el('button', { type: 'button', 'class': 'dk-iconbtn', id: 'dkJump', 'aria-keyshortcuts': 'Control+K' }, ['Jump to ', el('kbd', { text: 'Ctrl K' })]);
    b.addEventListener('click', openPalette); return b;
  }

  // ---- toast
  function toast(msg, action) {
    var old = document.querySelector('.dk-toast'); if (old) old.remove();
    var t = el('div', { 'class': 'dk-toast', role: 'status' }, [el('span', { text: msg })]);
    if (action) t.appendChild(el('button', { type: 'button', text: action.label, onclick: function () { t.remove(); action.run(); } }));
    document.body.appendChild(t); if (!action) setTimeout(function () { t.remove(); }, 4000); return t;
  }

  // ---- a newer build: sw.js posts { type: 'dash-updated' } once the page's own bytes have changed
  function updates(name) {
    try {
      if (!('serviceWorker' in navigator) || window.__dkUpd) return; window.__dkUpd = 1;
      navigator.serviceWorker.addEventListener('message', function (ev) {
        if (!ev.data || ev.data.type !== 'dash-updated' || document.getElementById('dk-upd')) return;
        var t = toast('A newer ' + (name || 'Dash') + ' is ready.', { label: 'Reload', run: function () { location.reload(); } }); t.id = 'dk-upd';
      });
      navigator.serviceWorker.ready.then(function (r) { if (r.active) r.active.postMessage({ type: 'dash-ask' }); }).catch(function () {});
    } catch (e) {}
  }

  // ---- downloads
  function save(name, text, type) { var a = el('a', { href: URL.createObjectURL(new Blob([text], { type: type })), download: name }); document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
  function cell(v) { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csv(name, rows) { save(name, '\ufeff' + rows.map(function (r) { return r.map(cell).join(','); }).join('\r\n'), 'text/csv;charset=utf-8'); }
  // events: [{ title, start: Date, minutes, rrule, description }] · floating local times, so each person's calendar keeps their own clock
  function ics(name, events, prodid) {
    function two(n) { return String(n).padStart(2, '0'); }
    function stamp(d) { return d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + 'T' + two(d.getHours()) + two(d.getMinutes()) + '00'; }
    function esc(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
    var now = new Date(), utc = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DashRite Advisory//' + (prodid || 'Dash') + '//EN', 'CALSCALE:GREGORIAN'];
    events.forEach(function (e, i) {
      var end = new Date(e.start.getTime() + (e.minutes || 15) * 60000);
      L.push('BEGIN:VEVENT', 'UID:' + utc + '-' + i + '@dashriteadvisory.com', 'DTSTAMP:' + utc, 'DTSTART:' + stamp(e.start), 'DTEND:' + stamp(end), 'SUMMARY:' + esc(e.title));
      if (e.rrule) L.push('RRULE:' + e.rrule); if (e.description) L.push('DESCRIPTION:' + esc(e.description));
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR'); save(name, L.join('\r\n') + '\r\n', 'text/calendar;charset=utf-8');
  }
  function print(title) { var t = document.title; if (title) document.title = title; window.print(); setTimeout(function () { document.title = t; }, 500); }


  // ---- Item 645: one sign-in across the Dash apps. On any *.dashriteadvisory.com address the sign-in is kept in cookies for the whole
  // domain (in pieces, Secure, SameSite=Lax), so Dash Ascend, Dash Raptor, Dash Books and Dash Publishing share it: open another app and
  // you are already signed in; sign out of one and you are signed out of all of them in this browser. Anywhere else (the GitHub address,
  // a test server) it returns nothing and the sign-in library keeps its own storage, as before.
  var DOM = /(^|\.)dashriteadvisory\.com$/i.test(location.hostname) ? '.dashriteadvisory.com' : null, PIECE = 3000;
  function jar() { var m = {}; (document.cookie || '').split('; ').forEach(function (x) { var i = x.indexOf('='); if (i > 0) m[x.slice(0, i)] = x.slice(i + 1); }); return m; }
  function put(k, v, age) { document.cookie = k + '=' + v + '; Domain=' + DOM + '; Path=/; Max-Age=' + age + '; Secure; SameSite=Lax'; }
  function cGet(k) { var m = jar(), n = +(m[k + '.n'] || 0), s = ''; if (!n) return null; for (var i = 0; i < n; i++) { if (m[k + '.' + i] == null) return null; s += m[k + '.' + i]; } try { return decodeURIComponent(s); } catch (e) { return null; } }
  function cDel(k) { var m = jar(), n = +(m[k + '.n'] || 0); for (var i = 0; i < Math.max(n, 8); i++) if (m[k + '.' + i] != null) put(k + '.' + i, '', 0); if (m[k + '.n'] != null) put(k + '.n', '', 0); }
  function cSet(k, v) { var e = encodeURIComponent(v), parts = []; for (var i = 0; i < e.length; i += PIECE) parts.push(e.slice(i, i + PIECE)); cDel(k); parts.forEach(function (p, i) { put(k + '.' + i, p, 2592000); }); put(k + '.n', String(parts.length), 2592000); }
  function authStorage() {
    if (!DOM) return undefined;
    return {
      getItem: function (k) { var v = cGet(k); if (v != null) return v; try { v = localStorage.getItem(k); if (v != null) { cSet(k, v); return v; } } catch (e) {} return null; },   /* a sign-in kept on this address before the shared one moves across */
      setItem: function (k, v) { cSet(k, v); try { localStorage.removeItem(k); } catch (e) {} try { var u = JSON.parse(v); if (u && u.user && u.user.email) rememberEmail(u.user.email); } catch (e) {} },
      removeItem: function (k) { cDel(k); try { localStorage.removeItem(k); } catch (e) {} }
    };
  }
  // Item 645: the sign-in form remembers your email (never the password). On the dashriteadvisory.com addresses it is one cookie for all
  // four apps, written whenever a sign-in is kept, and it stays after you sign out so the form shows it next time.
  var EK = 'dash-email';
  function rememberEmail(e) { e = String(e || '').trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return; if (DOM) put(EK, encodeURIComponent(e), 31536000); try { localStorage.setItem(EK, e); } catch (x) {} }
  function lastEmail() { var v = DOM ? jar()[EK] : null; if (v) { try { return decodeURIComponent(v); } catch (x) {} } try { return localStorage.getItem(EK) || ''; } catch (x) { return ''; } }

  // ---- Item 646: Files on a record (the Chair's ruling, 20 Dec 2026). Kept in the private dash-files bucket at
  // <company>/<product>/<kind>/<record id>/<time>-<name>; who may read, add and remove follows the record's own rules in the database.
  function fsize(n) { n = +n || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n >= 1024 ? Math.round(n / 1024) + ' KB' : n + ' bytes'; }
  function filesCard(o) {
    var head = el('h2', { style: 'margin:0 0 8px;font-size:15px', text: 'Files' }), list = el('div'), msg = el('div', { 'aria-live': 'polite' }), box = el('section', { 'class': 'c' }, [head, list, msg]);
    if (!o.client || !o.company || !o.client.storage) { list.appendChild(el('p', { 'class': 'small muted', text: o.client && o.company ? 'Files are not available here.' : 'Files are kept once you sign in; the sample keeps none.' })); return box; }
    var base = o.company + '/' + o.product + '/' + o.kind + '/' + o.id, bucket = o.client.storage.from('dash-files');
    function say(t) { msg.textContent = t || ''; }
    function load() {
      list.textContent = 'Reading\u2026';
      bucket.list(base, { limit: 100, sortBy: { column: 'name', order: 'asc' } }).then(function (r) {
        list.textContent = '';
        if (r.error) { list.appendChild(el('p', { 'class': 'small muted', text: /bucket|not found/i.test(r.error.message) ? 'Files switch on once the 035 database step is run.' : 'Files could not be read: ' + r.error.message })); return; }
        var fs = (r.data || []).filter(function (f) { return f && f.name && f.id !== null; });
        if (!fs.length) list.appendChild(el('p', { 'class': 'small muted', text: 'No files yet.' }));
        fs.forEach(function (f) {
          var shown = f.name.replace(/^\d+-/, ''), path = base + '/' + f.name;
          var open = el('button', { type: 'button', 'class': 'btn ghost small', text: 'Open', onclick: function () { bucket.createSignedUrl(path, 120).then(function (x) { if (x.error || !x.data) return say('Could not open it: ' + (x.error ? x.error.message : '')); window.open(x.data.signedUrl, '_blank', 'noopener'); }); } });
          var rm = o.canRemove ? el('button', { type: 'button', 'class': 'btn ghost small', text: 'Remove', onclick: function () { if (!confirm('Remove ' + shown + '? It cannot be undone.')) return; bucket.remove([path]).then(function (x) { if (x.error) say('Not removed: ' + x.error.message); else { toast('Removed.'); load(); } }); } }) : null;
          list.appendChild(el('div', { 'class': 'row', style: 'gap:8px;align-items:center;flex-wrap:nowrap;margin-bottom:6px' }, [el('span', { style: 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: shown, text: shown + ' \u00b7 ' + fsize(f.metadata && f.metadata.size) }), el('div', { style: 'flex:0 0 auto' }, [open]), rm ? el('div', { style: 'flex:0 0 auto' }, [rm]) : null]));
        });
      });
    }
    if (o.canWrite) {
      var input = el('input', { type: 'file', 'aria-label': 'Add a file', style: 'max-width:100%' });
      input.addEventListener('change', function () {
        var f = input.files && input.files[0]; if (!f) return;
        if (f.size > 10485760) { say('That file is over 10 MB; Dash keeps files up to 10 MB.'); input.value = ''; return; }
        var safe = f.name.replace(/[^A-Za-z0-9._ -]+/g, '').replace(/\s+/g, ' ').trim().slice(-120) || 'file';
        say('Adding ' + safe + '\u2026');
        bucket.upload(base + '/' + Date.now() + '-' + safe, f, { upsert: false, contentType: f.type || 'application/octet-stream' }).then(function (x) { input.value = ''; if (x.error) say('Not added: ' + x.error.message); else { say(''); toast('File added.'); load(); } });
      });
      box.insertBefore(el('div', { style: 'margin:0 0 10px' }, [el('label', { 'class': 'small muted', text: 'Add a file (up to 10 MB): ' }), input]), list);
    }
    load(); return box;
  }
  // ---- Item 648: Text alerts for Dash Ascend and Dash Publishing (the Chair's ruling, 20 Dec 2026). The number is kept in dash_sms through
  // dash_sms_get and dash_sms_set (the Ascend admin or the house owner only); dash-api texts once a day, about 9 AM Eastern, when something waits.
  function smsCard(o) {
    var box = el('section', { 'class': 'c' }, [el('h2', { style: 'margin:0 0 8px;font-size:15px', text: 'Text alerts' }), el('p', { 'class': 'small muted', text: 'One short text a day, about 9 AM Eastern, when ' + o.what + '. Nothing is texted when nothing is waiting.' })]);
    if (!o.client || !o.company) { box.appendChild(el('p', { 'class': 'small muted', text: 'Text alerts are kept once you sign in; the sample keeps none.' })); return box; }
    var msg = el('div', { 'aria-live': 'polite' }); function say(t) { msg.textContent = t || ''; }
    var ph = el('input', { type: 'tel', autocomplete: 'tel', placeholder: '(786) 972-1252', 'aria-label': 'Text this number', style: 'max-width:240px' });
    var on = el('input', { type: 'checkbox', 'aria-label': 'Text alerts on' }); on.checked = true;
    var save = el('button', { type: 'button', 'class': 'btn small', text: 'Save text alerts' }), test = el('button', { type: 'button', 'class': 'btn ghost small', text: 'Send me a test text' });
    save.addEventListener('click', function () {
      var d = ph.value.replace(/\D/g, '');
      if (d && !(d.length === 10 || (d.length === 11 && d[0] === '1'))) return say('Use a US number: ten digits.');
      save.disabled = true; say('Saving\u2026');
      o.client.rpc('dash_sms_set', { p_product: o.product, p_company: o.company, p_to: ph.value.trim() || null, p_on: on.checked }).then(function (r) {
        save.disabled = false; if (r.error) return say(/dash_sms_set|function/i.test(r.error.message) ? 'Text alerts switch on once the 036 database step is run.' : 'Not saved: ' + r.error.message);
        say(''); toast(r.data && on.checked ? 'Text alerts are on for ' + r.data + '.' : 'Text alerts are off.');
      });
    });
    test.addEventListener('click', function () {
      test.disabled = true; say('Sending\u2026');
      o.client.auth.getSession().then(function (r) {
        var tok = r && r.data && r.data.session && r.data.session.access_token; if (!tok) throw new Error('Sign in again first.');
        return fetch(o.api + '/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ channel: 'dash-sms-test', company: o.company, product: o.product }) }).then(function (x) { return x.json().catch(function () { return {}; }); });
      }).then(function (j) {
        test.disabled = false;
        if (j && j.ok) { say(''); toast('Test text sent.'); return; }
        var e = String((j && j.error) || '');
        say(/not_configured/.test(e) ? 'Text alerts switch on once the texting service is upgraded (the Chair\u2019s Twilio step).' : /no_number/.test(e) ? 'Save a number first.' : /owner_or_admin/.test(e) ? 'Only the admin or the owner sends a test text.' : 'Not sent: ' + (e || 'try again'));
      }, function (e) { test.disabled = false; say(e && e.message ? e.message : 'Not sent: try again'); });
    });
    o.client.rpc('dash_sms_get', { p_product: o.product, p_company: o.company }).then(function (r) {
      if (r.error) { save.disabled = true; test.disabled = true; return say(/dash_sms_get|function/i.test(r.error.message) ? 'Text alerts switch on once the 036 database step is run.' : r.error.message); }
      var d = (r.data && r.data[0]) || {}; ph.value = d.sms_to || ''; on.checked = d.sms_on !== false;
    });
    var lab = el('label', { style: 'display:flex;gap:10px;align-items:center' }, [on, document.createTextNode('Text alerts on')]);
    box.appendChild(el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;align-items:flex-end' }, [el('div', {}, [el('label', { 'class': 'small muted', text: 'Text this number ' }), ph]), lab]));
    box.appendChild(el('div', { style: 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap' }, [save, test]));
    box.appendChild(msg);
    return box;
  }
  function clearAuth() {
    try { Object.keys(localStorage).forEach(function (k) { if (/^sb-.*-auth-token/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
    if (DOM) Object.keys(jar()).forEach(function (k) { var b = k.replace(/\.(n|\d+)$/, ''); if (/^sb-.*-auth-token/.test(b)) cDel(b); });
  }

  // ---- Item 645: the Dash apps menu. Every standalone links to the others at their own addresses; with the shared sign-in above,
  // moving between them needs no new sign-in. Opens in the same tab, so the browser's Back returns.
  var APPS = [
    ['ascend', 'Dash Ascend', 'People and performance', 'https://ascend.dashriteadvisory.com/'],
    ['raptor', 'Dash Raptor', 'The CRM', 'https://raptor.dashriteadvisory.com/'],
    ['books', 'Dash Books', 'The books of record', 'https://books.dashriteadvisory.com/'],
    ['publishing', 'Dash Publishing', 'Dash Publishing LLC', 'https://publishing.dashriteadvisory.com/'],
    ['learn', 'Dash Learning and Development', 'Training, skills and required courses', 'https://learn.dashriteadvisory.com/'],   // Item 664
    ['mentor', 'Dash Mentorship', 'The mentoring program', 'https://mentorship.dashriteadvisory.com/'],
    ['growth', 'Dash Growth', 'Prospects, cadences and campaigns', 'https://growth.dashriteadvisory.com/'],   // Item 665
    ['legal', 'Dash Legal', 'Contracts, dates and counsel', 'https://legal.dashriteadvisory.com/']
  ];
  function appsMenu(current) {
    var wrap = el('div', { 'class': 'dk-apps' }), open = false;
    var b = el('button', { type: 'button', 'class': 'dk-iconbtn', 'aria-haspopup': 'true', 'aria-expanded': 'false', text: 'Dash apps' });
    var list = el('div', { 'class': 'dk-apps-menu', hidden: 'hidden', role: 'menu', 'aria-label': 'Dash apps' });
    APPS.forEach(function (a) {
      var here = a[0] === current;
      list.appendChild(el('a', { href: a[3], role: 'menuitem', 'aria-current': here ? 'page' : null, 'class': here ? 'here' : null }, [el('b', { text: a[1] }), el('span', { text: here ? 'You are here' : a[2] })]));
    });
    function set(v) { open = v; if (v) list.removeAttribute('hidden'); else list.setAttribute('hidden', 'hidden'); b.setAttribute('aria-expanded', v ? 'true' : 'false'); if (v) { var f = list.querySelector('a'); if (f) f.focus(); } }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!open); });
    list.addEventListener('keydown', function (e) { var it = [].slice.call(list.querySelectorAll('a')), i = it.indexOf(document.activeElement); if (e.key === 'Escape') { set(false); b.focus(); } else if (e.key === 'ArrowDown') { e.preventDefault(); it[(i + 1) % it.length].focus(); } else if (e.key === 'ArrowUp') { e.preventDefault(); it[(i - 1 + it.length) % it.length].focus(); } });
    document.addEventListener('click', function (e) { if (open && !wrap.contains(e.target)) set(false); });
    wrap.appendChild(b); wrap.appendChild(list);
    if (!document.getElementById('dkAppsCss')) document.head.appendChild(el('style', { id: 'dkAppsCss', text: '.dk-apps{position:relative;display:inline-block}.dk-apps-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:60;min-width:250px;background:var(--surface,#14213a);color:var(--ink,#eef3ff);border:1px solid var(--line,#2b3a5a);border-radius:12px;padding:6px;box-shadow:0 12px 30px rgba(0,0,0,.35)}.dk-apps-menu a{display:flex;flex-direction:column;gap:2px;padding:8px 10px;border-radius:8px;color:inherit;text-decoration:none}.dk-apps-menu a:hover,.dk-apps-menu a:focus{background:rgba(127,150,200,.18);outline:none}.dk-apps-menu a.here{box-shadow:inset 3px 0 0 #f5b301}.dk-apps-menu span{font-size:12px;opacity:.8}' }));
    return wrap;
  }
  function appsCard(current, mk) {   /* the same list as a block of links, for My account */
    return el('div', { 'class': 'dk-apps-list' }, APPS.map(function (a) { return el('p', {}, [el('a', { href: a[3] }, [a[1]]), document.createTextNode(a[0] === current ? ' · you are here' : ' · ' + a[2])]); }));
  }

  theme();
  window.DashShell = { theme: theme, themeButton: themeButton, palette: palette, openPalette: openPalette, toast: toast, updates: updates, csv: csv, ics: ics, print: print, authStorage: authStorage, clearAuth: clearAuth, appsMenu: appsMenu, appsCard: appsCard, apps: APPS, rememberEmail: rememberEmail, lastEmail: lastEmail, filesCard: filesCard, smsCard: smsCard, sharedSignIn: !!DOM, version: '665' };
})();
