// Item 629 · node sweep/i629auto.js <base-url>: the refresh runs by itself after a minute and holds off while someone is typing
const {chromium}=require('playwright');const BASE=process.argv[2];
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
(async()=>{const b=await chromium.launch();
 for(const app of ['app-publishing.html','app-ascend.html']){const ctx=await b.newContext({viewport:{width:1280,height:900}});
  await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:'',contentType:'application/javascript'}));
  const p=await ctx.newPage();await p.clock.install();await p.goto(BASE+app,{waitUntil:'load'});await p.clock.runFor(1500);
  await (await p.$('button:has-text("Open the sample")')).click();await p.clock.runFor(1500);
  const mark=()=>p.evaluate(()=>{const d=document.createElement('i');d.id='mk';document.querySelector('main').appendChild(d);});const has=()=>p.evaluate(()=>!!document.getElementById('mk'));
  await mark();await p.clock.runFor(30000);const a=await has();await p.clock.runFor(45000);const b2=await has();
  // typing guard: focus a field, mark, run 75 s: must NOT refresh
  await p.evaluate(a=>{const n=a.includes('publishing')?'Titles':'Pulse check-ins';[...document.querySelectorAll('nav button')].find(x=>x.textContent.trim()===n).click();},app);await p.clock.runFor(500);await mark();await p.evaluate(()=>document.querySelectorAll('main details').forEach(d=>d.open=true));const f=await p.$('main input:not([type]), main input[type=text], main textarea');let c='no field';if(f){await f.focus();await f.type('abc');await mark();await p.clock.runFor(80000);c=await has();}
  console.log(app,'after 30 s kept:',a,'| after 75 s refreshed:',!b2,'| while typing kept:',c);await ctx.close();}
 await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
