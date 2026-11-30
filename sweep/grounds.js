// Item 501 · node sweep/grounds.js <index-url> <out.json>. Known answers for the ground view on BD command.
// The HOT Leads pages are served from a fixture, so the answer is fixed: two markets, seven rows, one market page that must be skipped.
//   Food & Beverage Processing 3 leads, 2 A-tier · Manufacturing & Industrial 1, 1 · Distribution & Wholesale 1, 0 · Unclassified 2, 1
//   Total 7 leads, 4 A-tier · food call order starts "1. Alpha · 1 A-tier of 2 food leads"
// Item 505: a known walk-through on Service offerings picks exactly three catalog services (keyword path, Bella unreachable).
// Item 508: with Bella answering from a fixture, only listed services are taken; a spoken call note is held for approval, and Save files it.
// Item 518: service workers are blocked so the fixture route sees every fetch; with playwright 1.47.2 (the CI pin) a service worker answered first and the run read HTTP 404.
const {chromium}=require('playwright');const fs=require('fs');
const URL_=process.argv[2];const OUT=process.argv[3]||'grounds.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const row=(label,cls,txt)=>'<tr><td class="num">1</td><td><strong>Plant</strong><div class="sub">'+label+'</div></td><td>City</td><td><span class="tier t'+cls+'">'+(txt||cls)+'</span></td></tr>';
const page=rows=>'<html><body><table><tbody id="tb">'+rows.join('')+'</tbody></table></body></html>';
const FX={'index.html':'<a href="alpha.html">a</a><a href="alpha-archive.html">a</a><a href="beta.html">b</a><a href="beta-archive.html">b</a><a href="gamma.html">g</a><a href="gamma-expansion.html">g</a>',
 'alpha.html':page([row('Craft · food','A'),row('Brewery · food','B'),row('Paving · svc','A'),row('Manufacturing &amp; Industrial','A')]),
 'beta.html':page([row('Food &amp; Beverage Processing','A'),row('Medical · Tampa Bay','B'),row('Distribution &amp; Wholesale','A','B')]),
 'gamma.html':page([row('Brewery · food','A')])};
const WANT=[['Food & Beverage Processing','3','2','67%'],['Manufacturing & Industrial','1','1','100%'],['Distribution & Wholesale','1','0','0%'],['Unclassified','2','1','50%']];
(async()=>{const bad=[];const R={};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900},serviceWorkers:'block'});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1');localStorage.removeItem('dash.grounds.v1')}catch(e){}");
await ctx.route('**/hotleads-repo/**',r=>{const f=r.request().url().split('/hotleads-repo/')[1].split('?')[0];return FX[f]?r.fulfill({status:200,contentType:'text/html',body:FX[f]}):r.fulfill({status:404,body:'no'});});
let pickN=0;await ctx.route('**/api/intent',async r=>{const q=r.request();if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'POST, OPTIONS'}});let b={};try{b=JSON.parse(q.postData()||'{}')}catch(e){}const H={'content-type':'application/json','access-control-allow-origin':'*'};
 if(b.kind==='pick'){pickN++;return pickN===1?r.fulfill({status:503,headers:H,body:'{"ok":false,"error":"not_configured"}'}):r.fulfill({status:200,headers:H,body:JSON.stringify({ok:true,picks:['Monthly bookkeeping','Fractional Chief Financial Officer','Not a real service']})});}
 if(/PlantVoice/.test(b.q||''))return r.fulfill({status:200,headers:H,body:JSON.stringify({ok:true,action:'do:logcall',args:{company:'PlantVoice Foods',note:'Interested in pricing',when:'Friday'},why:'plant',confidence:0.9})});
 return r.fulfill({status:200,headers:H,body:'{"ok":true,"action":"none","why":"plant","confidence":0}'});});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL_.replace(/#.*$/,'')+'#bdcommand',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(4000);
const c=p.locator('main [aria-label="Grounds from the market pages"]');if(!await c.count())throw new Error('no ground card on BD command');
R.before=(await c.innerText()).replace(/\s+/g,' ').slice(0,200);if(!/Not run/.test(R.before))bad.push('before reading, the card does not say Not run');
await c.locator('button',{hasText:'Read the market pages'}).click();for(let i=0;i<60;i++){await sleep(500);const _t=await c.innerText();if(/HOT Leads market pages\./.test(_t)||/Not run \u2014 (?!press)/.test(_t))break;}   /* Item 508: wait for the reading to finish, not just to start (slow CI machines) */
const t=(await c.innerText()).replace(/\s+/g,' ');R.text=t.slice(0,1500);
if(!/from 2 HOT Leads market pages/.test(t))bad.push('the card did not read exactly the 2 market pages the index lists');
for(const [g,l,a,r] of WANT){const re=new RegExp(g.replace(/[&]/g,'&')+' '+l+' '+a+' '+r);if(!re.test(t))bad.push('grounds: '+g+' does not read '+l+' leads, '+a+' A-tier, '+r);}
if(!/7 leads · 4 A-tier/.test(t))bad.push('grounds: total does not read 7 leads · 4 A-tier');
if(!/1\. Alpha · 1 A-tier of 2 food leads/.test(t))bad.push('grounds: food call order does not start with Alpha');
await p.evaluate(()=>{location.hash='offerings'});await sleep(2500);const w=p.locator('main [aria-label="Walk-through to proposal"]');
if(!await w.count())bad.push('memo: no walk-through card on Service offerings');else{await w.locator('textarea').fill('We talked through monthly bookkeeping, payroll processing with the payroll-tax filing, and they want a fractional chief financial officer three days a month.');await w.locator('textarea').dispatchEvent('change');await sleep(300);await w.locator('button').click();await sleep(800);
R.memo=(await w.innerText()).replace(/\s+/g,' ');if(!/by keyword[^:]*: Fractional Chief Financial Officer · Monthly bookkeeping · Payroll processing and payroll-tax filing\./.test(R.memo))bad.push('memo: walk-through picked "'+R.memo.slice(0,200)+'", wanted exactly the CFO seat, monthly bookkeeping and payroll processing');
await w.locator('button').click();await sleep(1200);R.memo2=(await w.innerText()).replace(/\s+/g,' ');if(!/Picked by Bella from the walk-through: Monthly bookkeeping · Fractional Chief Financial Officer\./.test(R.memo2))bad.push('memo: Bella\'s picks were not taken from the list only ("'+R.memo2.slice(0,200)+'")');}
await p.evaluate(()=>{location.hash='askdash'});await sleep(2500);const ai=p.locator('main input[aria-label="Which clients have the highest gross margin?"]');
if(!await ai.count())bad.push('draft: no ask box');else{await ai.fill('log that I called PlantVoice Foods, interested in pricing, follow up Friday');await p.locator('main button').filter({hasText:/^\s*Ask\s*$/}).first().click();
 for(let i=0;i<15;i++){await sleep(700);if(await p.locator('main [aria-label="Held for your approval"]').count())break;}const dc=p.locator('main [aria-label="Held for your approval"]');
 if(!await dc.count())bad.push('draft: a spoken call note was not held for approval');else{R.draft=(await dc.innerText()).replace(/\s+/g,' ');if(!/Company: PlantVoice Foods/.test(R.draft)||!/Follow-up: Friday/.test(R.draft))bad.push('draft: held note reads "'+R.draft.slice(0,160)+'"');
  await dc.locator('button',{hasText:'Save'}).click();await sleep(900);await p.evaluate(()=>{location.hash='commslog'});await sleep(2200);if(!/PlantVoice Foods/.test(await p.locator('main').innerText()))bad.push('draft: Save did not put the call note in the comms log');}}
if(errs.length)bad.push('page error '+errs[0].slice(0,100));
}catch(e){bad.push('grounds run failed: '+String(e.message||e).replace(/\s+/g,' ').slice(0,160));}finally{if(b)await b.close();}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log('grounds: '+(bad.length?'faults '+bad.join('; ').replace(/\s+/g,' '):'fixture of 2 markets reads its known answer, food order and total; the walk-through picks its 3 known services by keyword and takes only listed services from Bella; a spoken call note is held and saved to the comms log'));process.exit(bad.length?1:0);})();
