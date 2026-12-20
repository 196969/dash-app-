// Item 643: the Dash Books standalone (app-dashbooks.html). Known answers, sample company and a signed-in run on a fake Dash Core.
// node sweep/i643.js http://localhost:8642/
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8642/';
const faults = [], fs = require('fs');
const ok = (c, m) => { if (!c) faults.push(m); };
function fake(company) { return `(function(){var store=[],n=0;var rules=['account','statement','invoice','payment','bill','receipt','subscription','journal','budget','taxrate','employee','payband','timesheet','payrun','item','qbomirror','supplier','asset','claim','recurring','credit','paychange','finalpay','setting','close'].map(function(k){return {kind:k,read_roles:['owner','admin','manager'],write_roles:['owner','admin'],remove_roles:['owner','admin']};});
function q(t){var f={},op='select',payload=null,ret=false;var b={select:function(){ret=true;return b},eq:function(k,v){f[k]=v;return b},order:function(){return b},range:function(){return b},insert:function(p){op='insert';payload=p;return b},update:function(p){op='update';payload=p;return b},delete:function(){op='delete';return b},
then:function(res,rej){var out;if(t==='dash_members')out={data:[{email:'owner@books.test',name:'Rita Owner',role:'owner',active:true},{email:'mo@books.test',name:'Mo Member',role:'member',active:true}],error:null};
else if(t==='dash_kind_rules')out={data:rules,error:null};
else if(op==='insert'){n++;var x={id:'r'+n,company:payload.company,kind:payload.kind,data:payload.data,version:1,created_at:new Date().toISOString(),updated_at:new Date().toISOString(),updated_by:'owner@books.test'};store.push(x);window.__ins=(window.__ins||[]).concat([payload.product]);out={data:[x],error:null};}
else if(op==='update'){var r=store.filter(function(x){return x.id===f.id})[0];if(!r||r.version!==f.version)out={data:[],error:null};else{r.data=payload.data;r.version=payload.version;out={data:[r],error:null};}}
else if(op==='delete'){store=store.filter(function(x){return x.id!==f.id});out={data:[{id:f.id}],error:null};}
else out={data:store.filter(function(x){return x.company===f.company}),error:null};
return Promise.resolve(out).then(res,rej)}};return b}
window.supabase={createClient:function(){return {auth:{getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'Owner@Books.test'}}}})},onAuthStateChange:function(){},signOut:function(){return Promise.resolve({})},signInWithPassword:function(){return Promise.resolve({})}},from:q,
rpc:function(name){window.__rpc=(window.__rpc||[]).concat([name]);return Promise.resolve({data:${company}?[{company:'c1',company_name:'Acme Books Co',role:'owner',product:'books',tier:'pro',status:'active'},{company:'c1',company_name:'Acme Books Co',role:'owner',product:'crm',tier:'pro',status:'active'}]:[{company:'c9',company_name:'Other',role:'owner',product:'crm',tier:'pro',status:'active'}],error:null})}}}};})();`; }
(async () => {
  const br = await chromium.launch();
  const route = async p => { await p.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '' })); await p.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ accounts: { enabled: true, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'k' } }) })); };
  // 1 the sample: every screen opens with no page error, and the known answers hold
  { const p = await br.newPage({ viewport: { width: 1360, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await route(p); await p.goto(base + 'app-dashbooks.html?sample=1'); await p.waitForTimeout(1000);
    const titles = await p.evaluate(async () => { const out = []; for (const b of Array.from(document.querySelectorAll('#nav button'))) { b.click(); await new Promise(r => setTimeout(r, 100)); out.push(document.getElementById('pageTitle').textContent + '|' + document.getElementById('main').children.length); } return out; });
    ok(titles.length === 36, 'sample: the rail lists ' + titles.length + ' screens, not 36');
    titles.forEach(t => ok(+t.split('|')[1] > 0, 'sample: screen ' + t.split('|')[0] + ' is empty'));
    const ka = await p.evaluate(() => { const B = window.DashBooks, b = B.balances(), cash = Object.keys(b).length; const pc = B.plCash('2000-01-01', '2999-12-31'), pa = B.plAccrual('2000-01-01', '2999-12-31'); return { needs: B.needs().map(x => x.t), blind: pc.blind.length, accBlind: pa.blind.length, inc: Math.round(pa.income), exp: Math.round(pa.expense * 100) / 100 }; });
    ok(ka.needs.some(t => /^Overdue: invoice INV-1001/.test(t)), 'Needs you: the overdue invoice is missing');
    ok(ka.needs.some(t => /2 statement lines with no category/.test(t)), 'Needs you: the uncategorised lines are missing');
    ok(ka.needs.some(t => /Journal entry .* out of balance/.test(t)) === false, 'Needs you: a balanced sample flags a journal entry');
    ok(ka.blind === 2, 'cash basis: Blind lines read ' + ka.blind + ', not 2');
    ok(ka.inc === 11000 && ka.exp === 1534, 'accrual basis: income ' + ka.inc + ' (want 11000), expense ' + ka.exp + ' (want 1534: two bills and a receipt; the claim is not approved)');
    const kpi = await p.evaluate(() => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Today')).click(); return document.getElementById('main').innerText; });
    ok(/Cash in the bank\s*\$38,977\.65/.test(kpi), 'Today: cash does not read $38,977.65');
    // an unbalanced entry is refused
    const ub = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Journal')).click(); await new Promise(r => setTimeout(r, 100)); const s = document.querySelectorAll('#main select'); s[0].value = s[0].options[1].value; s[0].dispatchEvent(new Event('change')); s[1].value = s[1].options[7].value; s[1].dispatchEvent(new Event('change')); const n = document.querySelectorAll('#main input[type=number]'); n[0].value = '100'; n[0].dispatchEvent(new Event('input')); n[3].value = '90'; n[3].dispatchEvent(new Event('input')); Array.from(document.querySelectorAll('#main button')).find(b => b.textContent === 'Post the entry').click(); await new Promise(r => setTimeout(r, 200)); return document.getElementById('main').innerText; });
    ok(/Debits and credits must be equal/.test(ub), 'Journal: an unbalanced entry was posted');
    // closing a month locks it
    const cl = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Close the month')).click(); await new Promise(r => setTimeout(r, 100)); const m = document.querySelector('#main input[type=month]').value; Array.from(document.querySelectorAll('#main button')).find(b => b.textContent === 'Close ' + m).click(); await new Promise(r => setTimeout(r, 300)); return [m, window.DashBooks.settings().lock_date, window.DashBooks.locked(window.DashBooks.settings().lock_date)]; });
    ok(cl[1] && cl[1].slice(0, 7) === cl[0] && cl[2] === true, 'Close: closing ' + cl[0] + ' did not lock it (' + cl[1] + ')');
    const rf = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Receipts')).click(); await new Promise(r => setTimeout(r, 100)); Array.from(document.querySelectorAll('#main button')).find(b => b.textContent === 'New receipt').click(); await new Promise(r => setTimeout(r, 150)); const d = document.querySelector('.drawer'); d.querySelector('[data-k=date]').value = window.DashBooks.settings().lock_date; d.querySelector('[data-k=vendor]').value = 'X'; d.querySelector('[data-k=amount]').value = '5'; Array.from(d.querySelectorAll('button')).find(b => b.textContent === 'Add receipt').click(); await new Promise(r => setTimeout(r, 200)); const t = d.innerText; d.remove(); return t; });
    ok(/closed month/.test(rf), 'Close: a receipt dated in a closed month was added');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200);
    for (const v of ['Today', 'Reports', 'Bank and card lines', 'Journal']) { await p.evaluate(v => Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith(v)).click(), v); await p.waitForTimeout(150); const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 392, 'phone: ' + v + ' is ' + w + ' px wide at 390'); }
    ok(errs.length === 0, 'sample: page errors ' + errs.join(' | '));
    await p.close(); }
  // 2 signed in, a company holding Dash Books: it opens, saves to product books with versions, and Help has the playbook
  { const p = await br.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await route(p);
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(true) }));
    await p.goto(base + 'app-dashbooks.html'); await p.waitForTimeout(1500);
    const st = await p.evaluate(() => ({ t: document.getElementById('pageTitle').textContent, who: document.getElementById('who').innerText, rpc: window.__rpc }));
    ok(st.t === 'Today', 'signed in: opens on ' + st.t + ', not Today');
    ok(/Rita Owner/.test(st.who) && /Acme Books Co/.test(st.who), 'signed in: the header does not name the person and the company');
    ok((st.rpc || []).indexOf('dash_my_products') !== -1, 'signed in: the company is not read from dash_my_products');
    const saved = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Suppliers')).click(); await new Promise(r => setTimeout(r, 100)); Array.from(document.querySelectorAll('#main button')).find(b => b.textContent === 'New supplier').click(); await new Promise(r => setTimeout(r, 150)); const i = document.querySelector('.drawer [data-k="name"]'); i.value = 'Known Answer Supply'; i.dispatchEvent(new Event('input', { bubbles: true })); Array.from(document.querySelectorAll('.drawer button')).find(b => b.textContent === 'Add supplier').click(); await new Promise(r => setTimeout(r, 300)); document.querySelector('.drawer') && document.querySelector('.drawer').remove(); return { ins: window.__ins, list: document.getElementById('main').innerText }; });
    ok((saved.ins || []).join() === 'books', 'signed in: a new supplier was not saved as a Dash Books item: ' + saved.ins);
    const help = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Help')).click(); await new Promise(r => setTimeout(r, 100)); const a = document.querySelector('a[data-playbook]'); return a ? a.getAttribute('href') : null; });
    ok(help === 'playbooks/Dash-Books-Playbook.docx', 'Help: Download the playbook is missing (' + help + ')');
    const ts = await p.evaluate(() => Array.from(document.querySelectorAll('#nav button')).some(b => b.textContent.startsWith('Settings')));
    ok(ts, 'signed in: the owner has no Settings');
    ok(errs.length === 0, 'signed in: page errors ' + errs.join(' | '));
    await p.close(); }
  // 3 signed in, no company holds Dash Books for this person: it says so and opens nothing
  { const p = await br.newPage(); await route(p);
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(false) }));
    await p.goto(base + 'app-dashbooks.html'); await p.waitForTimeout(1500);
    const t = await p.evaluate(() => document.getElementById('main').innerText);
    ok(/no company has added you to Dash Books yet/.test(t), 'no seat: the sign-in screen does not say no company has added this person');
    await p.close(); }
  // 4 not signed in: the sign-in card offers sign in, create a password and forgot password
  { const p = await br.newPage(); await route(p);
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(true).replace("getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'Owner@Books.test'}}}})}", "getSession:function(){return Promise.resolve({data:{session:null}})}") }));
    await p.goto(base + 'app-dashbooks.html'); await p.waitForTimeout(1500);
    const t = await p.evaluate(() => document.getElementById('main').innerText);
    ok(/Sign in to Dash Books/.test(t) && /First time here\? Create your password/.test(t) && /Forgot password\?/.test(t) && /Open the sample company/.test(t), 'sign-in: a part of the sign-in card is missing');
    await p.close(); }
  ok(fs.existsSync('playbooks/Dash-Books-Playbook.docx'), 'playbooks/Dash-Books-Playbook.docx is missing');
  await br.close();
  console.log(faults.length ? 'i643: ' + faults.length + ' fault(s)\n' + faults.join('\n') : 'i643: 0 faults (36 sample screens, cash and both profit bases, Needs you, balanced journal, month close lock, signed in, no seat, sign-in card, phone)');
  process.exit(faults.length ? 1 : 0);
})();
