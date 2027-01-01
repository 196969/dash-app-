import re
R=open('/home/claude/i663/app/app-raptor.html').read().split('\n')
L=lambda a,b:'\n'.join(R[a-1:b])
eng=[]
eng.append(L(93,139))
eng.append("""  var S = { kinds: {}, rules: {}, members: [], view: 'today', arg: null, demo: false, dirty: false, last: null, filters: {}, steps: {} };
  function settings() { var r = (S.kinds.setting || []).filter(function (x) { return x.key === SKEY; })[0]; return Object.assign({}, DEFAULT_SETTINGS, r || {}); }
  function rows(k) { var l = S.kinds[k] || []; return S.demo && l.length ? l.filter(function (r) { return can(k, 'read') && (k === 'lnote' ? noteSees(r) : SEE(k, r)); }) : l; }""")
eng.append(L(169,174))
eng.append("""  function can(kind, what) { var r = (S.demo ? RULES : S.rules)[kind]; if (!r) return false; return (r[what + '_roles'] || []).indexOf(role()) !== -1; }
  function isAdmin() { return role() === 'owner' || role() === 'admin'; }
  function isMgr() { return isAdmin() || role() === 'manager'; }""")
eng.append(L(178,217))
eng[-1]=eng[-1].replace("__by: by || 'sample',","__by: by || 'sample', __cby: by || 'sample',"); assert "__cby: by" in eng[-1]
eng.append("  function F(k, l, t, o, x) { return Object.assign({ k: k, l: l, t: t || 'text', o: o }, x || {}); }")
# controls
c=L(250,275)
c=re.sub(r"    else if \(t === 'stage'\).*\n    else if \(t === 'source'\).*\n    else if \(t === 'lost'\).*\n    else if \(t === 'act'\).*\n","",c)
c=c.replace("""    else if (t.indexOf('ref:') === 0)""","""    else if (t.indexOf('who:') === 0) { var nk = t.slice(4), em0 = low(f.src && f.src.email), nm0 = f.src && f.src[nk], known = activeMembers().some(function (m) { return low(m.email) === em0; }); el = sel([['', nm0 && !em0 ? nm0 + ' (choose their email)' : '(choose a person)']].concat(em0 && !known ? [[em0, nm0 || em0]] : []).concat(activeMembers().map(function (m) { return [low(m.email), m.name || m.email]; })), em0); el.dataset.k = 'email'; el.dataset.nk = nk; el.dataset.keep = nm0 || ''; return el; }
    else if (t.indexOf('multi:') === 0) { var mk0 = t.slice(6), have = (Array.isArray(val) ? val : []).slice(); el = h('div', { 'class': 'multi', role: 'group' }); el.__v = have; var mdraw = function () { clear(el); el.__v.forEach(function (id, i) { el.appendChild(h('div', { 'class': 'mrow' }, h('span', { style: 'flex:1' }, (i + 1) + '. ' + (nm(mk0, id) || '(removed)')), i ? btn('↑', function () { el.__v.splice(i - 1, 0, el.__v.splice(i, 1)[0]); mdraw(); S.dirty = true; }, 'ghost small') : null, btn('Take off', function () { el.__v.splice(i, 1); mdraw(); S.dirty = true; }, 'ghost small'))); }); var add1 = sel([['', 'Add…']].concat(rows(mk0).filter(function (r) { return el.__v.indexOf(r.id) === -1; }).sort(byName).map(function (r) { return [r.id, r.name]; })), '', { 'aria-label': 'Add to ' + f.l }); add1.addEventListener('change', function (e) { e.stopPropagation(); if (add1.value) { el.__v.push(add1.value); S.dirty = true; mdraw(); } }); el.appendChild(add1); }; mdraw(); el.dataset.k = f.k; el.dataset.multi = '1'; return el; }
    else if (t.indexOf('ref:') === 0)""")
c=c.replace("S.members.filter(function (m) { return m.active !== false; })","activeMembers()")
c=c.replace("    else if (t.indexOf('who:') === 0) {","    else if (t === 'share') { el = inp(); el.value = Array.isArray(val) ? val.join(', ') : val || ''; el.dataset.list = '1'; }\n    else if (t.indexOf('who:') === 0) { var ppl = f.people ? f.people() : activeMembers();",1)
k0=c.index("else if (t.indexOf('who:')"); k1=c.index("else if (t.indexOf('multi:')"); seg=c[k0:k1]; z=seg.index("var ppl"); z2=seg.index(";",z); c=c[:k0]+seg[:z2]+seg[z2:].replace("activeMembers()","ppl")+c[k1:]
c=c.replace("      if (el.type === 'checkbox') v = el.checked;","      if (el.dataset.list) { o[k] = el.value.split(/[\\s,;]+/).map(function (x) { return low(x); }).filter(function (x) { return x.indexOf('@') > 0; }); return; }\n      if (el.type === 'checkbox') v = el.checked;",1)
c=c.replace("el.dataset.keep = nm0 || ''; return el;","el.dataset.keep = nm0 || ''; if (f.people) el.dataset.ppl = '1'; return el;",1)
c=c.replace("return [r.id, r.name || r.title || '(no name)'];","return [r.id, r.name || r.title || (TITLE[k] ? TITLE[k](r) : '(no name)')];",1)
c=c.replace("      if (el.type === 'checkbox') v = el.checked;","      if (el.dataset.multi) { o[k] = el.__v.slice(); return; }\n      if (el.dataset.nk) { o.email = low(el.value); o[el.dataset.nk] = el.value ? memberName(el.value) === el.value && el.dataset.keep ? el.dataset.keep : memberName(el.value) : el.dataset.keep; return; }\n      if (el.type === 'checkbox') v = el.checked;")
c=c.replace("o.email = low(el.value); o[el.dataset.nk] = el.value ? memberName(el.value)","o.email = low(el.value); if (el.dataset.ppl) { o[el.dataset.nk] = el.value ? el.options[el.selectedIndex].textContent : el.dataset.keep; return; } o[el.dataset.nk] = el.value ? memberName(el.value)",1)
assert 'ppl.some' in c and "dataset.list) {" in c and "ppl.map" in c and "dataset.ppl) {" in c and "TITLE[k](r)" in c
eng.append("""  function byName(a, b) { return low(a.name).localeCompare(low(b.name)); }
  function activeMembers() { return S.members.filter(function (m) { return m.active !== false && m.role !== 'guest'; }).sort(byName); }
"""+c)
eng.append("""  function draftKey(kind, id) { return APP + '.draft.' + (S.company ? S.company.id : 'x') + '.' + kind + '.' + (id || 'new'); }
  function formFields(kind, rec) { return FORMS[kind].filter(function (f) { return !f.show || f.show(rec || {}); }); }
  function formBox(kind, rec, onSave, preset) {
    var box = h('div', { 'class': 'fgrid' }), src = Object.assign({}, preset || {}, rec || {}), dk = draftKey(kind, rec && rec.id), d0 = null;
    try { d0 = JSON.parse(store(dk) || 'null'); } catch (e) { d0 = null; }
    formFields(kind, rec).forEach(function (f) { var v = src[f.k]; if (v == null && !rec && f.def) v = f.def(); box.appendChild(field(f.l + (f.req ? ' *' : ''), control(Object.assign({}, f, { src: src }), v), f.t === 'textarea' || f.t.indexOf('multi:') === 0 || f.wide ? 'wide' : null)); if (f.hint) box.lastChild.appendChild(h('small', { 'class': 'muted' }, f.hint)); });
    var wrap = h('div');
    if (d0) wrap.appendChild(h('div', { 'class': 'note' }, 'Unsaved changes from earlier were kept on this device. ', lnk('Put them back', function () { Object.keys(d0).forEach(function (k) { var el = box.querySelector('[data-k="' + k + '"]'); if (!el || el.dataset.multi) return; if (el.type === 'checkbox') el.checked = !!d0[k]; else el.value = d0[k] == null ? '' : d0[k]; }); S.dirty = true; }), ' · ', lnk('Throw them away', function () { store(dk, null); wrap.firstChild.remove(); })));
    ['input', 'change'].forEach(function (ev) { box.addEventListener(ev, function () { S.dirty = true; if (!S.demo) store(dk, JSON.stringify(readForm(box))); }); });
    var msg = h('div', { 'aria-live': 'polite' });
    var b = btn(rec ? 'Save changes' : 'Add ' + KIND[kind].one, function () {
      var data = readForm(box), miss = formFields(kind, rec).filter(function (f) { if (!f.req) return false; var v = f.t.indexOf('who:') === 0 ? data.email : data[f.k]; return Array.isArray(v) ? !v.length : !String(v == null ? '' : v).trim(); })[0];
      if (miss) { showErr(msg, miss.l + ' is needed.'); return; }
      if (data.email && !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(data.email)) { showErr(msg, 'That email address does not look complete.'); return; }
      var why = CHECK[kind] && CHECK[kind](data, rec); if (why) { showErr(msg, why); return; }
      if (PRE[kind]) data = PRE[kind](data, rec) || data;
      b.disabled = true; clear(msg);
      (rec ? S.store.save(rec, data) : S.store.add(kind, Object.assign({}, preset || {}, data))).then(function (x) { store(dk, null); S.dirty = false; b.disabled = false; SH.toast(rec ? 'Saved.' : 'Added.'); if (onSave) onSave(x); }, function (e) { b.disabled = false; showErr(msg, 'Not saved: ' + plain(e)); });
    });
    add(wrap, [box, h('div', { 'class': 'noprint', style: 'margin-top:14px;display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap' }, b, msg)]);
    return wrap;
  }
  function plain(e) { var m = String(e && e.message ? e.message : e); return /row-level security/.test(m) ? 'your role cannot do this on this record.' : /violates foreign key|dash_kind_rules/.test(m) ? 'this part switches on once the database step (040) is run.' : m; }""")
eng.append(L(301,301))
d=L(321,330)
eng.append(d)
eng.append("""  function newRecord(kind, preset) { drawer([drawerHead('New ' + KIND[kind].one, KIND[kind].say || null), formBox(kind, null, function (x) { if (AFTER[kind]) AFTER[kind](x); closeDrawer(); openRecord(kind, x.id); }, preset)]); }""")
eng.append(L(337,337)); eng.append(L(346,350)); eng.append(L(360,366))
eng.append("""  function readout(kind, r) { return h('div', { 'class': 'tw' }, h('table', null, h('tbody', null, formFields(kind, r).map(function (f) { var v = f.t.indexOf('who:') === 0 ? r[f.t.slice(4)] : r[f.k]; if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null; v = f.t === 'check' ? (v ? 'Yes' : 'No') : f.t === 'date' ? fmtDate(v) : f.t.indexOf('ref:') === 0 ? nm(f.t.slice(4), v) : f.t.indexOf('multi:') === 0 ? v.map(function (x) { return nm(f.t.slice(6), x); }).join(', ') : f.t === 'url' ? link(v) : String(v); return h('tr', null, h('th', { scope: 'row', style: 'width:190px' }, f.l), h('td', { style: 'white-space:pre-wrap' }, v)); })))); }
  function link(u, t) { u = String(u || ''); return /^https:\\/\\//i.test(u) ? h('a', { href: u, target: '_blank', rel: 'noopener' }, t || u) : h('span', null, u); }
  function titleOf(kind, r) { return TITLE[kind] ? TITLE[kind](r) : r.name || r.title || r.topic || KIND[kind].one; }
  function openRecord(kind, id) {
    var r = byId(kind, id); if (!r) { SH.toast('That record is not here any more.'); return; }
    CUR = [kind, id]; S.dirty = false;
    var P = PANEL[kind] ? PANEL[kind](r) : {}; if (P.full) return P.full();
    var edit = can(kind, 'write') && !P.noedit;
    var det = h('details', { open: P.open || !P.parts ? true : null, style: 'margin:0 0 14px' }, h('summary', null, edit ? 'Details and editing' : 'Details'), edit ? formBox(kind, r, function () { refreshDrawer(); }) : readout(kind, r));
    drawer([drawerHead(titleOf(kind, r), P.sub || null, P.keep ? null : removeBtn(kind, r)), P.top || null, P.first ? det : null, P.parts || null, P.first ? null : det, P.nofiles ? null : filesPart(kind, r)]);
  }""")
eng.append(L(419,420))
nav=L(575,588)
nav=nav.replace("if ((x[0] === 'settings') && !isAdmin()) return; if (x[0] === 'files' && role() === 'guest') return;","if (!allowed(x[0])) return;")
nav=re.sub(r"var badge = .*?;\n","var badge = BADGE[x[0]] ? BADGE[x[0]]() : 0;\n",nav,count=1)
nav=nav.replace("store('raptor.view', v)","store(APP + '.view', v)")
nav=nav.replace("function navDraw() {\n    clear($nav);\n    NAV.forEach(function (g) {\n","function allowed(v) { var r = ACCESS[v]; return !r || r.indexOf(role()) !== -1; }\n  function navDraw() {\n    clear($nav);\n    NAV.forEach(function (g) {\n      if (!g[1].some(function (x) { return allowed(x[0]); })) return;\n")
eng.append(nav)
eng.append("""  function render() {
    try { syncCustom(); } catch (e) {}
    if (!S.store) return;
    navDraw(); whoDraw(); clear($main);
    if (!VIEWS[S.view] || !allowed(S.view)) S.view = 'today';
    VIEWS[S.view](); if (S.view === 'today' && !S.demo && role() === 'owner' && SH.familyCard) $main.appendChild(SH.familyCard({ client: S.client, current: MENU }));   /* Item 667 */
  }""")
who=L(595,602).replace("SH.appsMenu('raptor')","SH.appsMenu(MENU)")
who=who.replace("btn(S.demo ? 'Leave the sample' : 'Sign out', signOut, 'ghost small')]","btn(S.demo ? 'Leave the sample' : 'Sign out', signOut, 'ghost small')]")
eng.append(who)
tb=L(603,629)
tb=tb.replace("opts.csv ? btn('Download CSV', opts.csv, 'ghost small') : null","opts.csv ? btn('CSV', opts.csv, 'ghost small') : null, opts.xl ? btn('Excel', opts.xl, 'ghost small') : null")
eng.append(tb)
eng.append("  var VIEWS = {};\n"+L(996,996))
mem=L(1081,1084); eng.append(mem)
sv=L(1126,1187)
eng.append(sv)
eng.append(L(1252,1317)); si=L(1318,1328); eng.append("/*SIGNIN*/")
eng.append(L(1334,1355)); eng.append(L(1356,1383)); eng.append(L(1384,1387))
t='\n'.join(eng)
open('/home/claude/i664/eng_raw.js','w').write(t)
print(len(t)); print(R[1079][:60],'|',R[1085][:60],'|',R[1333][:60],'|',R[1382][:80],'|',R[1386][:60])
for m in re.finditer(r"[Rr]aptor|'pipeline'|openStages|dealHist",t): print(t[max(0,m.start()-60):m.end()+50].replace('\n',' '))
