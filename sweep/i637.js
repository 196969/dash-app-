// Item 637: Sign out works even when the server already ended the sign-in (after a password change),
// and a dead sign-in found at start goes straight to the sign-in screen.
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8623/';
const faults = [];
function fake(dead, email) { return `window.supabase={createClient:function(){var q=function(t){var b={select:function(){return b},eq:function(){return b},order:function(){return b},limit:function(){return Promise.resolve({data:t==='pub_houses'||t==='ascend_companies'?[]:[],error:null})},then:function(r){return Promise.resolve({data:[],error:null}).then(r)}};return b};
return {auth:{getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'${email}'}}}})},
getUser:function(){return Promise.resolve(${dead}?{data:{user:null},error:{status:403,message:'Session from session_id claim in JWT does not exist'}}:{data:{user:{id:'u1'}},error:null})},
signOut:function(o){window.__so=(window.__so||[]).concat([o&&o.scope||'default']);return Promise.resolve(o&&o.scope==='local'?{error:null}:{error:{status:403,message:'Session from session_id claim in JWT does not exist'}})},
signInWithPassword:function(){return Promise.resolve({})},signInWithOtp:function(){return Promise.resolve({})},onAuthStateChange:function(){}},from:q,rpc:function(){return Promise.resolve({data:0,error:null})}}}};`; }
(async () => {
  const br = await chromium.launch(); 
  for (const [page_, email] of [['app-publishing.html','owner@pub.test'],['app-ascend.html','admin@acme.test']]) {
    const ctx = await br.newContext(); const p = await ctx.newPage();
    await p.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ accounts: { enabled: true, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'k' } }) }));
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fake(true, email) }));
    await p.addInitScript(() => { try { localStorage.setItem('sb-abc123-auth-token', '{"dead":1}'); } catch (e) {} });
    await p.goto(base + page_); await p.waitForTimeout(2500);
    const txt = await p.evaluate(() => document.body.innerText);
    if (!/sign-in ended/i.test(txt)) faults.push(page_ + ': a dead sign-in at start does not show the sign-in screen with the reason');
    const so = await p.evaluate(() => window.__so || []);
    if (so.indexOf('local') === -1) faults.push(page_ + ': a dead sign-in is not ended on this device');
    await ctx.close();
  }
  // the sign-out button itself, with a session the server ended after the page opened
  for (const [page_, email] of [['app-publishing.html','owner@pub.test'],['app-ascend.html','admin@acme.test']]) {
    const ctx = await br.newContext(); const p = await ctx.newPage();
    await p.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ accounts: { enabled: true, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'k' } }) }));
    const body = fake(false, email);
    await p.route('https://cdn.jsdelivr.net/**', r => r.fulfill({ status: 200, contentType: 'application/javascript', body }));
    await p.goto(base + page_); await p.waitForTimeout(2500);
    const ok = await p.evaluate(() => typeof window.__dashAuth === 'object');
    if (!ok) { faults.push(page_ + ': the app did not start with a live sign-in'); await ctx.close(); continue; }
    await p.evaluate(() => localStorage.setItem('sb-abc123-auth-token', '{"dead":1}'));
    const nav = p.waitForEvent('load', { timeout: 8000 }).catch(() => null);
    await p.evaluate(() => { var b = Array.from(document.querySelectorAll('button')).filter(x => /^Sign out/.test(x.textContent))[0]; if (b) b.click(); else window.__nobtn = 1; });
    const reloaded = await nav;
    if (!reloaded) faults.push(page_ + ': Sign out did not reload the page');
    const left = await p.evaluate(() => localStorage.getItem('sb-abc123-auth-token'));
    // after reload the fake re-adds nothing; the stored token must be gone
    if (left) faults.push(page_ + ': Sign out left the stored sign-in in the browser');
    await ctx.close();
  }
  await br.close();
  console.log(faults.length ? 'FAULTS ' + JSON.stringify(faults) : 'i637: 0 faults');
})();
