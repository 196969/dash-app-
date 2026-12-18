// Item 598 · node sweep/i598.js <index-url> <out.json>
// The Dash Legal header and the in-house gap registers, by known answer through their own forms:
//  · Legal sits between Books and People; every Item 598 screen opens with no page error and none runs off the edge at 390 px;
//  · Ownership register: 60% and 30% on one entity reads "not totaling 100%", and adding 10% clears it;
//  · Entities: an annual report dated in the past reads past due; Insurance adds the premiums;
//  · Win/loss: one won and one lost reads a 50% win rate; Placements: 25% of $200,000 reads a $50,000 fee and no invoice is flagged;
//  · Employee paperwork: a W-2 hire with two of six dates reads incomplete; Change orders: work started with no approval is flagged;
//  · Time off: three approved days read against the person.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3]||'/tmp/i598.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const KEYS=['lgentity','lgminutes','lgowner','lgip','lginsure','lglicense','lgoblig','lgdispute','lgprivacy','lgcounsel','hrleave','hrbenefit','hrhandbook','hrpaper','dchange','dlesson','cloff','winloss','exslate','explace','grdnc'];
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1300);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();const tag=await e.evaluate(x=>x.tagName);if(tag==='SELECT')await e.selectOption(v);else{await e.fill(v);await e.press('Tab');}await sleep(150);};
 const read=async n=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(n);return i<0?'MISSING':L[i+1];},n);
 const click=async t=>{await p.locator('main button',{hasText:t}).first().click();await sleep(700);};
 R.headers=await p.$$eval('aside button.nav-dd',bs=>bs.map(x=>x.dataset.dd));const bi=R.headers.indexOf('Books'),li=R.headers.indexOf('Legal'),pi=R.headers.indexOf('People');
 if(!(bi>=0&&li===bi+1&&pi===li+1))bad.push('i598: Legal does not sit between Books and People ('+R.headers.join(', ')+')');
 for(const id of KEYS){errs.length=0;await go(id);const ok=await p.evaluate(()=>!!document.querySelector('main .x560-tool, main .card-kicker'));if(!ok)bad.push('i598: '+id+' did not render');if(errs.length)bad.push('i598: '+id+' page error '+errs[0]);}
 await go('lgowner');for(const [h,s] of [['Plant A','60'],['Plant B','30']]){await fill('Entity','Plant LLC');await fill('Owner',h);await fill('Share (%)',s);await click('Add the owner');}
 R.own1=await read('Entities not totaling 100%');if(R.own1!=='Plant LLC')bad.push('i598: ownership at 90% reads "'+R.own1+'", wanted Plant LLC');
 await fill('Entity','Plant LLC');await fill('Owner','Plant C');await fill('Share (%)','10');await click('Add the owner');R.own2=await read('Entities not totaling 100%');if(R.own2!=='None')bad.push('i598: ownership at 100% reads "'+R.own2+'", wanted None');
 await go('lgentity');await fill('Entity','Plant LLC');await fill('State of registration','Florida');await fill('Next annual report due','2020-05-01');await click('Add the entity');R.ent=await read('Annual reports past due');if(!/^Plant LLC/.test(R.ent||''))bad.push('i598: a 2020 annual report reads "'+R.ent+'", wanted past due');
 await go('lginsure');for(const v of ['1200','800']){await fill('Coverage','General liability');await fill('Annual premium ($)',v);await click('Add the policy');}R.prem=await read('Annual premiums');if(R.prem!=='$2,000')bad.push('i598: premiums read "'+R.prem+'", wanted $2,000');
 await go('winloss');for(const [d,r] of [['Plant W','Won'],['Plant L','Lost']]){await fill('Deal',d);await fill('Result',r);await fill('Value ($)','5000');await click('Review the deal');}R.win=await read('Win rate');if(R.win!=='50% (1 of 2 decided)')bad.push('i598: win rate reads "'+R.win+'"');
 await go('explace');await fill('Search','Plant S');await fill('Client','Plant Co');await fill('Placed candidate','Plant X');await fill('Fee basis (%)','25');await fill('First-year cash compensation ($)','200000');await click('Record the placement');
 R.fee=await read('Fees worked on placements');if(R.fee!=='$50,000')bad.push('i598: the placement fee reads "'+R.fee+'", wanted $50,000');R.noinv=await read('Placed without a Books invoice');if(!/Plant X/.test(R.noinv||''))bad.push('i598: no-invoice reads "'+R.noinv+'"');
 await go('hrpaper');await fill('Person','Plant P');await fill('Type','W-2 employee');await fill('Offer or agreement signed','2026-12-01');await fill('W-4 or W-9 received','2026-12-01');await click('Add the person');R.ppr=await read('Paperwork incomplete');if(!/Plant P .*2 of 6 complete/.test(R.ppr||''))bad.push('i598: paperwork reads "'+R.ppr+'"');
 await go('dchange');await fill('Engagement','Plant E');await fill('What changed','Plant scope');await fill('Work started','Yes');await click('Raise the change');R.chg=await read('Work started before approval');if(!/Plant E/.test(R.chg||''))bad.push('i598: unsigned change reads "'+R.chg+'"');
 await go('hrleave');await fill('Person','Plant V');await fill('Type','Vacation');await fill('First day','2026-12-21');await fill('Working days','3');await fill('Status','Approved');await click('Log the request');R.lv=await read('Days used by person');if(R.lv!=='Plant V 3')bad.push('i598: days used reads "'+R.lv+'"');
 await p.setViewportSize({width:390,height:844});for(const id of KEYS){await go(id);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>400)bad.push('i598: '+id+' runs off the edge at 390 px ('+w+')');}
}catch(e){bad.push('i598: '+String(e.message||e).slice(0,200));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));console.log('i598: '+JSON.stringify(R)+' · faults '+bad.length);bad.forEach(x=>console.log(x));process.exit(bad.length?1:0);})();
