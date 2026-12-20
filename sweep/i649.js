// Item 649 · node sweep/i649.js <base-url> <out.json>
// Revenue follow-ups, the Sunday CEO reset, repeat-job runbooks, the skills register, the offer ladder and playbook paths, by known answer, 20 Dec 2026:
//  · Dash Raptor in-house: each of the six screens opens under its own name; lines saved through Dash's own writers read back as known answers;
//    the audit trail carries each event; 390 px holds;
//  · the standalones and the family apps: see the sections below.
const {chromium}=require('playwright');const fs=require('fs');const BASE=process.argv[2].replace(/\/+$/,'').replace(/\/index\.html$/,'');const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PLANT=process.env.PLANT==='1';
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const want=(name,got,exp)=>{R[name]=got;if(String(got)!==exp)bad.push('i649: '+name+' reads "'+String(got).slice(0,160)+'", wanted "'+exp+'"');};
 const today=new Date();const iso=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
 // 1 · Dash Raptor in-house
 {const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(BASE+'/index.html',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1300);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();const tag=await e.evaluate(x=>x.tagName);if(tag==='SELECT')await e.selectOption(v);else{await e.fill(v);await e.press('Tab');}await sleep(120);};
 const read=async n=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const I=L.map((x,i)=>x===n?i:-1).filter(i=>i>=0);return I.length?L[I[I.length-1]+1]:'MISSING';},n);
 const text=async()=>p.evaluate(()=>document.querySelector('main').innerText);
 const click=async t=>{await p.locator('main button',{hasText:t}).first().click();await sleep(600);};
 const set=async o=>{for(const k of Object.keys(o))await fill(k,o[k]);};
 const T={revfu:'Revenue follow-ups',ceoreset:'Sunday CEO reset',runbook8:'Repeat-job runbooks',skillreg:'Skills register',offerlad:'Offer ladder',pbpath:'Playbook paths'};
 for(const k of Object.keys(T)){await go(k);let tt=await p.title();for(let i=0;i<8&&tt.indexOf(T[k])!==0;i++){await sleep(700);tt=await p.title();}if(tt.indexOf(T[k])!==0)bad.push('i649: '+k+' does not open as '+T[k]);}
 await go('revfu');await set({'Client or contact':'Rae Fox','Follow-up':'Same-day inbound','Drafted on':iso});await click('Log the follow-up');await go('revfu');
 want('inbound',await read('Inbound not yet answered'),PLANT?'nobody':'Rae Fox · Same-day inbound');
 await go('ceoreset');await set({'Week of':iso,'The one bottleneck':'Proposals stall after the call','Monday\u2019s first task':'Call two clients','Monday staged':'Yes'}).catch(async()=>{await set({'Week of':iso,'The one bottleneck':'Proposals stall after the call',"Monday's first task":'Call two clients','Monday staged':'Yes'});});await click("Save this week");await go('ceoreset');
 want('bottleneck',await read('The one bottleneck'),'Proposals stall after the call');want('monday',await read("Monday's first task, staged"),'Call two clients');want('decisions',await read('Decisions for the week'),'0 of 3');
 await go('runbook8');await set({'Job':'Weekly send run','1. Gather: inputs, sources, references':'The tracker and the drafts','2. Prepare: materials, outline, set-up':'Open Outlook on the web'});await click('Save the runbook');await go('runbook8');
 want('steps',await read('Steps on file out of 8'),'Weekly send run 2 (missing: define done, confirm, do, check, revise, close out)');
 await go('skillreg');await set({'Job':'Weekly send run','Times a month':'8','Takes more than a paragraph to explain':'Yes','Must come out the same every time':'Yes','Cost of an error':'High','Status':'Candidate'});await click('Score the job');await go('skillreg');
 want('skill next',await read('Build as a skill next'),'Weekly send run (4 of 4)');
 await go('offerlad');await set({'Offer':'Couch Kit','Step on the ladder':'Low price ($10 to $100)','Price ($)':'37','Status':'Live'});await click('Save the offer');await go('offerlad');
 want('empty steps',await read('Steps with no live offer'),'Free, Mid price, High price, Enterprise and licensing');want('no next',await read('Offers with no next step'),'Couch Kit');
 await go('pbpath');await set({'Method':'Proposal method','Path':'Sell it as a course, template or licence'});await click('Save the playbook');await go('pbpath');
 want('no proof',await read('No client results behind it'),'Proposal method');want('no price',await read('For sale with no price'),'Proposal method');
 await go('audit');const at=await text();for(const ev of ['followup.logged','ceoreset.set','runbook.set','skill.scored','offer.set','playbook.set'])if(at.indexOf(ev)===-1)bad.push('i649: the audit trail does not carry '+ev);
 await p.setViewportSize({width:390,height:800});for(const k of Object.keys(T)){await go(k);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)bad.push('i649: '+k+' runs off the edge at 390px ('+w+')');}
 if(errs.length)bad.push('i649: Dash Raptor page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
 // 2 · the family apps (sample, nothing saved): add through each app's own form; Today names what is missing
 for(const c of [
  {app:'app-growth.html',scr:'offers',f:{name:'Couch Kit',layer:'Low price ($10 to $100)',price:'37'},need:['Offer with no next step: Couch Kit','No live offer on the free step of the ladder']},
  {app:'app-growth.html',scr:'followups',f:{who:'Rae Fox',cad:'Referral ask',drafted:'2026-01-05'},need:['Follow-up drafted, not yet sent: Rae Fox \u00b7 Referral ask']},
  {app:'app-learn.html',scr:'runbooks',f:{job:'Weekly send run',locate:'The tracker'},need:['Runbook missing 7 of 8 steps: Weekly send run']},
  {app:'app-learn.html',scr:'pbpaths',f:{name:'Proposal method',path:'Sell it as a course, template or licence',proof:'Two clients signed'},need:['Playbook for sale with no price: Proposal method']},
  {app:'app-mentorship.html',scr:'pbpaths',f:{name:'Mentor method'},need:['Playbook with no client results behind it: Mentor method']}]){
 const ctx=await b.newContext({viewport:{width:1400,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(BASE+'/'+c.app+'?sample=1#today',{waitUntil:'load'});await p.waitForSelector('#nav button',{timeout:20000});
 const navt=await p.$$eval('#nav button',e=>e.map(x=>x.textContent.trim()));const T={offers:'Offer ladder',followups:'Revenue follow-ups',runbooks:'Repeat-job runbooks',pbpaths:'Playbook paths'};
 if(!navt.some(x=>x.indexOf(T[c.scr])===0))bad.push('i649: '+c.app+' has no '+T[c.scr]+' in the menu');
 await p.evaluate(s=>{location.hash=s;},c.scr);await sleep(350);
 if(!(await p.$('details.edit')))bad.push('i649: '+c.app+' '+c.scr+' has no Add form');else{await p.evaluate(()=>{document.querySelector('details.edit').open=true;});
 for(const [k,v] of Object.entries(c.f)){const f=await p.$('details.edit [name="'+k+'"]');if(!f){bad.push('i649: '+c.app+' '+c.scr+' form lacks '+k);continue;}const tg=await f.evaluate(e=>e.tagName);if(tg==='SELECT')await f.selectOption({label:v});else await f.fill(v);}
 await p.click('details.edit button[type=submit]');await sleep(350);await p.evaluate(()=>{location.hash='today';});await sleep(400);const body=await p.evaluate(()=>document.querySelector('main').innerText);
 for(const n of c.need){const has=body.indexOf(PLANT?'zz'+n:n)!==-1;R[c.app+' '+n]=has;if(!has)bad.push('i649: '+c.app+' Today does not say "'+n+'"');}}
 await p.setViewportSize({width:390,height:800});await p.evaluate(s=>{location.hash=s;},c.scr);await sleep(300);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)bad.push('i649: '+c.app+' '+c.scr+' runs off the edge at 390px ('+w+')');
 if(errs.length)bad.push('i649: '+c.app+' page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
 // 3 · Dash Raptor standalone (sample): Follow-ups reads the new lead; Log it moves the lead to Working and clears it; Today counts it
 {const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};const ctx=await b.newContext({viewport:{width:1300,height:900}});
 await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(BASE+'/app-raptor.html?sample=1#today');await sleep(1500);
 want('raptor today',(await p.innerText('main')).includes('Revenue follow-ups waiting: 1'),'true');
 await p.evaluate(()=>{location.hash='followups';});await sleep(600);let m=await p.innerText('main');
 want('raptor lead',m.includes('Hannah Cole \u00b7 Coastal Kitchen Supply (sample)')&&m.includes('3 days unanswered'),PLANT?'false':'true');
 want('raptor draft',await p.$eval('main a.btn',a=>a.getAttribute('href').indexOf('mailto:hannah.cole@sample.example?subject=Thanks%20for%20reaching%20out')===0).catch(()=>false)+'','true');
 await p.click('main button:has-text("Log it")');await sleep(700);m=await p.innerText('main');
 want('raptor logged',m.includes('Hannah Cole')?'still listed':'cleared','cleared');
 await p.evaluate(()=>{location.hash='leads';});await sleep(500);
 await p.evaluate(()=>{location.hash='activities';});await sleep(500);want('raptor activity',(await p.innerText('main')).includes('Same-day answer: Hannah Cole')+'','true');
 await p.setViewportSize({width:390,height:800});await p.evaluate(()=>{location.hash='followups';});await sleep(400);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)bad.push('i649: Raptor follow-ups runs off the edge at 390px ('+w+')');
 if(errs.length)bad.push('i649: Raptor page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
 // 4 · Dash Publishing (sample): reader list growth names a title launching with nobody on its list; a newsletter reader clears it; the voice sheet counts out of six
 {const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};const ctx=await b.newContext({viewport:{width:1300,height:900}});
 await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:'',contentType:'application/javascript'}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(BASE+'/app-publishing.html');await sleep(800);await p.click('button:has-text("Open the sample house")');await sleep(400);
 if(!(await p.$$eval('nav button',e=>e.map(x=>x.textContent))).includes('Series voice'))bad.push('i649: Dash Publishing has no Series voice in the menu');
 await p.evaluate(()=>{location.hash='readers';});await sleep(500);
 const flag=async()=>/The Sample Guide, Book Two\s+0\s+0\s+\w+ \d+, \d{4}\s+Launches in \d+ days with no email readers/.test(await p.innerText('main'));
 want('pub flag',(await flag())+'','true');
 await p.fill('main input:not([type])','Sweep Reader 649').catch(()=>{});const ins=await p.$$('main .row input');if(ins.length>=2){await ins[0].fill('Sweep Reader 649');await ins[1].fill('sweep649@sample.test');}
 const sels=await p.$$('main .row select');await sels[0].selectOption('Newsletter');await sels[1].selectOption({label:'The Sample Guide, Book Two'});await p.click('button:has-text("Add the reader")');await sleep(500);
 want('pub cleared',(await flag())+'',PLANT?'true':'false');want('pub count',/The Sample Guide, Book Two\s+1\s+1/.test(await p.innerText('main'))+'','true');
 await p.evaluate(()=>{location.hash='voice';});await sleep(500);
 await p.fill('textarea[aria-label="Who the reader is \u00b7 Sample Guides"]','Owners who want a calmer month');await p.fill('textarea[aria-label="Tone, in a few words \u00b7 Sample Guides"]','Plain, warm, direct');
 await p.click('button:has-text("Save the voice sheet")');await sleep(500);want('pub voice',/Voice sheet\s+2 of 6/.test(await p.innerText('main'))+'','true');
 await p.selectOption('select[aria-label="Voice check for The Sample Guide, Book Two"]','Matches');await sleep(500);want('pub checked',/Books checked\s+1 of 2/.test(await p.innerText('main'))+'','true');
 if(errs.length)bad.push('i649: Publishing page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
}catch(e){bad.push('i649: sweep crashed: '+String(e&&e.stack||e).slice(0,300));}finally{if(b)await b.close();}
 fs.writeFileSync(OUT,JSON.stringify({faults:bad,reads:R},null,1));console.log(bad.length?bad.join('\n'):'i649: 0 faults');process.exit(bad.length?1:0);})();
