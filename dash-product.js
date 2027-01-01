/* dash-product.js · Item 586 (13 Dec 2026) · the engine every Dash customer product runs on (Master Standalone Build Brief, Revision 2).
   A product page is a thin shell that calls DashProduct.start(config). The engine carries the Standard (Item 577) and its additions:
   the rail and top bar, Needs you, Jump to (Ctrl+K), a page per record, reports with Empty and Blind as words, CSV export and import,
   the calendar file, Data & privacy with Download my records, the address holding the screen, resume where you left off, Refresh that
   stays, two-click remove, folded edit forms, https-only outside links in a new tab, no sideways scroll at 390 px, one company opens at
   once, the update bar; and Revision 2's Dash Core: one DashRite sign-in, the 14-day trial (no card), the product switcher, People,
   Plan (no price shown; Stripe's page shows it), support access off by default, getting started.
   Records live in dash-api supabase/014_dash_items.sql (one items table); the database decides access, never this page. The sample runs
   in this browser only, applies the same reading rules, and saves nothing. Built with DOM nodes and textContent only: no record is ever
   written into the page as HTML. Needs dash-shell.js (DashShell) and dash-theme.css. */
(function () {
  'use strict';
  var API = 'https://dash-api-steel.vercel.app';
  var SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.3/dist/umd/supabase.js';
  var ROLES = ['owner', 'admin', 'manager', 'member', 'guest'];
  var PRODUCTS = { crm: 'Dash Raptor', ascend: 'Dash Ascend', books: 'Dash Books', legal: 'Dash Legal', portal: 'Dash Client Portal', learn: 'Dash Learning and Development', mentor: 'Dash Mentorship' };
  var ORIGIN = function (p) { return p === 'mentor' ? 'https://mentorship.dashriteadvisory.com/' : p === 'ascend' ? 'https://ascend.dashriteadvisory.com/' : 'https://' + p + '.dashriteadvisory.com/'; };

  function el(tag, a, kids) {
    var e = document.createElement(tag);
    if (a) Object.keys(a).forEach(function (k) {
      var v = a[k]; if (v == null || v === false) return;
      if (k === 'cls') e.className = v; else if (k === 'text') e.textContent = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else if (k === 'value') e.value = v; else if (k === 'checked') e.checked = !!v; else e.setAttribute(k, v === true ? '' : v);
    });
    (kids == null ? [] : [].concat(kids)).forEach(function (c) { if (c == null || c === false) return; e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))); });
    return e;
  }
  function $(id) { return document.getElementById(id); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function addDays(iso, n) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
  function money(n) { n = Number(n) || 0; return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: Math.abs(n) % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function num(v) { var n = Number(String(v == null ? '' : v).replace(/[$,\s]/g, '')); return isFinite(n) ? n : 0; }
  function has(v) { return !(v == null || String(v).trim() === ''); }
  function uid() { return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }); }
  function safeUrl(u) { try { var x = new URL(String(u)); return x.protocol === 'https:' ? x.toString() : null; } catch (e) { return null; } }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }

  var cfg, S = { mode: 'loading', role: 'owner', company: null, companies: [], ent: null, me: { email: '', name: '' }, db: {}, rules: {}, members: [], client: null, ready: false, armed: null };

  /* ---------- records: one shape for sample and live ---------- */
  function kinds() { return Object.keys(cfg.kinds); }
  function rule(kind, what) { var r = S.rules[kind]; if (!r) return false; var i = { read: 0, write: 1, remove: 2 }[what]; return S.role === 'support' ? what === 'read' : r[i].indexOf(S.role) >= 0; }
  function live() { return S.mode === 'live'; }
  function canWrite(kind) { if (S.mode === 'lapsed') return false; return rule(kind, 'write'); }
  function canRemove(kind) { if (S.mode === 'lapsed') return false; return rule(kind, 'remove'); }
  function rows(kind) { if (!rule(kind, 'read')) return []; var all = S.db[kind] || []; if (S.role === 'guest') return all.filter(function (r) { return (r.share || []).indexOf(guestEmail()) >= 0; }); return all; }
  function guestEmail() { return S.mode === 'sample' ? (cfg.sampleGuest || 'client@sample.test') : S.me.email; }
  function find(kind, id) { return rows(kind).filter(function (r) { return r.id === id; })[0] || null; }
  function title(kind, r) { var k = cfg.kinds[kind]; if (!r) return 'Gone'; var t = k.title ? k.title(r, api) : (r.name || r.title || r.id); return has(t) ? String(t) : 'Untitled ' + k.label.toLowerCase(); }
  function load() {
    if (!live()) return Promise.resolve();
    return S.client.from('dash_items').select('id,kind,data,version,updated_at,updated_by').eq('company', S.company).eq('product', cfg.app).then(function (r) {
      if (r.error) throw r.error; var db = {}; kinds().forEach(function (k) { db[k] = []; });
      (r.data || []).forEach(function (x) { if (!db[x.kind]) return; db[x.kind].push(Object.assign({}, x.data, { id: x.id, __v: x.version, __at: x.updated_at, __by: x.updated_by })); });
      S.db = db;
    });
  }
  function clean(r) { var o = {}; Object.keys(r).forEach(function (k) { if (k.slice(0, 2) !== '__' && k !== 'id') o[k] = r[k]; }); return o; }
  function add(kind, data) {
    if (!canWrite(kind)) return Promise.reject(new Error('Your role cannot add ' + cfg.kinds[kind].plural.toLowerCase()));
    if (S.role === 'guest') data = Object.assign({}, data, { share: [guestEmail()] });
    if (!live()) { var r = Object.assign({}, data, { id: uid(), __v: 1, __at: new Date().toISOString(), __by: S.me.email }); (S.db[kind] = S.db[kind] || []).push(r); return Promise.resolve(r); }
    return S.client.from('dash_items').insert({ company: S.company, product: cfg.app, kind: kind, data: clean(data) }).select('id,version').then(function (x) { if (x.error) throw x.error; return load().then(function () { return find(kind, x.data[0].id); }); });
  }
  function save(kind, r, patch) {
    if (!canWrite(kind)) return Promise.reject(new Error('Your role cannot change this record'));
    var next = Object.assign(clean(r), patch);
    if (!live()) { Object.assign(r, patch, { __v: (r.__v || 1) + 1, __at: new Date().toISOString(), __by: S.me.email }); return Promise.resolve(r); }
    return S.client.from('dash_items').update({ data: next, version: (r.__v || 1) + 1 }).eq('company', S.company).eq('id', r.id).eq('version', r.__v).select('id').then(function (x) {
      if (x.error) throw x.error; if (!x.data || !x.data.length) throw new Error('Someone changed this record first. Refresh and try again.'); return load();
    });
  }
  function remove(kind, r) {
    if (!canRemove(kind)) return Promise.reject(new Error('Your role cannot remove this record'));
    if (!live()) { S.db[kind] = (S.db[kind] || []).filter(function (x) { return x.id !== r.id; }); return Promise.resolve(); }
    return S.client.from('dash_items').delete().eq('company', S.company).eq('id', r.id).select('id').then(function (x) { if (x.error) throw x.error; if (!x.data || !x.data.length) throw new Error('Not removed: your role cannot remove this record'); return load(); });
  }
  var api = { can: function (k, w) { return w === 'write' ? canWrite(k) : w === 'remove' ? canRemove(k) : rule(k, w || 'read'); }, rows: rows, find: find, title: title, today: today, addDays: addDays, daysBetween: daysBetween, money: money, num: num, has: has, el: el, role: function () { return S.role; }, me: function () { return S.me; }, go: go, add: add, save: save, refresh: refresh, cfg: function () { return cfg; }, live: live, company: function () { return S.company; }, rpc: function (fn, args) { return live() ? rpc(fn, args) : Promise.reject(new Error('Sign in to your company to use this.')); }, server: function (path, body) { return live() ? server(path, body) : Promise.reject(new Error('Sign in to your company to use this.')); }, api: API };

  /* ---------- reading figures: Empty and Blind are words ---------- */
  function figureNode(f) {
    var v = f.state ? el('div', { cls: 'stat', text: f.state }) : el('div', { cls: 'stat', text: f.value });
    return el('div', { cls: 'c tile' }, [el('div', { cls: 'muted', text: f.label }), v, f.state || f.note ? el('div', { cls: 'muted', text: f.why || f.note }) : null, f.go ? el('button', { cls: 'linkbtn', text: 'Open', onclick: function () { go(f.go); } }) : null]);
  }

  /* ---------- the page ---------- */
  function shell() {
    document.title = cfg.name + ' · Dash';
    var root = $('dashApp'); root.textContent = '';
    root.appendChild(el('a', { cls: 'sr', href: '#main', text: 'Skip to content', onclick: function (e) { e.preventDefault(); $('main').focus(); } }));
    var rail = el('aside', { cls: 'dk-rail' }, [
      el('div', { cls: 'dk-brand' }, [el('img', { src: cfg.icon || 'icons/dash-mono-192.png', alt: '', width: 40, height: 40 }), el('div', null, [el('b', { text: cfg.name }), el('span', { id: 'railCo', text: '' })])]),
      el('nav', { id: 'nav', 'aria-label': cfg.name + ' sections' }),
      el('div', { cls: 'dk-railfoot' }, [el('b', { text: 'DashRite Advisory LLC' }), el('br'), 'Your records stay yours and leave in full.'])
    ]);
    var body = el('div', { cls: 'dk-body' }, [
      el('header', { cls: 'dk-top' }, [el('div', { cls: 'dk-title' }, [el('h1', { id: 'pageTitle', text: cfg.name }), el('small', { id: 'pageSub', text: cfg.tagline || '' })]), el('div', { cls: 'dk-tools', id: 'tools' }), el('div', { cls: 'who', id: 'who' })]),
      el('div', { id: 'bar' }), el('div', { id: 'demoNote' }),
      el('main', { id: 'main', cls: 'dk-content', tabindex: '-1' }),
      el('footer', { cls: 'dk-foot', text: cfg.name + ' · part of the Dash family by DashRite Advisory LLC. ' + (cfg.footnote || '') })
    ]);
    root.appendChild(el('div', { cls: 'dk-app' }, [rail, body]));
    var t = $('tools');
    t.appendChild(el('button', { cls: 'dk-iconbtn', type: 'button', onclick: function () { DashShell.openPalette(); } }, ['Jump to ', el('kbd', { text: 'Ctrl K' })]));
    t.appendChild(el('button', { cls: 'dk-iconbtn', type: 'button', id: 'refreshBtn', text: 'Refresh', onclick: function () { refresh(true); } }));
    t.appendChild(el('button', { cls: 'dk-iconbtn', type: 'button', text: 'Print', onclick: function () { DashShell.print(cfg.name + ' · ' + ($('pageTitle').textContent || '')); } }));
    t.appendChild(DashShell.themeButton());
    DashShell.palette(jumpItems);
    if (DashShell.updates) try { DashShell.updates(cfg.name); } catch (e) {}
  }
  function screens() {
    var base = cfg.screens, out = {};
    Object.keys(base).forEach(function (k) { out[k] = base[k]; });
    out.today = out.today || { title: 'Today', sub: 'What needs you, and the figures that matter.', view: viewToday };
    out.people = { title: 'People', sub: 'Who can open ' + cfg.name + ' for this company, and what each role may do.', view: viewPeople };
    out.plan = { title: 'Plan', sub: 'Your trial and your subscription. Prices are shown on the secure Stripe page.', view: viewPlan };
    out.privacy = { title: 'Data & privacy', sub: 'What is kept, who reads what, and your records in full.', view: viewPrivacy };
    out.help = { title: 'How it works', sub: 'Every screen in a sentence or two.', view: viewHelp };
    if (linkRules().length) out.links = { title: 'Connected apps', sub: 'What Dash carries between this app and the rest of the Dash family, and the log of each draft it made.', roles: ['owner', 'admin', 'manager'], view: viewLinks };   /* Item 598 */
    return out;
  }
  function railGroups() { return cfg.rail.concat([['Account', ['people', 'plan'].concat(linkRules().length ? ['links'] : []).concat(['privacy', 'help'])]]); }
  /* Item 598 · automatic links between the apps: drafts only, logged, switchable by the owner or an admin (supabase/022) */
  var APPN = { growth: 'Dash Growth', crm: 'Dash Raptor', books: 'Dash Books', portal: 'Dash Client Portal', learn: 'Dash Learning and Development', ascend: 'Dash Ascend', legal: 'Dash Legal', mentor: 'Dash Mentorship' };
  var LINKS = { growth_to_crm: ['growth', 'crm', 'A target account marked Handed to Dash Raptor becomes a CRM company, with a contact for each prospect free to contact. Anyone on the do-not-contact list is left out.'],
    crm_won_to_books: ['crm', 'books', 'A deal marked Won drafts an invoice in Dash Books for its value. You review and send it.'],
    crm_won_to_portal: ['crm', 'portal', 'A deal marked Won adds the client to the Client Portal, marked Onboarding.'],
    books_to_portal: ['books', 'portal', 'An invoice marked Sent is shared in the Client Portal with the client of the same name; marked Paid, it reads Paid there too.'],
    learn_to_ascend: ['learn', 'ascend', 'A course completion goes on the person’s Dash Ascend record.'],
    ascend_to_books: ['ascend', 'books', 'Time off approved in Dash Ascend becomes paid time off hours on a Books timesheet for the pay period you set.'],
    crm_staffing_to_legal: ['crm', 'legal', 'People needed on signed work become a line on the workforce plan in Dash Legal, with the state read against its compliance lines.'],
    legal_workforce_to_ascend: ['legal', 'ascend', 'A workforce line marked Open the role in Ascend becomes an open role in Dash Ascend hiring.'],
    growth_applicant_to_ascend: ['growth', 'ascend', 'An applicant from a recruiting campaign marked Send to hiring joins the matching open role in Dash Ascend.'],
    ascend_hire_onboard: ['ascend', 'learn', 'An applicant marked Hired gets onboarding training in Learning and Development and, when you hold Mentorship, a buddy request.'],
    ascend_hire_books: ['ascend', 'books', 'An applicant marked Hired is added to Books payroll with no rate; you set the pay.'],
    ascend_start_to_legal: ['ascend', 'legal', 'Onboarding started in a state runs a legal gate check: Cleared only when that state’s employer lines are verified, otherwise Needs counsel.'],
    ascend_review_to_learn: ['ascend', 'learn', 'A signed annual review’s development plan becomes a development path.'],
    ascend_promo_to_books: ['ascend', 'books', 'An approved promotion becomes a pay change in Dash Books waiting for the owner.'],
    ascend_risk_to_legal: ['ascend', 'legal', 'A stay interview rating someone a high flight risk opens a succession line in Dash Legal.'],
    ascend_exit_to_books: ['ascend', 'books', 'An offboarding becomes a final-pay line in Dash Books, timed by the work state’s line in Dash Legal.'],
    legal_policy_to_ascend: ['legal', 'ascend', 'A policy published in Dash Legal becomes an HR date in Ascend to collect acknowledgments.'],
    legal_req_to_gate: ['legal', 'legal', 'A changed state requirement opens a gate check so everything that relies on it is looked at again.'],
    legal_privacy_to_growth: ['legal', 'growth', 'A Stop contacting me privacy request goes on the Dash Growth do-not-contact list.'],
    portal_advisory_to_crm: ['portal', 'crm', 'An HR advisory request in the Client Portal becomes a task in Dash Raptor.'] };
  function linkRules() { return Object.keys(LINKS).filter(function (k) { return LINKS[k][0] === cfg.app || LINKS[k][1] === cfg.app; }); }
  function viewLinks(m) {
    var mine = linkRules();
    m.appendChild(el('p', { cls: 'lead', text: 'Dash writes a draft into another app only when your company holds that app. Nothing is sent, posted, filed or paid; every draft says where it came from, and the owner or an admin can switch each link off.' }));
    function table(state, log) {
      var canSet = live() && (S.role === 'owner' || S.role === 'admin');
      m.appendChild(el('div', { cls: 'tw' }, el('table', null, [el('thead', null, el('tr', null, ['From', 'To', 'What it does', 'State', ''].map(function (h) { return el('th', { text: h }); }))),
        el('tbody', null, mine.map(function (k) { var on = state[k] !== false; return el('tr', null, [el('td', { text: APPN[LINKS[k][0]] }), el('td', { text: APPN[LINKS[k][1]] }), el('td', { text: LINKS[k][2] }), el('td', { text: on ? 'On' : 'Off' }),
          el('td', null, canSet ? el('button', { cls: 'btn ghost small', type: 'button', text: on ? 'Switch off' : 'Switch on', onclick: function () { rpc('dash_link_set', { c: S.company, r: k, turn_on: !on }).then(function () { DashShell.toast('Link switched ' + (on ? 'off' : 'on')); render(); }).catch(function (e) { DashShell.toast(e.message); }); } }) : null)]); }))])));
      var L = (log || []).filter(function (x) { return mine.indexOf(x.rule) >= 0; }).slice(0, 25);
      m.appendChild(el('h3', { text: 'The last drafts and notes' }));
      m.appendChild(L.length ? el('ul', null, L.map(function (x) { return el('li', { text: String(x.at || '').slice(0, 10) + ' · ' + x.note }); })) : el('p', { cls: 'muted', text: live() ? 'Empty: no link has run yet.' : 'In the sample nothing is carried between apps; with your company signed in, each draft is listed here.' }));
    }
    if (!live()) return table({}, []);
    rpc('dash_links_read', { c: S.company }).then(function (d) { var st = {}; (d && d.rules || []).forEach(function (x) { st[x.rule] = x.on; }); table(st, d && d.log); }).catch(function (e) { m.appendChild(el('p', { cls: 'muted', text: 'The links could not be read: ' + e.message })); });
  }
  function server(path, body) { return S.client.auth.getSession().then(function (r) { var tok = r.data && r.data.session && r.data.session.access_token; if (!tok) throw new Error('Sign in again first'); return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(body || {}) }).then(function (x) { return x.json().then(function (j) { if (!x.ok || !j.ok) throw new Error(j.error === 'not_configured' ? 'Not switched on yet: the Chair sets ' + (j.what || 'the keys') + ' first' : (j.error || 'The server did not answer')); return j; }); }); }); }
  function needsList() { try { return (cfg.needs ? cfg.needs(api) : []).filter(Boolean); } catch (e) { return [{ t: 'Needs you could not be worked out: ' + e.message, go: 'help' }]; } }
  function drawNav(cur) {
    var nav = $('nav'); nav.textContent = ''; var SC = screens(), need = needsList().length;
    railGroups().forEach(function (g) {
      var vis = g[1].filter(function (id) { var s = SC[id]; return s && (!s.kind || rule(s.kind, 'read')) && (!s.roles || s.roles.indexOf(S.role) >= 0); });
      if (!vis.length) return; nav.appendChild(el('div', { cls: 'dk-group', text: g[0] }));
      vis.forEach(function (id) { var b = el('button', { type: 'button', 'aria-current': id === cur ? 'page' : null, onclick: function () { go(id); } }, [SC[id].title, id === 'today' && need ? el('span', { cls: 'dk-count', text: String(need) }) : null]); nav.appendChild(b); });
    });
  }
  function drawWho() {
    var w = $('who'); w.textContent = '';
    if (S.mode === 'signin') return;
    if (S.companies.length) {
      var mine = {}; S.companies.forEach(function (r) { if (r.company === S.company) mine[r.product] = r; });
      var others = Object.keys(mine).filter(function (p) { return p !== cfg.app; });
      if (others.length) { var sel = el('select', { 'aria-label': 'Open another Dash product', onchange: function () { if (sel.value) location.href = ORIGIN(sel.value) + '#company/' + S.company; } }, [el('option', { value: '', text: 'Switch product' })].concat(others.map(function (p) { return el('option', { value: p, text: PRODUCTS[p] + (mine[p].status === 'lapsed' ? ' (trial ended)' : '') }); }))); w.appendChild(sel); }
    }
    w.appendChild(el('div', { cls: 'me' }, [el('div', null, [el('b', { text: S.me.name || S.me.email || 'Sample' }), el('span', { text: S.role === 'support' ? 'DashRite support (read only)' : cap(S.role) })])]));
    if (live()) w.appendChild(el('button', { cls: 'btn ghost small', type: 'button', text: 'Sign out', onclick: function () { S.client.auth.signOut().then(function () { store(placeKey(), null); location.hash = ''; location.reload(); }); } }));
  }
  function drawDemo() {
    var d = $('demoNote'); d.textContent = '';
    if (S.mode === 'sample') {
      var sel = el('select', { 'aria-label': 'See the sample as', onchange: function () { S.role = sel.value; render(); } }, ROLES.map(function (r) { return el('option', { value: r, text: cap(r), selected: r === S.role ? true : null }); }));
      d.appendChild(el('div', { cls: 'demo' }, ['Sample company: nothing here is saved, and nothing leaves this browser. See it as ', sel, ' (the same reading rules as the database). ', S.client ? el('button', { cls: 'btn small', type: 'button', text: 'Sign in or start your free trial', onclick: function () { S.mode = 'signin'; render(); } }) : null]));
    } else if (S.mode === 'lapsed') {
      d.appendChild(el('div', { cls: 'note err' }, ['The trial has ended, so ' + cfg.name + ' is read only. Everything is still here to read and download. ', el('button', { cls: 'btn small', type: 'button', text: 'Choose a plan', onclick: function () { go('plan'); } })]));
    } else if (S.ent && S.ent.status === 'trial') {
      var left = daysBetween(today(), S.ent.trial_ends);
      d.appendChild(el('div', { cls: 'demo' }, ['Free trial: ' + left + ' day' + (left === 1 ? '' : 's') + ' left. ', el('button', { cls: 'linkbtn', type: 'button', text: 'See the plans', onclick: function () { go('plan'); } })]));
    }
  }

  /* ---------- address: the screen lives in the address; resume where you left off ---------- */
  function placeKey() { return 'dash-' + cfg.app + '-place-' + (S.company || 'sample'); }
  function parse(h) {
    h = String(h || '').replace(/^#/, ''); var p = h.split('/');
    if (p[0] === 'rec' && cfg.kinds[p[1]] && /^[0-9a-f-]{8,40}$/.test(p[2] || '')) return { rec: p[1], id: p[2] };
    if (p[0] === 'company') return null;
    return screens()[p[0]] ? { screen: p[0] } : null;
  }
  function go(where) {
    var h = typeof where === 'string' ? where : 'rec/' + where.kind + '/' + where.id;
    if (location.hash.slice(1) === h) render(); else location.hash = h;
  }
  function current() {
    var here = parse(location.hash);
    if (here && here.rec && !find(here.rec, here.id)) here = { screen: cfg.kinds[here.rec].screen || 'today' };
    if (here && here.screen) { var s = screens()[here.screen]; if (s.kind && !rule(s.kind, 'read')) here = null; }
    if (!here) { var kept = parse('#' + (store(placeKey()) || '')); if (kept && kept.rec && !find(kept.rec, kept.id)) kept = null; if (kept && kept.screen) { var s2 = screens()[kept.screen]; if (s2.kind && !rule(s2.kind, 'read')) kept = null; } here = kept || { screen: 'today' }; }
    return here;
  }

  /* ---------- render ---------- */
  function render() {
    var m = $('main'); if (!m) return; m.textContent = ''; S.armed = null;
    drawWho(); drawDemo();
    if (S.mode === 'signin') { drawNav(''); $('pageTitle').textContent = cfg.name; $('pageSub').textContent = cfg.tagline || ''; viewSignin(m); return; }
    if (S.mode === 'pick') { drawNav(''); $('pageTitle').textContent = 'Choose a company'; $('pageSub').textContent = ''; viewPick(m); return; }
    var here = current(), h = here.rec ? 'rec/' + here.rec + '/' + here.id : here.screen;
    store(placeKey(), h);
    if (here.rec) { drawNav(cfg.kinds[here.rec].screen); viewRecord(m, here.rec, here.id); }
    else { var s = screens()[here.screen]; drawNav(here.screen); $('pageTitle').textContent = s.title; $('pageSub').textContent = s.sub || ''; (s.view || viewList)(m, s, api); }
    $('railCo').textContent = companyName();
    try { m.focus({ preventScroll: true }); } catch (e) {}
  }
  function companyName() { if (S.mode === 'sample') return cfg.sampleCompany || 'Sample company'; var r = S.companies.filter(function (x) { return x.company === S.company; })[0]; return r ? r.company_name : ''; }

  function viewToday(m) {
    var n = needsList();
    m.appendChild(el('h2', { text: 'Needs you' }));
    var box = el('div', { cls: 'c needs' });
    if (!n.length) box.appendChild(el('div', { cls: 'muted', text: 'Nothing needs you right now.' }));
    n.forEach(function (x) { box.appendChild(el('button', { type: 'button', onclick: function () { go(x.go); } }, [el('span', { cls: 'mark' + (x.soft ? ' soft' : '') }), el('span', { cls: 't', text: x.t }), el('span', { cls: 'go', text: 'Open' })])); });
    m.appendChild(box);
    var figs = []; try { figs = cfg.figures ? cfg.figures(api) : []; } catch (e) { figs = [{ label: 'Figures', state: 'Blind', why: e.message }]; }
    if (figs.length) { m.appendChild(el('h2', { text: 'The figures' })); var g = el('div', { cls: 'g4' }); figs.forEach(function (f) { g.appendChild(figureNode(f)); }); m.appendChild(g); }
    if (cfg.start && cfg.start.length) {
      var done = cfg.start.filter(function (s) { try { return s.done(api); } catch (e) { return false; } }).length;
      if (done < cfg.start.length) {
        m.appendChild(el('h2', { text: 'Getting started (' + done + ' of ' + cfg.start.length + ')' }));
        var ch = el('div', { cls: 'c' }); cfg.start.forEach(function (s) { var ok = false; try { ok = s.done(api); } catch (e) {} ch.appendChild(el('div', { cls: 'check' }, [el('span', { cls: 'dot' + (ok ? ' done' : '') }), el('button', { cls: 'linkbtn', type: 'button', text: s.t, onclick: function () { go(s.go); } })])); });
        m.appendChild(ch);
      }
    }
    if (cfg.todayExtra) cfg.todayExtra(m, api);
  }

  function fieldInput(f, v) {
    var id = 'f-' + f.k + '-' + Math.random().toString(36).slice(2, 7), inp;
    if (f.type === 'select') inp = el('select', { id: id, name: f.k }, [el('option', { value: '', text: '—' })].concat(f.opts.map(function (o) { return el('option', { value: o, text: o, selected: o === v ? true : null }); })));
    else if (f.type === 'ref') inp = el('select', { id: id, name: f.k }, [el('option', { value: '', text: '—' })].concat(rows(f.to).map(function (r) { return el('option', { value: r.id, text: title(f.to, r), selected: r.id === v ? true : null }); })));
    else if (f.type === 'text' && f.long) inp = el('textarea', { id: id, name: f.k, rows: 3, value: v || '' });
    else if (f.type === 'check') inp = el('input', { id: id, name: f.k, type: 'checkbox', checked: v === true || v === 'true' });
    else if (f.type === 'emails') inp = el('input', { id: id, name: f.k, type: 'text', value: [].concat(v || []).join(', '), maxlength: 2000, placeholder: 'name@company.com, another@company.com' });
    else inp = el('input', { id: id, name: f.k, type: f.type === 'date' ? 'date' : f.type === 'num' || f.type === 'money' ? 'text' : f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : 'text', inputmode: f.type === 'num' || f.type === 'money' ? 'decimal' : null, value: v == null ? '' : v, maxlength: f.long ? 4000 : 300 });
    return el('div', { cls: 'fld' }, [el('label', { for: id, text: f.label + (f.req ? ' (needed)' : '') }), inp]);
  }
  function formData(form, fields) {
    var o = {};
    fields.forEach(function (f) { var e = form.querySelector('[name="' + f.k + '"]'); if (!e) return; var v = f.type === 'check' ? e.checked : e.value.trim(); if (f.type === 'num' || f.type === 'money') v = has(v) ? String(num(v)) : '';
      if (f.type === 'emails') { v = String(v || '').split(/[,;\s]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean); v.forEach(function (x) { if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)) throw new Error(x + ' is not an email address'); }); } if (f.type === 'url' && has(v) && !safeUrl(v)) throw new Error(f.label + ' must start with https://'); if (f.req && !has(v)) throw new Error(f.label + ' is needed'); o[f.k] = v; });
    return o;
  }
  function display(f, v) {
    if (!has(v) && v !== true && !(Array.isArray(v) && v.length)) return '—';
    if (f.type === 'money') return money(v);
    if (f.type === 'ref') { var r = find(f.to, v); return r ? title(f.to, r) : 'Gone'; }
    if (f.type === 'check') return v === true || v === 'true' ? 'Yes' : 'No';
    if (f.type === 'emails') return [].concat(v || []).join(', ') || '—';
    return String(v);
  }
  function cellNode(f, v) {
    if (f.type === 'ref' && has(v)) { var r = find(f.to, v); if (r) return el('button', { cls: 'linkbtn', type: 'button', text: title(f.to, r), onclick: function () { go({ kind: f.to, id: r.id }); } }); }
    if (f.type === 'url' && has(v)) { var u = safeUrl(v); if (u) return el('a', { href: u, target: '_blank', rel: 'noopener noreferrer', text: 'Open' }); }
    return document.createTextNode(display(f, v));
  }
  function rmButton(kind, r, after) {
    var b = el('button', { cls: 'rm', type: 'button', text: 'Remove', 'aria-label': 'Remove ' + title(kind, r) });
    var t = null;
    b.onclick = function () {
      if (b.classList.contains('arm')) { clearTimeout(t); remove(kind, r).then(function () { DashShell.toast('Removed'); after(); }).catch(err); return; }
      b.classList.add('arm'); b.textContent = 'Confirm remove'; t = setTimeout(function () { b.classList.remove('arm'); b.textContent = 'Remove'; }, 5000);
    };
    return b;
  }
  function err(e) { DashShell.toast('Not saved: ' + (e && e.message ? e.message.replace(/^new row violates row-level security policy.*$/, 'your role cannot do that here') : 'try again')); }

  function viewList(m, s) {
    var kind = s.kind, K = cfg.kinds[kind], all = rows(kind).slice(), cols = K.list || K.fields.slice(0, 5).map(function (f) { return f.k; });
    if (K.sort) all.sort(function (a, b) { return K.sort(a, b, api); });
    if (s.lead) m.appendChild(el('p', { cls: 'lead', text: s.lead }));
    if (s.before) s.before(m, api);
    var q = el('input', { type: 'search', placeholder: 'Find ' + K.plural.toLowerCase(), 'aria-label': 'Find ' + K.plural.toLowerCase() });
    var bar = el('div', { cls: 'row dk-noprint' }, [q,
      el('button', { cls: 'btn small', type: 'button', text: 'Export CSV', onclick: function () { exportKind(kind); } }),
      canWrite(kind) ? importButton(kind) : null,
      K.date ? el('button', { cls: 'btn small', type: 'button', text: 'Calendar (.ics)', onclick: function () { icsKind(kind); } }) : null]);
    m.appendChild(bar);
    if (canWrite(kind)) {
      var det = el('details', { cls: 'edit' }, [el('summary', { text: 'Add ' + K.label.toLowerCase() })]);
      var form = el('form', { cls: 'c' }); K.fields.forEach(function (f) { form.appendChild(fieldInput(f, f.def ? f.def(api) : '')); });
      form.appendChild(el('button', { cls: 'btn', type: 'submit', text: 'Add' }));
      form.onsubmit = function (e) { e.preventDefault(); var d; try { d = formData(form, K.fields); } catch (x) { return DashShell.toast(x.message); } add(kind, d).then(function (r) { DashShell.toast(K.label + ' added'); go({ kind: kind, id: r.id }); }).catch(err); };
      det.appendChild(form); if (!all.length) det.open = true; m.appendChild(det);
    }
    var wrap = el('div', { cls: 'tw' }), tb = el('tbody');
    var tbl = el('table', null, [el('thead', null, el('tr', null, cols.map(function (k) { var f = K.fields.filter(function (x) { return x.k === k; })[0]; return el('th', { text: f ? f.label : k }); }).concat(canRemove(kind) ? [el('th', { text: '' })] : []))), tb]);
    function fill() {
      tb.textContent = ''; var t = q.value.toLowerCase();
      var shown = all.filter(function (r) { return !t || title(kind, r).toLowerCase().indexOf(t) >= 0 || K.fields.some(function (f) { return String(display(f, r[f.k])).toLowerCase().indexOf(t) >= 0; }); });
      if (!shown.length) tb.appendChild(el('tr', null, el('td', { colspan: String(cols.length + 1), cls: 'muted', text: all.length ? 'Nothing matches.' : 'Empty: no ' + K.plural.toLowerCase() + ' on file yet.' })));
      shown.forEach(function (r) {
        tb.appendChild(el('tr', null, cols.map(function (k, i) { var f = K.fields.filter(function (x) { return x.k === k; })[0] || { k: k, label: k }; return el('td', null, i === 0 ? el('button', { cls: 'linkbtn', type: 'button', text: title(kind, r), onclick: function () { go({ kind: kind, id: r.id }); } }) : cellNode(f, r[k])); }).concat(canRemove(kind) ? [el('td', null, rmButton(kind, r, function () { all = rows(kind).slice(); fill(); drawNav(s.id || ''); }))] : [])));
      });
    }
    q.oninput = fill; fill(); wrap.appendChild(tbl); m.appendChild(wrap);
    if (s.after) s.after(m, api);
  }

  function viewRecord(m, kind, id) {
    var K = cfg.kinds[kind], r = find(kind, id);
    $('pageTitle').textContent = title(kind, r); $('pageSub').textContent = K.label;
    m.appendChild(el('div', { cls: 'backbar dk-noprint' }, [el('button', { cls: 'linkbtn', type: 'button', text: '← All ' + K.plural.toLowerCase(), onclick: function () { go(K.screen); } }), canRemove(kind) ? rmButton(kind, r, function () { go(K.screen); }) : null]));
    var c = el('div', { cls: 'c' }), tbl = el('table', null, el('tbody', null, K.fields.map(function (f) { return el('tr', null, [el('th', { text: f.label }), el('td', null, f.long ? el('p', { cls: 'notes', text: display(f, r[f.k]) }) : cellNode(f, r[f.k]))]); })));
    c.appendChild(tbl); c.appendChild(el('div', { cls: 'muted', text: 'Last changed ' + (r.__at ? new Date(r.__at).toLocaleString('en-US') : 'in this sample') + (r.__by ? ' by ' + r.__by : '') }));
    m.appendChild(c);
    if (K.page) K.page(m, r, api);
    if (canWrite(kind)) {
      var det = el('details', { cls: 'edit' }, [el('summary', { text: 'Edit the details' })]), form = el('form', { cls: 'c' });
      K.fields.forEach(function (f) { form.appendChild(fieldInput(f, r[f.k])); });
      form.appendChild(el('button', { cls: 'btn', type: 'submit', text: 'Save' }));
      form.onsubmit = function (e) { e.preventDefault(); var d; try { d = formData(form, K.fields); } catch (x) { return DashShell.toast(x.message); } save(kind, r, d).then(function () { DashShell.toast('Saved'); render(); }).catch(err); };
      det.appendChild(form); m.appendChild(det);
    }
    kinds().forEach(function (k2) {
      var refs = cfg.kinds[k2].fields.filter(function (f) { return f.type === 'ref' && f.to === kind; }); if (!refs.length || !rule(k2, 'read')) return;
      var linked = rows(k2).filter(function (x) { return refs.some(function (f) { return x[f.k] === r.id; }); }); if (!linked.length) return;
      m.appendChild(el('h2', { text: cfg.kinds[k2].plural }));
      m.appendChild(el('div', { cls: 'c list' }, linked.map(function (x) { return el('div', null, el('button', { cls: 'linkbtn', type: 'button', text: title(k2, x), onclick: function () { go({ kind: k2, id: x.id }); } })); })));
    });
  }

  /* ---------- export, import, calendar ---------- */
  function exportKind(kind) { var K = cfg.kinds[kind]; DashShell.csv(cfg.name + ' - ' + K.plural + ' - ' + today() + '.csv', [K.fields.map(function (f) { return f.label; })].concat(rows(kind).map(function (r) { return K.fields.map(function (f) { return display(f, r[f.k]) === '—' ? '' : display(f, r[f.k]); }); }))); }
  function importButton(kind) {
    var K = cfg.kinds[kind], f = el('input', { type: 'file', accept: '.csv,text/csv', style: 'display:none', 'aria-label': 'Import CSV' });
    f.onchange = function () {
      var file = f.files[0]; if (!file) return; var rd = new FileReader();
      rd.onload = function () {
        var lines = parseCsv(String(rd.result)); if (lines.length < 2) return DashShell.toast('That file has no rows');
        var head = lines[0].map(function (h) { return h.trim().toLowerCase(); }), made = 0, chain = Promise.resolve();
        lines.slice(1, 1001).forEach(function (row) {
          var d = {}; K.fields.forEach(function (fl) { var i = head.indexOf(fl.label.toLowerCase()); if (i < 0) i = head.indexOf(fl.k.toLowerCase()); if (i >= 0 && fl.type !== 'ref') d[fl.k] = (row[i] || '').trim(); });
          if (!Object.keys(d).some(function (k) { return has(d[k]); })) return;
          chain = chain.then(function () { return add(kind, d).then(function () { made++; }); });
        });
        chain.then(function () { DashShell.toast(made + ' ' + K.plural.toLowerCase() + ' imported'); render(); }).catch(err);
      };
      rd.readAsText(file);
    };
    var b = el('button', { cls: 'btn small', type: 'button', text: 'Import CSV', onclick: function () { f.click(); } });
    return el('span', null, [b, f]);
  }
  function parseCsv(t) { var out = [], row = [], cur = '', q = false; t = t.replace(/^﻿/, ''); for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); out.push(row); row = []; cur = ''; } else cur += ch; } if (cur || row.length) { row.push(cur); out.push(row); } return out; }
  function icsKind(kind) {
    var K = cfg.kinds[kind], ev = rows(kind).filter(function (r) { return has(r[K.date]); }).map(function (r) { return { start: new Date(r[K.date] + 'T09:00:00'), mins: 30, title: cfg.name + ': ' + title(kind, r), note: K.label }; });
    if (!ev.length) return DashShell.toast('Empty: nothing dated to put on a calendar');
    DashShell.ics(cfg.name + ' - ' + K.plural + '.ics', ev, '-//DashRite Advisory//' + cfg.name + '//EN');
  }

  /* ---------- people, plan, privacy, help ---------- */
  function viewPeople(m) {
    m.appendChild(el('p', { cls: 'lead', text: 'Each person signs in with their own email. The role decides what they may read and change; the database enforces it. Owners and admins invite and remove people. Nobody changes their own access, and a company keeps at least one owner.' }));
    var roles = cfg.roleNames || {};
    m.appendChild(el('div', { cls: 'c' }, [el('table', null, [el('thead', null, el('tr', null, ['Role', 'In ' + cfg.name].map(function (h) { return el('th', { text: h }); }))), el('tbody', null, ROLES.map(function (r) { return el('tr', null, [el('td', { text: cap(r) }), el('td', { text: roles[r] || 'Reads and writes as the rules for each record allow.' })]); }))])]));
    var list = live() ? S.members : (cfg.sampleMembers || []);
    m.appendChild(el('h2', { text: 'People in this company' }));
    m.appendChild(el('div', { cls: 'tw' }, el('table', null, [el('thead', null, el('tr', null, ['Name', 'Email', 'Role', 'Status', ''].map(function (h) { return el('th', { text: h }); }))), el('tbody', null, list.map(function (p) {
      var canEdit = live() && ['owner', 'admin'].indexOf(S.role) >= 0 && p.email !== S.me.email && !(p.role === 'owner' && S.role !== 'owner');
      return el('tr', null, [el('td', { text: p.name || '—' }), el('td', { text: p.email }), el('td', { text: cap(p.role) }), el('td', { text: p.active === false ? 'Removed' : 'Active' }),
        el('td', null, canEdit ? el('button', { cls: 'rm', type: 'button', text: p.active === false ? 'Restore' : 'Remove', onclick: function () { rpc('dash_set_member', { c: S.company, person_email: p.email, person_role: p.role, is_active: p.active === false, person_name: p.name || null }).then(afterPeople).catch(err); } }) : null)]);
    }))])));
    if (['owner', 'admin'].indexOf(S.role) >= 0) {
      var f = el('form', { cls: 'c' }, [fieldInput({ k: 'name', label: 'Name', type: 'text' }), fieldInput({ k: 'email', label: 'Work email', type: 'email', req: true }), fieldInput({ k: 'role', label: 'Role', type: 'select', opts: S.role === 'owner' ? ROLES : ROLES.slice(1), req: true }), el('button', { cls: 'btn', type: 'submit', text: 'Invite' })]);
      f.onsubmit = function (e) { e.preventDefault(); var d; try { d = formData(f, [{ k: 'name', type: 'text' }, { k: 'email', type: 'email', req: true, label: 'Work email' }, { k: 'role', type: 'select', req: true, label: 'Role' }]); } catch (x) { return DashShell.toast(x.message); }
        if (!live()) return DashShell.toast('Sample: nobody is invited from the sample');
        rpc('dash_set_member', { c: S.company, person_email: d.email, person_role: d.role, is_active: true, person_name: d.name || null }).then(function () { DashShell.toast('Invited. They sign in at ' + ORIGIN(cfg.app) + ' with that email.'); afterPeople(); }).catch(err); };
      m.appendChild(el('details', { cls: 'edit' }, [el('summary', { text: 'Invite someone' }), f]));
    }
  }
  function afterPeople() { return S.client.from('dash_members').select('email,name,role,active').eq('company', S.company).then(function (r) { S.members = r.data || []; render(); }); }
  function rpc(fn, args) { return S.client.rpc(fn, args).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function viewPlan(m) {
    var e = S.ent;
    if (S.mode === 'sample') m.appendChild(el('div', { cls: 'note', text: 'In the sample there is no plan. Sign in to start a 14-day free trial; no card is needed.' }));
    else if (e) m.appendChild(el('div', { cls: 'c' }, [el('div', { cls: 'muted', text: 'This company' }), el('div', { cls: 'stat', text: e.status === 'trial' ? 'Free trial, ' + Math.max(0, daysBetween(today(), e.trial_ends)) + ' days left' : e.status === 'active' ? cap(e.tier) + ', active' : e.status === 'lapsed' ? 'Trial ended, read only' : cap(e.status) })]));
    m.appendChild(el('p', { cls: 'lead', text: 'Three plans: Starter, Growth and Pro. Choosing one opens Stripe’s secure page, which shows the price before you pay. Paying yearly gives two months free. Dash never sees or keeps your card.' }));
    var can = live() && ['owner', 'admin'].indexOf(S.role) >= 0;
    var row = el('div', { cls: 'row' }, ['starter', 'growth', 'pro'].map(function (t) { return el('button', { cls: 'btn', type: 'button', text: 'Choose ' + cap(t), disabled: can && cfg.app !== 'mentor' ? null : true, onclick: function () { checkout(t); } }); }));
    m.appendChild(row);
    if (!can) m.appendChild(el('div', { cls: 'muted', text: cfg.app === 'mentor' ? 'Dash Mentorship is by invitation; there is nothing to buy here.' : 'The owner or an admin chooses the plan.' }));
    if (cfg.plans) m.appendChild(el('div', { cls: 'c' }, [el('h3', { text: 'What each plan holds' }), el('ul', null, cfg.plans.map(function (p) { return el('li', { text: p }); }))]));
  }
  function checkout(tier) {
    S.client.auth.getSession().then(function (r) {
      var tok = r.data && r.data.session && r.data.session.access_token; if (!tok) return DashShell.toast('Sign in again first');
      return fetch(API + '/api/billing/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ company: S.company, product: cfg.app, tier: tier, return_url: location.origin + location.pathname + '#plan' }) })
        .then(function (x) { return x.json(); }).then(function (j) { if (j.ok && j.url && /^https:\/\/checkout\.stripe\.com\//.test(j.url)) location.href = j.url; else DashShell.toast(j.error === 'not_configured' ? 'Plans open soon: billing is not switched on yet. Your trial carries on.' : 'Could not open the plan page (' + (j.error || 'try again') + ')'); });
    }).catch(err);
  }
  function viewPrivacy(m) {
    var K = kinds().filter(function (k) { return rule(k, 'read'); });
    m.appendChild(el('div', { cls: 'c' }, [el('h3', { text: 'What is kept' }), el('p', { text: (cfg.privacy || 'Only what you enter.') + ' No Social Security number, bank account number or full EIN is ever kept in any Dash product.' }),
      el('h3', { text: 'Who reads what' }), el('p', { text: 'Only people in this company, each as their role allows; the database enforces it, never this page. No other company can read a single record. DashRite support reads nothing unless the owner switches support access on, for at most 14 days, and support never changes a record. Every change is on a trail no one can edit.' }),
      el('h3', { text: 'What leaves this browser' }), el('p', { text: 'Your records go to the Dash database (Supabase, in the United States) over an encrypted connection. Sign-in emails go through Resend; payment goes through Stripe. Nothing is sold or shared.' })]));
    m.appendChild(el('h2', { text: 'Download my records' }));
    m.appendChild(el('div', { cls: 'row' }, [el('button', { cls: 'btn', type: 'button', text: 'Everything (JSON)', onclick: downloadAll })].concat(K.map(function (k) { return el('button', { cls: 'btn small', type: 'button', text: cfg.kinds[k].plural + ' (CSV)', onclick: function () { exportKind(k); } }); }))));
    if (live() && S.role === 'owner') {
      var until = (S.companies.filter(function (x) { return x.company === S.company; })[0] || {}).support;
      m.appendChild(el('h2', { text: 'DashRite support access' }));
      m.appendChild(el('p', { cls: 'lead', text: 'Off unless you switch it on. Switch it on only when you have asked DashRite for help; it ends by itself.' }));
      m.appendChild(el('div', { cls: 'row' }, [3, 7, 0].map(function (d) { return el('button', { cls: 'btn small', type: 'button', text: d ? 'On for ' + d + ' days' : 'Switch off', onclick: function () { rpc('dash_support_access', { c: S.company, days: d }).then(function () { DashShell.toast(d ? 'Support access on for ' + d + ' days' : 'Support access off'); }).catch(err); } }); })));
      m.appendChild(el('h2', { text: 'Delete this company’s records' }));
      m.appendChild(el('p', { cls: 'lead', text: 'Download everything first. Then ask DashRite to delete the company; it is done within 30 days and confirmed by email.' }));
      m.appendChild(el('a', { cls: 'btn', href: 'mailto:TEdick@dashriteadvisory.com?subject=' + encodeURIComponent('Delete my ' + cfg.name + ' company: ' + companyName()) + '&body=' + encodeURIComponent('Please delete company ' + S.company + ' (' + companyName() + ') and all its records.'), text: 'Ask for deletion (opens a new email)' }));
    }
  }
  function downloadAll() {
    var out = { product: cfg.name, company: companyName(), exported: new Date().toISOString(), records: {} };
    kinds().forEach(function (k) { if (rule(k, 'read')) out.records[k] = rows(k).map(function (r) { var o = clean(r); o.id = r.id; return o; }); });
    var finish = function (core) { if (core) out.company_core = core; var a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' })), download: cfg.name + ' - my records - ' + today() + '.json' }); document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 500); };
    if (live() && ['owner', 'admin'].indexOf(S.role) >= 0) rpc('dash_export', { c: S.company }).then(finish).catch(function () { finish(null); }); else finish(null);
  }
  function viewHelp(m) {
    var SC = screens();
    m.appendChild(el('p', { cls: 'lead', text: cfg.about || '' }));
    railGroups().forEach(function (g) { m.appendChild(el('h3', { text: g[0] })); m.appendChild(el('ul', null, g[1].filter(function (id) { return SC[id]; }).map(function (id) { return el('li', null, [el('button', { cls: 'linkbtn', type: 'button', text: SC[id].title, onclick: function () { go(id); } }), ': ' + (SC[id].sub || '')]); }))); });
    /* Item 610: the support route and the answer times the Chair set on 14 Dec 2026, as in each product's Support and Escalation Runbook */
    m.appendChild(el('h3', { text: 'Getting help' }));
    m.appendChild(el('ul', null, [
      el('li', { text: 'Write to TEdick@dashriteadvisory.com with the screen, the record and what you expected. Never send a password.' }),
      el('li', { text: 'Urgent (nobody can sign in, or records look lost): a first answer the same business day.' }),
      el('li', { text: 'High (one screen or step does not work): a first answer the next business day.' }),
      el('li', { text: 'Normal (how-to questions and requests): a first answer within 3 business days.' }),
      el('li', { text: 'DashRite reads your records only if your owner switches support access on under Data & privacy; it is off by default.' })]));
    m.appendChild(el('p', { cls: 'muted', text: 'Questions: TEdick@dashriteadvisory.com. DashRite Advisory LLC, Fort Lauderdale, Florida.' }));
  }

  /* ---------- Jump to ---------- */
  function jumpItems() {
    var SC = screens(), items = [];
    railGroups().forEach(function (g) { g[1].forEach(function (id) { var s = SC[id]; if (s && (!s.kind || rule(s.kind, 'read'))) items.push({ label: s.title, hint: 'Screen', run: function () { go(id); } }); }); });
    if (S.mode === 'sample' || S.mode === 'live' || S.mode === 'lapsed') kinds().forEach(function (k) { rows(k).forEach(function (r) { items.push({ label: title(k, r), hint: cfg.kinds[k].label, run: function () { go({ kind: k, id: r.id }); } }); }); });
    return items;
  }

  /* ---------- sign-in, trial, company ---------- */
  function viewSignin(m) {
    var em = el('input', { type: 'email', id: 'em', autocomplete: 'email', 'aria-label': 'Work email' }), co = el('input', { type: 'text', id: 'co', maxlength: 120, 'aria-label': 'Company name' }), code = el('input', { type: 'text', id: 'code', inputmode: 'numeric', maxlength: 10, 'aria-label': 'Code from the email' });
    var msg = el('div', { cls: 'muted', role: 'status' });
    function send(trial) {
      var e = em.value.trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { msg.textContent = 'Type your work email first.'; return em.focus(); }
      if (trial && !co.value.trim()) { msg.textContent = 'Type your company’s name to start the trial.'; return co.focus(); }
      var data = { app: cfg.app }; if (trial) { data.trial = 'start'; data.company_name = co.value.trim().slice(0, 120); }
      S.client.auth.signInWithOtp({ email: e, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true, data: data } }).then(function (r) {
        msg.textContent = r.error ? (/not on a Dash company list|invitation/i.test(r.error.message) ? r.error.message : 'Could not send the email: ' + r.error.message) : 'Sent. Open the email from Dash and click the link, or type the code here.';
      });
    }
    var trialOk = cfg.app !== 'mentor';
    m.appendChild(el('div', { cls: 'c' }, [el('h2', { text: 'Sign in' }), el('p', { cls: 'lead', text: 'Type your work email and we will email you a sign-in link and a code. No password to remember.' }),
      el('label', { for: 'em', text: 'Work email' }), em, el('div', { cls: 'row' }, [el('button', { cls: 'btn', type: 'button', text: 'Email me a sign-in link', onclick: function () { send(false); } })]),
      el('label', { for: 'code', text: 'Code from the email' }), code, el('div', { cls: 'row' }, [el('button', { cls: 'btn small', type: 'button', text: 'Sign in with the code', onclick: function () { var c = code.value.replace(/\D/g, ''); if (!c) { msg.textContent = 'Numbers only: type the code from the newest email.'; return; } S.client.auth.verifyOtp({ email: em.value.trim().toLowerCase(), token: c, type: 'email' }).then(function (r) { if (r.error) msg.textContent = 'That code did not work. Ask for a new email and use the newest code.'; else boot(); }); } })]), msg]));
    if (trialOk) m.appendChild(el('div', { cls: 'c' }, [el('h2', { text: 'Start your 14-day free trial' }), el('p', { cls: 'lead', text: 'For a new company. No card. You become its owner and invite your team. At the end, choose a plan or keep reading and downloading your records.' }), el('label', { for: 'co', text: 'Company name' }), co, el('div', { cls: 'row' }, [el('button', { cls: 'btn', type: 'button', text: 'Start my free trial', onclick: function () { send(true); } })])]));
    else m.appendChild(el('div', { cls: 'note', text: 'Dash Mentorship is by invitation. If you have been invited, sign in with the email the invitation went to.' }));
    m.appendChild(el('div', { cls: 'row' }, [el('button', { cls: 'btn ghost', type: 'button', text: 'Look around the sample first', onclick: sample })]));
  }
  function viewPick(m) {
    var seen = {}, list = S.companies.filter(function (r) { if (r.product !== cfg.app || seen[r.company]) return false; seen[r.company] = 1; return true; });
    m.appendChild(el('div', { cls: 'c list' }, list.map(function (r) { return el('div', null, [el('button', { cls: 'linkbtn', type: 'button', text: r.company_name, onclick: function () { openCompany(r.company); } }), ' ', el('span', { cls: 'muted', text: cap(r.role) + (r.status === 'lapsed' ? ', trial ended' : r.status === 'trial' ? ', trial' : '') })]); })));
    if (cfg.app !== 'mentor') { var co = el('input', { type: 'text', maxlength: 120, 'aria-label': 'New company name' }); m.appendChild(el('details', { cls: 'edit' }, [el('summary', { text: 'Start a trial for another company' }), el('div', { cls: 'c' }, [co, el('button', { cls: 'btn', type: 'button', text: 'Start', onclick: function () { rpc('dash_start_trial', { company_name: co.value, p: cfg.app }).then(function (c) { boot(c); }).catch(err); } })])])); }
  }
  function sample() {
    S.mode = 'sample'; S.role = 'owner'; S.company = null; S.me = { email: 'you@sample.test', name: 'You (sample)' };
    S.rules = cfg.rules; S.db = {}; var fresh = typeof cfg.sample === 'function' ? cfg.sample(api) : cfg.sample;
    kinds().forEach(function (k, ki) { S.db[k] = (fresh[k] || []).map(function (r, ri) { return Object.assign({ id: r.id || ('00000000-0000-4000-8000-0000' + ('0' + ki.toString(16)).slice(-2) + '00' + ('000' + ri.toString(16)).slice(-4)), __v: 1 }, r); }); });   /* stable sample ids, so a reload returns to the same record */
    render();
  }
  function openCompany(c) {
    S.company = c; store('dash-' + cfg.app + '-company', c);
    var mine = S.companies.filter(function (r) { return r.company === c; }), here = mine.filter(function (r) { return r.product === cfg.app; })[0];
    S.role = here ? here.role : 'member'; S.ent = here ? { status: here.status === 'lapsed' ? 'lapsed' : here.status, tier: here.tier, trial_ends: here.trial_ends } : null;
    S.mode = here && here.status !== 'lapsed' && here.status !== 'cancelled' ? 'live' : 'lapsed';
    return Promise.all([load(), S.client.from('dash_members').select('email,name,role,active').eq('company', c).then(function (r) { S.members = r.data || []; }), S.client.from('dash_companies').select('id,support_access_until').eq('id', c).then(function (r) { var x = (r.data || [])[0]; mine.forEach(function (m2) { m2.support = x && x.support_access_until; }); })])
      .then(function () { if (!location.hash || /^#company\//.test(location.hash)) history.replaceState(null, '', location.pathname + '#' + (store(placeKey()) || 'today')); render(); }).catch(function (e) { DashShell.toast('Could not read the records: ' + e.message); render(); });
  }
  function boot(preferred) {
    return S.client.auth.getSession().then(function (r) {
      var ses = r.data && r.data.session; if (!ses) { S.mode = 'signin'; render(); return; }
      S.me = { email: String(ses.user.email || '').toLowerCase(), name: (ses.user.user_metadata && ses.user.user_metadata.name) || '' };
      return Promise.all([rpc('dash_my_products', {}), S.client.from('dash_kind_rules').select('kind,read_roles,write_roles,remove_roles').eq('product', cfg.app)]).then(function (x) {
        S.companies = (x[0] || []).map(function (r) { return Object.assign({}, r); }); S.rules = {};
        (x[1].data || []).forEach(function (k) { S.rules[k.kind] = [k.read_roles, k.write_roles, k.remove_roles]; });
        var mineHere = S.companies.filter(function (r) { return r.product === cfg.app; });
        var meta = ses.user.user_metadata || {};
        if (!mineHere.length && meta.trial === 'start' && meta.company_name && cfg.app !== 'mentor' && !store('dash-trial-started-' + ses.user.id)) {
          store('dash-trial-started-' + ses.user.id, '1');
          return rpc('dash_start_trial', { company_name: meta.company_name, p: cfg.app }).then(function (c) { return boot(c); });
        }
        var fromAddr = (location.hash.match(/^#company\/([0-9a-f-]{36})/) || [])[1];
        var want = preferred || fromAddr || store('dash-' + cfg.app + '-company');
        var ids = []; mineHere.forEach(function (r) { if (ids.indexOf(r.company) < 0) ids.push(r.company); });
        if (want && ids.indexOf(want) >= 0) return openCompany(want);
        if (ids.length === 1) return openCompany(ids[0]);
        if (!ids.length) { S.mode = 'pick'; render(); DashShell.toast(cfg.app === 'mentor' ? 'You are signed in, but not yet in Dash Mentorship. Ask the Chair to add you.' : 'You are signed in. Start a trial for your company below.'); return; }
        S.mode = 'pick'; render();
      });
    }).catch(function (e) { DashShell.toast('Sign-in check failed: ' + e.message); S.mode = 'signin'; render(); });
  }
  function refresh(say) {
    var p = live() || S.mode === 'lapsed' ? load() : Promise.resolve();
    return p.then(function () { render(); if (say) DashShell.toast('Up to date at ' + new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })); }).catch(err);
  }
  function loadSupabase() { return new Promise(function (ok, no) { if (window.supabase) return ok(); var s = document.createElement('script'); s.src = SB_JS; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }

  window.DashProduct = {
    start: function (config) {
      cfg = config; cfg.rail.forEach(function (g) { g[1].forEach(function (id) { var s = cfg.screens[id]; if (s) s.id = id; }); });
      Object.keys(cfg.kinds).forEach(function (k) { var K = cfg.kinds[k]; K.key = k; if (!K.screen) K.screen = Object.keys(cfg.screens).filter(function (id) { return cfg.screens[id].kind === k; })[0] || 'today'; });
      shell();
      try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
      window.addEventListener('hashchange', function () { if (S.mode !== 'loading') render(); });
      var forceSample = /[?&]sample=1\b/.test(location.search);
      if (forceSample) { sample(); return; }
      fetch(API + '/api/public-config', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { unreachable: true }; }).then(function (pc) {
        if (!pc || !pc.accounts || !pc.accounts.enabled) { sample(); var d = $('demoNote'); if (d) d.insertBefore(el('div', { cls: 'note', text: pc && pc.unreachable ? 'The Dash server could not be reached, so this is the sample.' : 'Sign-in is not switched on yet, so this is the sample.' }), d.firstChild); return; }
        return loadSupabase().then(function () { S.client = window.supabase.createClient(pc.accounts.supabaseUrl, pc.accounts.supabaseAnonKey, { auth: { persistSession: true, detectSessionInUrl: true } }); S.mode = 'loading'; return boot(); });
      }).catch(function () { sample(); });
    },
    api: function () { return api; }, _state: function () { return S; }
  };
})();
