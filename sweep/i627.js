// Item 627 · node sweep/i627.js <base-url> <out.json>
// The year plan (look back, vision, priorities and why, goals, rhythm, obstacles) by known answer, 18 Dec 2026:
//  · Dash Raptor in-house, Year plan register, through Dash's own writers: a plan with every step on file reads 6 (complete); one with a
//    vision and nothing under it reads 1 with each gap named; a passed check date reads overdue; no check date, a vision with no
//    measured goal, goals with no vision, a priority with no reason, a goal with no measure and an obstacle with no response are each named;
//    the audit trail carries the event; 390 px holds;
//  · Dash Ascend (sample, nothing saved): the Year plan screen is in the menu; a priority with no reason is refused; a saved plan is
//    counted out of six; My week asks for a plan, then for a goal under the vision; a check is recorded; the manager sees the team's plans;
//  · Dash Mentorship: a match with a vision and no 90-day goal, and an obstacle with no response, are named on Today; a match with both is not;
//  · Dash Learning and Development: the sample carries the six-lesson course.
const {chromium}=require('playwright');const fs=require('fs');const BASE=process.argv[2].replace(/\/+$/,'').replace(/\/index\.html$/,'');const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const want=(name,got,exp)=>{R[name]=got;if(String(got)!==exp)bad.push('i627: '+name+' reads "'+String(got).slice(0,160)+'", wanted "'+exp+'"');};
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
 await go('yrplan');if((await p.title()).indexOf('Year plan')!==0)bad.push('i627: yrplan does not open as Year plan');
 await set({'Person or team':'Pat Lee','Plan year':'2027','Look back: what is working':'Weekly pipeline review','Look back: what is missing':'A second lead source','Look back: what is holding them back':'Re-keying notes','Vision for the year':'Run the branch others copy','Priority 1':'Win two accounts','Why priority 1 matters':'It is the branch share of the company goal','Goal 1':'Sign two accounts','Goal 1 measure':'Accounts signed','Goal 1 due':'2027-06-30','Check rhythm':'Monthly','Who checks with them':'Ann Kay','Next check booked for':'2026-12-10','Obstacle 1':'Peak season','Response if obstacle 1 happens':'Move the review to Monday'});await click('Save the year plan');
 await go('yrplan');await set({'Person or team':'Sam Roe','Plan year':'2027','Vision for the year':'Own the Miami book','Priority 1':'Win two accounts','Goal 1':'Grow revenue','Obstacle 1':'Busy season'});await click('Save the year plan');
 await go('yrplan');await set({'Person or team':'Ann Kay','Plan year':'2027','Goal 1':'Close the books in five days','Goal 1 measure':'Days to close','Goal 1 due':'2027-03-31','Check rhythm':'Weekly','Who checks with them':'Pat Lee','Next check booked for':'2099-01-05'});await click('Save the year plan');await go('yrplan');
 want('overdue',await read('Checks overdue'),'1 · next: hold the check with Pat Lee');want('no check',await read('No next check booked'),'Sam Roe');
 want('steps',await read('Steps on file out of 6, latest plan for each person'),'Ann Kay 2 (missing: look back, vision, priorities and why, obstacles); Pat Lee 6 (complete); Sam Roe 1 (missing: look back, priorities and why, goals, rhythm, obstacles)');
 want('vision no goal',await read('Vision with no measured, dated goal'),'Sam Roe');want('goals no vision',await read('Goals with no vision behind them'),'Ann Kay');want('bare priority',await read('Priorities with no reason given'),'Sam Roe: Win two accounts');
 want('loose goal',await read('Goals with no measure or no date'),'Sam Roe: Grow revenue');want('no response',await read('Obstacles with no response planned'),'Sam Roe: Busy season');
 await go('audit');if((await text()).indexOf('yearplan.set')===-1)bad.push('i627: the audit trail does not carry yearplan.set');
 await p.setViewportSize({width:390,height:800});await go('yrplan');const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)bad.push('i627: yrplan runs off the edge at 390px ('+w+')');
 if(errs.length)bad.push('i627: Dash Raptor page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
 // 2 · Dash Ascend, the sample company
 {const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};const ctx=await b.newContext({viewport:{width:1200,height:900}});
 await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:'',contentType:'application/javascript'}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(BASE+'/app-ascend.html',{waitUntil:'load'});await sleep(700);await p.click('text=Open the sample company');await sleep(300);
 const main=()=>p.innerText('main');const nav=async n=>{await p.click('nav button:text-is("'+n+'")');await sleep(150);};const as=async id=>{await p.selectOption('select[aria-label="View the sample as"]',id);await sleep(200);};
 const yr=await p.evaluate(()=>{const d=new Date();return d.getFullYear()+(d.getMonth()>=9?1:0);});
 await as('p4');if(!(await p.$$eval('nav button',e=>e.map(x=>x.textContent))).includes('Year plan'))bad.push('i627: Dash Ascend has no Year plan in the menu');
 await nav('My week');want('ascend ask',(await main()).includes('Write your year plan for '+yr),'true');
 await nav('Year plan');await p.fill('input[aria-label="Priority 1"]','Grow two key accounts');await p.click('button:has-text("Save the plan for")');await sleep(250);
 want('ascend refusal',(await p.innerText('body')).includes('A priority needs its reason. Say why \u201cGrow two key accounts\u201d matters.'),'true');
 await p.fill('input[aria-label="Priority 1"]','Grow two key accounts');await p.fill('input[aria-label="Why priority 1 matters"]','Supports the branch account goal');await p.fill('textarea[aria-label="Vision for '+yr+'"]','Own the Miami book.');
 await p.click('button:has-text("Save the plan for")');await sleep(300);want('ascend count',((await main()).match(/\d of 6 steps on file for \d{4}/)||['none'])[0],'2 of 6 steps on file for '+yr);
 await nav('My week');let hm=await main();want('ascend next ask',hm.includes('Set a goal under your '+yr+' vision')&&!hm.includes('Write your year plan for'),'true');
 await nav('Year plan');await p.fill('input[aria-label="Check note"]','Sweep check 627');await p.click('button:has-text("Record the check")');await sleep(300);want('ascend check',(await main()).includes('Still the right plan: Sweep check 627'),'true');
 await as('p2');await nav('My week');want('ascend overdue',(await main()).includes('Hold your year plan check'),'true');
 await nav('Year plan');let t=await main();want('ascend team',/Sample employee A\s+\d of 6 steps/.test(t)&&/Sample employee B\s+2 of 6 steps/.test(t),'true');
 await as('p3');await nav('Year plan');want('ascend employee',(await main()).includes('My team\u2019s year plans'),'false');
 if(errs.length)bad.push('i627: Dash Ascend page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
 // 3 · Dash Mentorship: the year plan behind the 90 days
 for(const c of [{f:{mentor:'Sample Mentor A',member:'Sample Member One',status:'Active',vision:'Sweep vision 627',obstacle:'Sweep obstacle 627'},need:true},{f:{mentor:'Sample Mentor B',member:'Sample Member Two',status:'Active',vision:'Sweep vision 627',goal:'Sweep goal 627',obstacle:'Sweep obstacle 627',ifthen:'Sweep response 627'},need:false}]){
 const ctx=await b.newContext({viewport:{width:1400,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));const who=c.f.mentor+' with '+c.f.member;
 await p.goto(BASE+'/app-mentorship.html?sample=1#today',{waitUntil:'load'});await p.waitForSelector('#nav button',{timeout:20000});await p.evaluate(()=>{location.hash='matches';});await sleep(300);
 if(!(await p.$('details.edit')))bad.push('i627: Dash Mentorship matches has no Add form');else{await p.evaluate(()=>{document.querySelector('details.edit').open=true;});
 for(const [k,v] of Object.entries(c.f)){const f=await p.$('details.edit [name="'+k+'"]');if(!f){bad.push('i627: the match form lacks the field '+k);continue;}const tg=await f.evaluate(e=>e.tagName);if(tg==='SELECT')await f.selectOption({label:v});else await f.fill(v);}
 await p.click('details.edit button[type=submit]');await sleep(350);await p.evaluate(()=>{location.hash='today';});await sleep(350);const body=await p.evaluate(()=>document.querySelector('main').innerText);
 want('mentorship vision '+(c.need?'named':'quiet'),body.includes('A vision with no 90-day goal: '+who),String(c.need));want('mentorship obstacle '+(c.need?'named':'quiet'),body.includes('An obstacle with no response planned: '+who),String(c.need));}
 if(errs.length)bad.push('i627: Dash Mentorship page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
 // 4 · Dash Learning and Development: the sample course
 {const ctx=await b.newContext({viewport:{width:1400,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(BASE+'/app-learn.html?sample=1#courses',{waitUntil:'load'});await p.waitForSelector('#nav button',{timeout:20000});await sleep(400);want('learn course',(await p.evaluate(()=>document.querySelector('main').innerText)).includes('The year reset'),'true');
 await p.evaluate(()=>{location.hash='lessons';});await sleep(400);const lt=await p.evaluate(()=>document.querySelector('main').innerText);want('learn lessons',['Look back before you plan','A vision and a goal are two different things','Give every priority its reason','Set goals you can act on','Stay on track','Stay the course'].filter(x=>lt.includes(x)).length,'6');
 if(errs.length)bad.push('i627: Dash Learning page errors: '+errs.slice(0,3).join(' | '));await ctx.close();}
 }catch(e){bad.push('i627: the sweep threw: '+String(e&&e.message||e).slice(0,200));}finally{if(b)await b.close();}
 R.faults=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log(bad.length?bad.join('\n'):'i627: year plan counted out of six and each gap named in Dash Raptor · Dash Ascend screen, refusal, count, asks, check and team view · Dash Mentorship vision and obstacle lines · Dash Learning course · faults 0');process.exit(bad.length?1:0);})();
