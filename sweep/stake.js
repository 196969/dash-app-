// Item 556 · node sweep/stake.js <index-url> <out.json>
// Known answers through Dash's own writers:
//  · Stakeholder map: High power with High interest reads Manage closely, Low with Low reads Monitor, High with Low reads Keep satisfied;
//    a Manage closely person last touched 20 days ago is due on the screen, on Today and in the Brain; Touched today clears all three;
//    a line with no owner reads Owner needed;
//  · SWOT with evidence: a point with evidence counts as backed, a point with none reads Blind, is listed and trips the Brain;
//  · Quarterly strategy review: three answers read "Answered: 3 of 10", a review dated 100 days ago reads overdue and trips the Brain;
//  · the Strategy one-pager carries the SWOT and review rows; a fresh customer book's one-pager reads Empty on both;
//  · at 390 px none of the three screens runs off the edge.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const iso=n=>{const d=new Date();d.setDate(d.getDate()-n);const p=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());};
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1500);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();const tag=await e.evaluate(x=>x.tagName);if(tag==='SELECT')await e.selectOption(v);else{await e.fill(v);await e.press('Tab');}await sleep(150);};
 const read=async n=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(n);return i<0?'MISSING':L[i+1];},n);
 const lineOf=async re=>p.evaluate(s=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.findIndex(x=>new RegExp(s).test(x));return i<0?'':L.slice(i,i+3).join(' | ');},re);
 const today_=async()=>{await go('dash');return p.evaluate(()=>{const e=document.querySelector('main .dash-stake');return e?e.innerText.replace(/\s+/g,' '):''});};
 const brain=async()=>{await go('brnsense');return p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim());const f=n=>{const i=L.findIndex(x=>x.startsWith(n+' · '));return i<0?'MISSING':L[i].slice(n.length+3)+' | '+L[i+1]};return {stk:f('Key stakeholders touched in 14 days'),swot:f('SWOT points backed by evidence'),rev:f('Quarterly strategy review held on time')};});};
 const addStk=async o=>{await fill('Person',o.person);if(o.org)await fill('Company or deal',o.org);await fill('Power over the outcome',o.power);await fill('Interest in the outcome',o.interest);if(o.owner)await fill('Relationship owner',o.owner);if(o.last)await fill('Last touch',o.last);await p.locator('main button',{hasText:'Add the person'}).first().click();await sleep(700);};
 // Stakeholder map
 await go('stkmap');R.empty0=await read('People on the map');if(!/^Empty/.test(R.empty0))bad.push('stake: a fresh book does not read Empty on the map ("'+R.empty0+'")');
 await addStk({person:'Plant Pat',org:'Plant deal',power:'High',interest:'High',owner:'Tester',last:iso(20)});
 await addStk({person:'Plant Lee',power:'Low',interest:'Low',owner:'Tester',last:iso(2)});
 await addStk({person:'Plant Kim',power:'High',interest:'Low',last:iso(1)});
 R.grid=await read('On the grid');if(R.grid!=='Manage closely 1 · Keep satisfied 1 · Keep informed 0 · Monitor 1')bad.push('stake: the grid reads "'+R.grid+'", wanted Manage closely 1, Keep satisfied 1, Keep informed 0, Monitor 1');
 R.pat=await lineOf('Plant Pat · ');R.lee=await lineOf('Plant Lee · ');R.kim=await lineOf('Plant Kim · ');
 if(!/Plant Pat · Manage closely/.test(R.pat))bad.push('stake: High power with High interest does not read Manage closely ("'+R.pat.slice(0,80)+'")');
 if(!/Plant Lee · Monitor/.test(R.lee))bad.push('stake: Low power with Low interest does not read Monitor');
 if(!/Plant Kim · Keep satisfied/.test(R.kim))bad.push('stake: High power with Low interest does not read Keep satisfied');
 R.due=await read('Manage closely, due a touch (14 days)');if(!/^1 of 1 · Plant Pat \(20 days\)/.test(R.due))bad.push('stake: a Manage closely person touched 20 days ago is not due ("'+R.due+'")');
 R.own=await read('Owner needed');if(!/^1 · Plant Kim$/.test(R.own))bad.push('stake: a line with no owner does not read Owner needed ("'+R.own+'")');
 R.today1=await today_();if(!/Plant Pat/.test(R.today1))bad.push('stake: Today does not show the Manage closely person due a touch');
 R.brain1=await brain();if(!/^Tripped/.test(R.brain1.stk))bad.push('stake: the Brain does not trip on a key stakeholder due a touch ('+R.brain1.stk+')');
 await go('stkmap');const id=(R.pat.split(' | ').find(x=>/Plant Pat · /.test(x))||'').split(' · ')[0].trim();R.id=id;
 await p.locator('main input[type=checkbox][aria-label="Touched today · '+id+'"]').first().click();await sleep(800);
 R.due2=await read('Manage closely, due a touch (14 days)');if(!/^None due/.test(R.due2))bad.push('stake: Touched today does not clear the flag ("'+R.due2+'")');
 R.today2=await today_();if(R.today2)bad.push('stake: Today still shows the stakeholder box after the touch');
 R.brain2=await brain();if(!/^Clear/.test(R.brain2.stk))bad.push('stake: the Brain does not clear after the touch ('+R.brain2.stk+')');
 // SWOT
 await go('swotev');await fill('Quadrant','Strength');await fill('The point, in your words','Plant strength');await fill('Evidence','Plant evidence 42');await fill('Where the evidence lives','Plant source');await p.locator('main button',{hasText:'Add the point'}).first().click();await sleep(700);
 await fill('Quadrant','Threat');await fill('The point, in your words','Plant threat');await p.locator('main button',{hasText:'Add the point'}).first().click();await sleep(700);
 R.back=await read('Backed by evidence');if(R.back!=='1 of 2')bad.push('stake: SWOT reads "'+R.back+'" backed, wanted 1 of 2');
 R.blind=await read('Blind (no evidence)');if(!/^1 · Plant threat$/.test(R.blind))bad.push('stake: a SWOT point with no evidence is not listed as Blind ("'+R.blind+'")');
 R.emptyQ=await read('Quadrants still empty');if(R.emptyQ!=='Weakness, Opportunity')bad.push('stake: empty quadrants read "'+R.emptyQ+'"');
 R.brain3=await brain();if(!/^Tripped/.test(R.brain3.swot))bad.push('stake: the Brain does not trip on a Blind SWOT point ('+R.brain3.swot+')');
 // Review
 await go('strqs');R.ans0=await read('Answered');if(!/^0 of 10/.test(R.ans0))bad.push('stake: a fresh review does not read 0 of 10 ("'+R.ans0+'")');
 await fill('Where will the business compete?','Plant answer one');await fill('How will it win there?','Plant answer two');await fill('What will it stop doing?','Plant answer three');await fill('Date of the last review',iso(100));await sleep(500);
 R.ans=await read('Answered');if(!/^3 of 10/.test(R.ans))bad.push('stake: three answers read "'+R.ans+'", wanted 3 of 10');
 R.next=await read('Next review due');if(!/overdue$/.test(R.next))bad.push('stake: a review dated 100 days ago does not read overdue ("'+R.next+'")');
 R.brain4=await brain();if(!/^Tripped/.test(R.brain4.rev))bad.push('stake: the Brain does not trip on an overdue review ('+R.brain4.rev+')');
 // Report, firm book
 await go('reports');const k=await p.evaluate(()=>{const pk=document.getElementById('pack');const B=[...pk.parentElement.previousElementSibling.querySelectorAll('button')];const k=B.findIndex(x=>x.innerText.trim()==='Strategy one-pager');if(k>=0)B[k].click();return k;});await sleep(600);
 R.rep=k<0?'MISSING':await p.evaluate(()=>document.getElementById('pack').parentElement.innerText.replace(/\s+/g,' '));
 if(!/SWOT with evidence 1 of 2 points backed by evidence/.test(R.rep)||!/Quarterly strategy review 3 of 10 answered/.test(R.rep))bad.push('stake: the Strategy one-pager does not carry the SWOT and review rows');
 await p.reload();await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await go('swotev');R.back2=await read('Backed by evidence');if(R.back2!=='1 of 2')bad.push('stake: SWOT does not survive a reload ('+R.back2+')');
 // Customer book
 { const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,140)));await q.goto(URL_.replace(/#.*$/,'').replace(/\?.*$/,'')+'?book=customer&co=16#reports',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='reports'});await sleep(2000);
   const i=await q.evaluate(()=>{const pk=document.getElementById('pack');const B=[...pk.parentElement.previousElementSibling.querySelectorAll('button')];const k=B.findIndex(x=>x.innerText.trim()==='Strategy one-pager');if(k>=0)B[k].click();return k;});await sleep(500);
   R.cust=i<0?'MISSING':await q.evaluate(()=>document.getElementById('pack').parentElement.innerText.replace(/\s+/g,' '));
   if(R.cust==='MISSING'||!/SWOT with evidence Empty/.test(R.cust)||!/Quarterly strategy review Empty/.test(R.cust)||/Plant /.test(R.cust))bad.push('stake: a customer book’s Strategy one-pager does not read Empty on SWOT and the review');await q.close(); }
 // Phone
 for(const h of ['stkmap','swotev','strqs']){ const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push(e.message.slice(0,140)));await q.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");await q.goto(URL_.replace(/#.*$/,'')+'#'+h,{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(h=>{location.hash=h},h);await sleep(1500);
   const o=await q.evaluate(()=>{const W=document.documentElement.clientWidth;let worst=null;const clip=e=>{let x=e.parentElement;while(x&&x!==document.body){const o=getComputedStyle(x).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return true;x=x.parentElement}return false};document.querySelectorAll('main .m-scroll *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+2&&!clip(e)&&(!worst||r.right>worst.r))worst={r:Math.round(r.right),t:e.tagName+'.'+String(e.className||'').split(/\s+/)[0]}});const ms=document.querySelector('main .m-scroll');if(!worst&&ms&&ms.scrollWidth>ms.clientWidth+1)worst={r:ms.scrollWidth,t:'the screen scrolls sideways'};return {sw:document.documentElement.scrollWidth,W,worst};});R['phone_'+h]=o;
   if(o.sw>o.W+1||o.worst)bad.push('stake: at 390 px '+h+' runs off the edge ('+(o.worst?o.worst.t+' to '+o.worst.r+' px':'page '+o.sw+' px')+')');await q.close(); }
 if(errs.length)bad.push('stake: page error: '+errs[0]);
}catch(e){bad.push('stake: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));bad.forEach(x=>console.log(x));
console.log(bad.length?'stake: faults '+bad.length+' (each named above)':'stake: the grid places every person by known answer, a key stakeholder due a touch shows on the screen, Today and the Brain and Touched today clears all three, a SWOT point with no evidence reads Blind and trips the Brain, three answers read 3 of 10 and an old review reads overdue, the one-pager carries both, a customer book reads Empty, and 390 px holds');
process.exit(bad.length?1:0);})();
