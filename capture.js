/* Item 598 · the Dash Raptor website form. Paste on any page:
 *   <div data-dash-form="FORM-ID"></div>
 *   <script src="https://196969.github.io/dash-app-/capture.js" async></script>
 * It draws a short form (name, email, company, phone, message) and sends it to public.dash_capture_lead (supabase/022), which takes a
 * lead only while the form is switched On the website in Dash Raptor, at most 30 an hour per form. The Supabase address and public key are
 * read from the Dash server's public configuration; no other data leaves the page. A hidden field catches bots. */
(function () {
  var API = 'https://dash-api-steel.vercel.app/api/public-config?for=capture';
  var CSS = '.dash-form{font:15px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:520px}.dash-form label{display:block;margin:10px 0 4px;font-weight:600}.dash-form input,.dash-form textarea{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #b9c0cc;border-radius:8px;font:inherit}.dash-form textarea{min-height:96px}.dash-form button{margin-top:14px;padding:10px 18px;border:0;border-radius:8px;background:#1f3b73;color:#fff;font:inherit;font-weight:600;cursor:pointer}.dash-form .dash-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}.dash-form .dash-msg{margin-top:10px}';
  function el(t, a, kids) { var e = document.createElement(t); Object.keys(a || {}).forEach(function (k) { if (k === 'text') e.textContent = a[k]; else e.setAttribute(k, a[k]); }); (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  var cfgP = null; function cfg() { return cfgP || (cfgP = fetch(API).then(function (r) { return r.json(); }).then(function (j) { if (!j.accounts || !j.accounts.enabled) throw new Error('off'); return j.accounts; })); }
  function draw(host) {
    if (host.getAttribute('data-dash-ready')) return; host.setAttribute('data-dash-ready', '1');
    var id = host.getAttribute('data-dash-form'); if (!/^[0-9a-f-]{36}$/i.test(id || '')) return;
    var f = el('form', { 'class': 'dash-form', novalidate: '' }), n = 0;
    function field(name, label, type, req) { var fid = 'dash-' + name + '-' + id.slice(0, 8); var i = type === 'textarea' ? el('textarea', { id: fid, name: name }) : el('input', { id: fid, name: name, type: type, autocomplete: { name: 'name', email: 'email', company: 'organization', phone: 'tel' }[name] || 'off' }); if (req) i.required = true; f.appendChild(el('label', { 'for': fid, text: label + (req ? ' *' : '') })); f.appendChild(i); }
    field('name', 'Your name', 'text', true); field('email', 'Email', 'email', true); field('company', 'Company', 'text'); field('phone', 'Phone', 'tel'); field('message', 'How can we help?', 'textarea');
    var hp = el('div', { 'class': 'dash-hp', 'aria-hidden': 'true' }, [el('label', { text: 'Leave this empty' }), el('input', { name: 'website', tabindex: '-1', autocomplete: 'off' })]); f.appendChild(hp);
    var b = el('button', { type: 'submit', text: 'Send' }), msg = el('p', { 'class': 'dash-msg', role: 'status', 'aria-live': 'polite' }); f.appendChild(b); f.appendChild(msg);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (n++ > 3) return; var v = {}; Array.prototype.forEach.call(f.elements, function (x) { if (x.name) v[x.name] = String(x.value || '').trim(); });
      if (!v.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) { msg.textContent = 'Please give your name and a working email.'; return; }
      b.disabled = true; msg.textContent = 'Sending…';
      cfg().then(function (a) { return fetch(a.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/dash_capture_lead', { method: 'POST', headers: { apikey: a.supabaseAnonKey, Authorization: 'Bearer ' + a.supabaseAnonKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_form: id, p_fields: v }) }); })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j && j.message || 'Not sent'); return j; }); })
        .then(function () { f.innerHTML = ''; f.appendChild(el('p', { 'class': 'dash-msg', role: 'status', text: 'Thank you. We have your message and will be in touch.' })); })
        .catch(function (e) { b.disabled = false; msg.textContent = /Too many|not taking|working email/.test(e.message) ? e.message : 'The message could not be sent. Please try again in a moment.'; });
    });
    host.appendChild(f);
  }
  function all() { if (!document.getElementById('dash-form-css')) { var s = el('style', { id: 'dash-form-css' }); s.textContent = CSS; document.head.appendChild(s); } Array.prototype.forEach.call(document.querySelectorAll('[data-dash-form]'), draw); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
