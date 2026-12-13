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
    if (set === 'light' || set === 'dark') { root.setAttribute('data-theme', set); store(KEY, set); }
    else if (!root.getAttribute('data-theme')) root.setAttribute('data-theme', store(KEY) === 'light' ? 'light' : 'dark');   /* DashRite dark by default */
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

  theme();
  window.DashShell = { theme: theme, themeButton: themeButton, palette: palette, openPalette: openPalette, toast: toast, updates: updates, csv: csv, ics: ics, print: print, version: '578' };
})();
