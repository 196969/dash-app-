// A service worker on a dashriteadvisory.com address serves the newest page on the first load after a change.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();let ver='ONE';
const SW=fs.readFileSync(__dirname+'/../sw.js','utf8');
await ctx.route('https://books.dashriteadvisory.com/**',r=>{const u=r.request().url();if(u.endsWith('/sw.js'))return r.fulfill({status:200,contentType:'application/javascript',body:SW});return r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>'+ver+'</title><script>navigator.serviceWorker.register("sw.js")<\/script>'});});
const p=await ctx.newPage();await p.goto('https://books.dashriteadvisory.com/');await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(800);
const ctrl=await p.evaluate(()=>!!navigator.serviceWorker.controller);
ver='TWO';await p.reload();await p.waitForTimeout(500);const t=await p.title();
console.log(ctrl&&t==='TWO'?'sw: 0 faults (controlled page shows the new build on the first load)':'sw: fault controlled='+ctrl+' title='+t);await b.close()})();
