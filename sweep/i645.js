// Item 645: the review pass on the four standalones. Known answers on the samples: the Dash apps menu in every top bar, My account in
// Raptor and Books, Raptor's monthly won target and email templates, Books' Customers screen against Who owes you.
// node sweep/i645.js http://localhost:8644/
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8644/';
const faults = [], ok = (c, m) => { if (!c) faults.push(m); };
const money = t => +String(t).replace(/[^0-9.\-]/g, '');
(async () => {
  const br = await chromium.launch();
  const route = async p => { await p.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '' })); await p.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ accounts: { enabled: false } }) })); };
  const nav = (p, label) => p.evaluate(async l => { const b = Array.from(document.querySelectorAll('#nav button, nav button, .dk-nav button')).find(x => x.textContent.trim().startsWith(l)); if (!b) return false; b.click(); await new Promise(r => setTimeout(r, 200)); return true; }, label);
  const menu = p => p.evaluate(() => { const w = document.querySelector('.dk-apps'); if (!w) return null; const a = Array.from(w.querySelectorAll('a')); return { n: a.length, here: (a.find(x => x.getAttribute('aria-current') === 'page') || {}).textContent || '', ok: a.every(x => /^https:\/\/(ascend|raptor|books|publishing)\.dashriteadvisory\.com\/$/.test(x.href)) }; });
  // Raptor
  { const p = await br.newPage({ viewport: { width: 1360, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await route(p); await p.goto(base + 'app-raptor.html?sample=1'); await p.waitForTimeout(1000);
    const m = await menu(p); ok(m && m.n === 4 && /Dash Raptor/.test(m.here) && m.ok, 'raptor: Dash apps menu ' + JSON.stringify(m));
    await nav(p, 'My account'); const acc = await p.evaluate(() => document.getElementById('main').innerText);
    ok(/Your name/.test(acc) && /Your Dash apps/.test(acc) && /Sign out on every device/.test(acc), 'raptor: My account lacks name, apps or sign out everywhere');
    await nav(p, 'Forecast'); let fc = await p.evaluate(() => document.getElementById('main').innerText); ok(!/To target/.test(fc), 'raptor: target shown before one is set');
    await nav(p, 'Settings');
    await p.evaluate(async () => { const lab = Array.from(document.querySelectorAll('label')).find(l => /Monthly won target/.test(l.textContent)); const i = document.getElementById(lab.getAttribute('for')); i.value = '40000'; i.dispatchEvent(new Event('input')); Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Add a template').click(); await new Promise(r => setTimeout(r, 50)); const n = document.querySelector('[aria-label="Template 1 name"]'); n.value = 'Follow-up'; n.dispatchEvent(new Event('input')); const s = document.querySelector('[aria-label="Template 1 subject"]'); s.value = 'Next step for {company}'; s.dispatchEvent(new Event('input')); Array.from(document.querySelectorAll('button')).find(b => b.textContent === 'Save settings').click(); await new Promise(r => setTimeout(r, 300)); });
    await nav(p, 'Forecast'); fc = await p.evaluate(() => document.getElementById('main').innerText);
    ok(/Target/.test(fc) && /To target/.test(fc) && /\$40,000/.test(fc), 'raptor: the monthly won target does not show on Forecast');
    await nav(p, 'Contacts'); const tp = await p.evaluate(async () => { const a = Array.from(document.querySelectorAll('#main a, #main button')).find(x => x.textContent.trim() === 'Dana Whitfield'); if (!a) return 'no contact'; a.click(); await new Promise(r => setTimeout(r, 300)); const sel = document.querySelector('select[aria-label="Email with a template"]'); return sel ? Array.from(sel.options).map(o => o.textContent).join('|') : 'no select'; });
    ok(/Follow-up/.test(tp), 'raptor: Email with a template is not offered on a contact (' + tp + ')');
    ok(!errs.length, 'raptor: page errors ' + errs.join(' | ')); await p.close(); }
  // Books
  { const p = await br.newPage({ viewport: { width: 1360, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await route(p); await p.goto(base + 'app-dashbooks.html?sample=1'); await p.waitForTimeout(1000);
    const m = await menu(p); ok(m && m.n === 4 && /Dash Books/.test(m.here) && m.ok, 'books: Dash apps menu ' + JSON.stringify(m));
    await nav(p, 'Who owes you'); const ar = await p.evaluate(() => Array.from(document.querySelectorAll('#main .kpis .stat')).map(x => x.textContent));
    const arTot = ar.reduce((a, x) => a + money(x), 0);
    await nav(p, 'Customers'); const cu = await p.evaluate(() => ({ k: Array.from(document.querySelectorAll('#main .kpis .stat')).map(x => x.textContent), rows: document.querySelectorAll('#main tbody tr').length }));
    ok(Math.abs(money(cu.k[1]) - arTot) < 0.01, 'books: Customers owed ' + cu.k[1] + ' is not Who owes you ' + arTot.toFixed(2));
    ok(cu.rows > 0 && +cu.k[0] === cu.rows, 'books: Customers count ' + cu.k[0] + ' against ' + cu.rows + ' rows');
    await nav(p, 'My account'); const acc = await p.evaluate(() => document.getElementById('main').innerText);
    ok(/Your name/.test(acc) && /Your Dash apps/.test(acc) && /Sign out on every device/.test(acc), 'books: My account lacks name, apps or sign out everywhere');
    ok(!errs.length, 'books: page errors ' + errs.join(' | ')); await p.close(); }
  // Ascend and Publishing: the menu is in the top bar on the sample
  for (const [f, name] of [['app-ascend.html', 'Dash Ascend'], ['app-publishing.html', 'Dash Publishing']]) {
    const p = await br.newPage({ viewport: { width: 1360, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await route(p); await p.goto(base + f); await p.waitForTimeout(900); await p.evaluate(() => { const b = Array.from(document.querySelectorAll('button')).find(x => /Open the sample/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(900);
    const m = await menu(p); ok(m && m.n === 4 && new RegExp(name).test(m.here) && m.ok, f + ': Dash apps menu ' + JSON.stringify(m));
    ok(!errs.length, f + ': page errors ' + errs.join(' | ')); await p.close();
  }
  await br.close();
  console.log(faults.length ? 'i645: ' + faults.length + ' fault(s)\n' + faults.join('\n') : 'i645: 0 faults (Dash apps menu in all four, My account in Raptor and Books, won target on Forecast, email templates on a contact, Customers owed equals Who owes you)');
  process.exit(faults.length ? 1 : 0);
})();
