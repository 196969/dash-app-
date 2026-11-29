// Item 501 · node sweep/grounds.js <index-url> <out.json>. Known answers for the ground view on BD command.
// The HOT Leads pages are served from a fixture, so the answer is fixed: two markets, seven rows, one market page that must be skipped.
//   Food & Beverage Processing 3 leads, 2 A-tier · Manufacturing & Industrial 1, 1 · Distribution & Wholesale 1, 0 · Unclassified 2, 1
//   Total 7 leads, 4 A-tier · food call order starts "1. Alpha · 1 A-tier of 2 food leads"
// Item 505: a known walk-through on Service offerings picks exactly three catalog services.
const {chromium}=require('playwright');const fs=require('fs');
const URL_=process.argv[2];const OUT=process.argv[3]||'grounds.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const row=(label,cls,txt)=>'<tr><td class="num">1</td><td><strong>Plant</strong><div class="sub">'+label+'</div></td><td>City</td><td><span class="tier t'+cls+'">'+(txt||cls)+'</span></td></tr>';
const page=rows=>'<html><body><table><tbody id="tb">'+rows.join('')+'</tbody></table></body></html>';
const FX={'index.html':'<a href="alpha.html">a</a><a href="alpha-archive.html">a</a><a href="beta.html">b</a><a href="beta-archive.html">b</a><a href="gamma.html">g</a><a href="gamma-expansion.html">g</a>',
 'alpha.html':page([row('Craft · food','A'),row('Brewery · food','B'),row('Paving · svc','A'),row('Manufacturing &amp; Industrial','A')]),
 'beta.html':page([row('Food &amp; Beverage Processing','A'),row('Medical · Tampa Bay','B'),row('Distribution &amp; Wholesale','A','B')]),
 'gamma.html':page([row('Brewery · food','A')])};
const WANT=[['Food & Beverage Processing','3','2','67%'],['Manufacturing & Industrial','1','1','100%'],['Distribution & Wholesale','1','0','0%'],['Unclassified','2','1','50%']];
(async()=>{const bad=[];const R={};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1');localStorage.removeItem('dash.grounds.v1')}catch(e){}");
await ctx.route('**/hotleads-repo/**',r=>{const f=r.request().url().split('/hotleads-repo/')[1].split('?')[0];return FX[f]?r.fulfill({status:200,contentType:'text/html',body:FX[f]}):r.fulfill({status:404,body:'no'});});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL_.replace(/#.*$/,'')+'#bdcommand',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(4000);
const c=p.locator('main [aria-label="Grounds from the market pages"]');if(!await c.count())throw new Error('no ground card on BD command');
R.before=(await c.innerText()).replace(/\s+/g,' ').slice(0,200);if(!/Not run/.test(R.before))bad.push('before reading, the card does not say Not run');
await c.locator('button',{hasText:'Read the market pages'}).click();for(let i=0;i<30;i++){await sleep(500);if(!/Reading/.test(await c.innerText()))break;}
const t=(await c.innerText()).replace(/\s+/g,' ');R.text=t.slice(0,1500);
if(!/from 2 HOT Leads market pages/.test(t))bad.push('the card did not read exactly the 2 market pages the index lists');
for(const [g,l,a,r] of WANT){const re=new RegExp(g.replace(/[&]/g,'&')+' '+l+' '+a+' '+r);if(!re.test(t))bad.push('grounds: '+g+' does not read '+l+' leads, '+a+' A-tier, '+r);}
if(!/7 leads · 4 A-tier/.test(t))bad.push('grounds: total does not read 7 leads · 4 A-tier');
if(!/1\. Alpha · 1 A-tier of 2 food leads/.test(t))bad.push('grounds: food call order does not start with Alpha');
await p.evaluate(()=>{location.hash='offerings'});await sleep(2500);const w=p.locator('main [aria-label="Walk-through to proposal"]');
if(!await w.count())bad.push('memo: no walk-through card on Service offerings');else{await w.locator('textarea').fill('We talked through monthly bookkeeping, payroll processing with the payroll-tax filing, and they want a fractional chief financial officer three days a month.');await w.locator('textarea').dispatchEvent('change');await sleep(300);await w.locator('button').click();await sleep(800);
R.memo=(await w.innerText()).replace(/\s+/g,' ');if(!/Picked from the walk-through: Fractional Chief Financial Officer · Monthly bookkeeping · Payroll processing and payroll-tax filing\./.test(R.memo))bad.push('memo: walk-through picked "'+R.memo.slice(0,200)+'", wanted exactly the CFO seat, monthly bookkeeping and payroll processing');}
if(errs.length)bad.push('page error '+errs[0].slice(0,100));
}catch(e){bad.push('grounds run failed: '+String(e.message||e).replace(/\s+/g,' ').slice(0,160));}finally{if(b)await b.close();}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log('grounds: '+(bad.length?'faults '+bad.join('; ').replace(/\s+/g,' '):'fixture of 2 markets reads its known answer, food order and total; the walk-through picks its 3 known services'));process.exit(bad.length?1:0);})();
