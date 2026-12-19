// Item 637: Sign out works even when the server already ended the sign-in (after a password change),
// and a dead sign-in found at start goes straight to the sign-in screen.
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8623/';
const faults = [];
const fs = require('fs');
function grab(f) { const t = fs.readFileSync(__dirname + '/' + f, 'utf8'); const m = t.match(/const FAKE=`([\s\S]*?)`;/); return m[1]; }
const REAL = { 'app-publishing.html': grab('publishing.js'), 'app-ascend.html': grab('ascend.js') };
function fake(dead, email) { return `window.supabase={createClient:function(){var q=function(t){var b={select:function(){return b},eq:function(){return b},order:function(){return b},limit:function(){return Promise.resolve({data:t==='pub_houses'||t==='ascend_companies'?[]:[],error:null})},then:function(r){return Promise.resolve({data:[],error:null}).then(r)}};return b};
return {auth:{getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'${email}'}}}})},
getUser:function(){return Promise.resolve(${dead}?{data:{user:null},error:{status:403,message:'Session from session_id claim in JWT does not exist'}}:{data:{user:{id:'u1'}},error:null})},
signOut:function(o){window.__so=(window.__so||[]).concat([o&&o.scope||'default']);return Promise.resolve(o&&o.scope==='local'?{error:null}:{error:{status:403,message:'Session from session_id claim in JWT does not exist'}})},
signInWithPassword:function(){return Promise.resolve({})},signInWithOtp:function(){return Promise.resolve({})},onAuthStateChange:function(){}},from:q,rpc:function(){return Promise.resolve({data:0,error:null})}}}};`; }
(async () => {
  const br = await chromium.launch();
  for (const [page_, email, file] of [['app-publishing.html','owner@pub.test','Dash-Publishing-Playbook.docx'],['app-ascend.html','admin@acme.test','Dash-Ascend-Playbook.docx']]) {
    const ctx = await br.newContext(); const p = await ctx.newPage();
    await p.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ accounts: { enabled: true, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'k' } }) }));
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: REAL[page_] }));
    await p.goto(base + page_); await p.waitForTimeout(2500);
    await p.evaluate(() => { var b = Array.from(document.querySelectorAll('button')).filter(x => x.textContent.trim() === 'Help')[0]; if (b) b.click(); });
    await p.waitForTimeout(800);
    const href = await p.evaluate(() => { var a = document.querySelector('a[data-playbook]'); return a ? a.getAttribute('href') : null; });
    if (!href || href.indexOf('/playbooks/' + file) < 0) faults.push(page_ + ': signed in, Help has no Download the playbook (' + href + ')');
    if (!require('fs').existsSync('playbooks/' + file)) faults.push('playbooks/' + file + ' is missing');
    await ctx.close();
    // the sample: no playbook card
    const c2 = await br.newContext(); const q = await c2.newPage();
    await q.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ accounts: { enabled: true, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'k' } }) }));
    await q.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(false, email).replace("getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'" + email + "'}}}})}", "getSession:function(){return Promise.resolve({data:{session:null}})}") }));
    await q.goto(base + page_); await q.waitForTimeout(2000);
    await q.evaluate(() => { var b = Array.from(document.querySelectorAll('button')).filter(x => /^Open the sample/.test(x.textContent.trim()))[0]; if (b) b.click(); });
    await q.waitForTimeout(1000);
    await q.evaluate(() => { var b = Array.from(document.querySelectorAll('button')).filter(x => x.textContent.trim() === 'Help')[0]; if (b) b.click(); });
    await q.waitForTimeout(800);
    const n = await q.evaluate(() => [document.querySelectorAll('a[data-playbook]').length, /Glossary/.test(document.body.innerText)]);
    if (!n[1]) faults.push(page_ + ': the sample did not reach Help'); else if (n[0]) faults.push(page_ + ': the sample shows the playbook');
    await c2.close();
  }
  await br.close();
  console.log(faults.length ? 'FAULTS ' + JSON.stringify(faults) : 'i638: 0 faults');
})();
