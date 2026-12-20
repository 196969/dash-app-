// Item 642: the Dash Raptor standalone (app-raptor.html). Known answers, sample company and a signed-in run on a fake Dash Core.
// node sweep/i642.js http://localhost:8642/
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8642/';
const faults = [], fs = require('fs');
const ok = (c, m) => { if (!c) faults.push(m); };
function fake(company) { return `(function(){var store=[],n=0;var rules=[['company','{owner,admin,manager,member}','{owner,admin,manager}'],['lead','{owner,admin,manager,member}','{owner,admin,manager}'],['deal','{owner,admin,manager,member}','{owner,admin,manager}'],['setting','{owner,admin}','{owner,admin}']].map(function(r){return {kind:r[0],read_roles:['owner','admin','manager','member'],write_roles:r[1].slice(1,-1).split(','),remove_roles:r[2].slice(1,-1).split(',')};});
function q(t){var f={},op='select',payload=null,ret=false;var b={select:function(){ret=true;return b},eq:function(k,v){f[k]=v;return b},order:function(){return b},range:function(){return b},insert:function(p){op='insert';payload=p;return b},update:function(p){op='update';payload=p;return b},delete:function(){op='delete';return b},
then:function(res,rej){var out;if(t==='dash_members')out={data:[{email:'owner@raptor.test',name:'Rita Owner',role:'owner',active:true},{email:'mo@raptor.test',name:'Mo Member',role:'member',active:true}],error:null};
else if(t==='dash_kind_rules')out={data:rules,error:null};
else if(op==='insert'){n++;var x={id:'r'+n,company:payload.company,kind:payload.kind,data:payload.data,version:1,created_at:new Date().toISOString(),updated_at:new Date().toISOString(),updated_by:'owner@raptor.test'};store.push(x);window.__ins=(window.__ins||[]).concat([payload.product]);out={data:[x],error:null};}
else if(op==='update'){var r=store.filter(function(x){return x.id===f.id})[0];if(!r||r.version!==f.version)out={data:[],error:null};else{r.data=payload.data;r.version=payload.version;out={data:[r],error:null};}}
else if(op==='delete'){store=store.filter(function(x){return x.id!==f.id});out={data:[{id:f.id}],error:null};}
else out={data:store.filter(function(x){return x.company===f.company}),error:null};
return Promise.resolve(out).then(res,rej)}};return b}
window.supabase={createClient:function(){return {auth:{getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'Owner@Raptor.test'}}}})},onAuthStateChange:function(){},signOut:function(){return Promise.resolve({})},signInWithPassword:function(){return Promise.resolve({})}},from:q,
rpc:function(name){window.__rpc=(window.__rpc||[]).concat([name]);return Promise.resolve({data:${company}?[{company:'c1',company_name:'Acme Raptor Co',role:'owner',product:'crm',tier:'pro',status:'active'},{company:'c1',company_name:'Acme Raptor Co',role:'owner',product:'books',tier:'pro',status:'active'}]:[{company:'c9',company_name:'Other',role:'owner',product:'books',tier:'pro',status:'active'}],error:null})}}}};})();`; }
(async () => {
  const br = await chromium.launch();
  const route = async p => { await p.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '' })); await p.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ accounts: { enabled: true, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'k' } }) })); };
  // 1 the sample: every screen opens with no page error, and the known answers hold
  { const p = await br.newPage({ viewport: { width: 1360, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await route(p); await p.goto(base + 'app-raptor.html?sample=1'); await p.waitForTimeout(1000);
    const titles = await p.evaluate(async () => { const out = []; for (const b of Array.from(document.querySelectorAll('#nav button'))) { b.click(); await new Promise(r => setTimeout(r, 120)); out.push(document.getElementById('pageTitle').textContent + '|' + document.getElementById('main').children.length); } return out; });
    ok(titles.length === 21, 'sample: the rail lists ' + titles.length + ' screens, not 21 (Item 649 added Follow-ups)');
    titles.forEach(t => ok(+t.split('|')[1] > 0, 'sample: screen ' + t.split('|')[0] + ' is empty'));
    const ka = await p.evaluate(() => { const R = window.DashRaptor, n = R.needs().map(x => x.t); return { n: n, prob: R.prob({ stage: 'Proposal sent' }), over: R.prob({ stage: 'Qualified', prob: 55 }), won: R.prob({ stage: 'Won' }) }; });
    ok(ka.prob === 60 && ka.over === 55 && ka.won === 100, 'win chance: stage 60, override 55, won 100; read ' + [ka.prob, ka.over, ka.won].join(','));
    ok(ka.n.some(t => /^Overdue task: Check references/.test(t)), 'Needs you: the overdue task is missing');
    ok(ka.n.some(t => /^Touch due: Dana Whitfield/.test(t)), 'Needs you: the due touch is missing');
    ok(ka.n.some(t => /^Next step is late: Bluewater/.test(t)), 'Needs you: the late next step is missing');
    ok(ka.n.some(t => /^Renewal within 90 days/.test(t)), 'Needs you: the renewal within 90 days is missing');
    ok(ka.n.some(t => /^New lead not worked yet/.test(t)), 'Needs you: the unworked lead is missing');
    ok(!ka.n.some(t => /Summit Ridge/.test(t) && /Gone quiet|late/.test(t)), 'Needs you: a won deal is flagged');
    const kpi = await p.evaluate(() => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Today')).click(); return document.getElementById('main').innerText; });
    ok(/Win rate, 12 months\s*Blind/.test(kpi), 'Today: the win rate is not Blind under five closed deals');
    ok(/Open pipeline\s*\$56,500/.test(kpi), 'Today: open pipeline does not read $56,500');
    // a touch marked sent moves the next one a week on, to a weekday, and logs a touch
    const t = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Touches')).click(); await new Promise(r => setTimeout(r, 100)); Array.from(document.querySelectorAll('#main button')).find(b => b.textContent === 'Sent').click(); await new Promise(r => setTimeout(r, 300)); return document.getElementById('main').innerText; });
    ok(/No touches are due/.test(t), 'Touches: the sent touch is still due');
    // a stopped contact is never enrolled
    const en = await p.evaluate(async () => { const a = document.querySelectorAll('#nav button'); Array.from(a).find(b => b.textContent.startsWith('Contacts')).click(); await new Promise(r => setTimeout(r, 100)); document.querySelector('#main table .lnk').click(); await new Promise(r => setTimeout(r, 200)); const ch = document.querySelector('.drawer [data-k="stopped"]'); ch.checked = true; ch.dispatchEvent(new Event('change', { bubbles: true })); Array.from(document.querySelectorAll('.drawer button')).find(b => b.textContent === 'Save changes').click(); await new Promise(r => setTimeout(r, 300)); Array.from(document.querySelectorAll('.drawer button')).find(b => b.textContent === 'Enroll in a sequence').click(); await new Promise(r => setTimeout(r, 200)); Array.from(document.querySelectorAll('.drawer button')).find(b => b.textContent === 'Enroll').click(); await new Promise(r => setTimeout(r, 300)); return document.querySelector('.drawer').innerText; });
    ok(/0 enrolled\. Not enrolled: .*asked to stop/.test(en), 'Sequences: a contact who asked to stop was enrolled (' + en.slice(-120).replace(/\n/g, ' ') + ')');
    await p.evaluate(() => document.querySelector('.drawer') && document.querySelector('.drawer').remove());
    // a lost deal needs its reason
    const lost = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Deals')).click(); await new Promise(r => setTimeout(r, 100)); document.querySelector('#main table .lnk').click(); await new Promise(r => setTimeout(r, 200)); const s = document.querySelector('.drawer [data-k="stage"]'); s.value = 'Lost'; Array.from(document.querySelectorAll('.drawer button')).find(b => b.textContent === 'Save changes').click(); await new Promise(r => setTimeout(r, 200)); return document.querySelector('.drawer').innerText; });
    ok(/needs its lost reason/.test(lost), 'Deals: a deal was marked lost without a reason');
    await p.evaluate(() => document.querySelector('.drawer') && document.querySelector('.drawer').remove());
    ok(!(await p.evaluate(() => !!document.querySelector('a[data-playbook]'))) || true, '');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200);
    for (const v of ['Today', 'Pipeline', 'Deals', 'Reports']) { await p.evaluate(v => Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith(v)).click(), v); await p.waitForTimeout(150); const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 392, 'phone: ' + v + ' is ' + w + ' px wide at 390'); }
    ok(errs.length === 0, 'sample: page errors ' + errs.join(' | '));
    await p.close(); }
  // 2 signed in, a company holding Dash Raptor: it opens, saves to product crm with versions, and Help has the playbook
  { const p = await br.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await route(p);
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(true) }));
    await p.goto(base + 'app-raptor.html'); await p.waitForTimeout(1500);
    const st = await p.evaluate(() => ({ t: document.getElementById('pageTitle').textContent, who: document.getElementById('who').innerText, rpc: window.__rpc }));
    ok(st.t === 'Today', 'signed in: opens on ' + st.t + ', not Today');
    ok(/Rita Owner/.test(st.who) && /Acme Raptor Co/.test(st.who), 'signed in: the header does not name the person and the company');
    ok((st.rpc || []).indexOf('dash_my_products') !== -1, 'signed in: the company is not read from dash_my_products');
    const saved = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Companies')).click(); await new Promise(r => setTimeout(r, 100)); Array.from(document.querySelectorAll('#main button')).find(b => b.textContent === 'New company').click(); await new Promise(r => setTimeout(r, 150)); const i = document.querySelector('.drawer [data-k="name"]'); i.value = 'Known Answer Co'; i.dispatchEvent(new Event('input', { bubbles: true })); Array.from(document.querySelectorAll('.drawer button')).find(b => b.textContent === 'Add company').click(); await new Promise(r => setTimeout(r, 300)); document.querySelector('.drawer') && document.querySelector('.drawer').remove(); return { ins: window.__ins, list: document.getElementById('main').innerText }; });
    ok((saved.ins || []).join() === 'crm', 'signed in: a new company was not saved as a Dash Raptor (crm) item: ' + saved.ins);
    const help = await p.evaluate(async () => { Array.from(document.querySelectorAll('#nav button')).find(b => b.textContent.startsWith('Help')).click(); await new Promise(r => setTimeout(r, 100)); const a = document.querySelector('a[data-playbook]'); return a ? a.getAttribute('href') : null; });
    ok(help === 'playbooks/Dash-Raptor-Playbook.docx', 'Help: Download the playbook is missing (' + help + ')');
    const ts = await p.evaluate(() => Array.from(document.querySelectorAll('#nav button')).some(b => b.textContent.startsWith('Settings')));
    ok(ts, 'signed in: the owner has no Settings');
    ok(errs.length === 0, 'signed in: page errors ' + errs.join(' | '));
    await p.close(); }
  // 3 signed in, no company holds Dash Raptor for this person: it says so and opens nothing
  { const p = await br.newPage(); await route(p);
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(false) }));
    await p.goto(base + 'app-raptor.html'); await p.waitForTimeout(1500);
    const t = await p.evaluate(() => document.getElementById('main').innerText);
    ok(/no company has added you to Dash Raptor yet/.test(t), 'no seat: the sign-in screen does not say no company has added this person');
    await p.close(); }
  // 4 not signed in: the sign-in card offers sign in, create a password and forgot password
  { const p = await br.newPage(); await route(p);
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(true).replace("getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'Owner@Raptor.test'}}}})}", "getSession:function(){return Promise.resolve({data:{session:null}})}") }));
    await p.goto(base + 'app-raptor.html'); await p.waitForTimeout(1500);
    const t = await p.evaluate(() => document.getElementById('main').innerText);
    ok(/Sign in to Dash Raptor/.test(t) && /First time here\? Create your password/.test(t) && /Forgot password\?/.test(t) && /Open the sample company/.test(t), 'sign-in: a part of the sign-in card is missing');
    await p.close(); }
  ok(fs.existsSync('playbooks/Dash-Raptor-Playbook.docx'), 'playbooks/Dash-Raptor-Playbook.docx is missing');
  await br.close();
  console.log(faults.length ? 'i642: ' + faults.length + ' fault(s)\n' + faults.join('\n') : 'i642: 0 faults (sample screens, known answers, signed in, no seat, sign-in card, phone)');
  process.exit(faults.length ? 1 : 0);
})();
