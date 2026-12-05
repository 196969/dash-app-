// Item 550 Pass 3 · node sweep/strategy.js <index-url> <out.json>
// Known answers through Dash's own writers. On a fresh firm book the Strategy chain opens on the firm's own nine levels. Then:
//  · a priority with no initiative is listed, shows on Today and trips the Brain; an initiative tied to it clears all three;
//  · an action with no owner and no date is flagged; an action past its date is overdue on the screen, on Today and in the Brain,
//    and ticking Done on its line clears it;
//  · a goal with no number is flagged, and six priorities read as more than five;
//  · the chain survives a reload with the firm's lines and the new ones;
//  · a fresh customer book's Strategy one-pager reads Empty and carries no line of the firm's chain;
//  · at 390 px the screen does not run off the edge.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SEED=['2026-12-12','2026-12-29','2026-12-31','2027-01-05','2027-01-31'];
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 const t0=new Date();const pad=n=>String(n).padStart(2,'0');const today=t0.getFullYear()+'-'+pad(t0.getMonth()+1)+'-'+pad(t0.getDate());const seedOver=SEED.filter(d=>d<today).length;
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1500);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();if(await e.evaluate(x=>x.tagName)==='SELECT')await e.selectOption(v);else await e.fill(v);await sleep(120);};
 const add=async o=>{await fill('Level',o.level);await fill('Statement, in your words',o.text);if(o.ties)await fill('Ties to (the priority an initiative serves)',o.ties);if(o.owner)await fill('Owner (for an action)',o.owner);if(o.due)await fill('Due (for an action)',o.due);if(o.year)await fill('Year (for a goal)',o.year);await p.locator('main button',{hasText:'Add to the chain'}).first().click();await sleep(700);};
 const read=async n=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(n);return i<0?'MISSING':L[i+1];},n);
 const onFile=async()=>p.evaluate(()=>{const m=document.querySelector('main').innerText.match(/On file · (\d+)/i);return m?+m[1]:-1;});
 const today_=async()=>{await go('dash');const c=await p.evaluate(()=>{const e=document.querySelector('main .dash-strat');return e?e.innerText.replace(/\s+/g,' '):''});return c;};
 const brain=async()=>{await go('brnsense');return p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim());const f=n=>{const i=L.findIndex(x=>x.startsWith(n+' · '));return i<0?'MISSING':L[i].slice(n.length+3)+' | '+L[i+1]};return {live:f('Priorities with a live initiative'),due:f('Strategy actions on time')};});};
 await go('strchain');
 R.seed={levels:await read('Levels written'),pri:await read('Strategic priorities'),n:await onFile(),src:await read('Source')};
 if(R.seed.levels!=='9 of 9'||R.seed.pri!=='3'||R.seed.n!==27)bad.push('strategy: a fresh firm book does not open on its own chain ('+JSON.stringify(R.seed)+')');
 R.today0=await today_();if(seedOver?!R.today0:!!R.today0)bad.push('strategy: Today '+(seedOver?'does not show':'shows')+' the Strategy chain box with '+seedOver+' of the firm’s actions overdue');
 await go('strchain');await add({level:'Strategic priorities',text:'Plant priority alpha'});
 R.noLive=await read('Priorities with no live initiative');if(!/Plant priority alpha/.test(R.noLive))bad.push('strategy: a priority with no initiative is not flagged ("'+R.noLive+'")');
 R.n1=await onFile();if(R.n1!==28)bad.push('strategy: the first line added leaves '+R.n1+' lines on file, wanted the firm’s 27 and the new one');
 R.today1=await today_();if(!/Plant priority alpha/.test(R.today1))bad.push('strategy: Today does not show the priority with no live initiative ("'+R.today1.slice(0,90)+'")');
 R.brain1=await brain();if(!/^Tripped/.test(R.brain1.live))bad.push('strategy: the Brain does not trip on a priority with no live initiative ('+R.brain1.live+')');
 await go('strchain');await add({level:'Initiatives',text:'Plant initiative',ties:'Plant priority alpha'});
 R.noLive2=await read('Priorities with no live initiative');if(/Plant priority alpha/.test(R.noLive2))bad.push('strategy: an initiative tied to the priority does not clear it ("'+R.noLive2+'")');
 await add({level:'Action plan',text:'Plant action with no owner'});
 R.own=await read('Actions with an owner and a date');R.flagLine=await p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n');const i=L.findIndex(x=>/Plant action with no owner/.test(x));return L.slice(i,i+3).join(' | ');});
 if(!/^5 of 6$/.test(R.own)||!/Needs an owner and a date/.test(R.flagLine))bad.push('strategy: an action with no owner and no date passes ("'+R.own+'"; '+R.flagLine.slice(0,90)+')');
 await add({level:'Action plan',text:'Plant overdue action',owner:'Tester',due:'2026-01-02'});
 R.over=await read('Overdue actions');if(!/Plant overdue action/.test(R.over))bad.push('strategy: an action past its date is not overdue ("'+R.over+'")');
 R.today2=await today_();if(!/Plant overdue action/.test(R.today2))bad.push('strategy: Today does not show the overdue action');
 R.brain2=await brain();if(!/^Tripped/.test(R.brain2.due))bad.push('strategy: the Brain does not trip on an overdue action ('+R.brain2.due+')');
 await go('strchain');const id=await p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n');const x=L.find(x=>/· Action plan · Plant overdue action/.test(x));return x?x.split(' · ')[0].trim():'';});
 await p.locator('main input[type=checkbox][aria-label="Done · '+id+'"]').first().check();await sleep(700);
 R.over2=await read('Overdue actions');if(/Plant overdue action/.test(R.over2))bad.push('strategy: ticking Done on the overdue action does not clear it ("'+R.over2+'")');
 await add({level:'Long-term goals',text:'Plant goal with no number',year:'2027'});
 R.goal=await p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n');const i=L.findIndex(x=>/Plant goal with no number/.test(x));return L.slice(i,i+3).join(' | ');});if(!/Needs a number/.test(R.goal))bad.push('strategy: a goal with no number is not flagged');
 await add({level:'Strategic priorities',text:'Plant priority beta'});await add({level:'Strategic priorities',text:'Plant priority gamma'});
 R.pri6=await read('Strategic priorities');if(!/^6 · more than five/.test(R.pri6))bad.push('strategy: six priorities read "'+R.pri6+'", wanted more than five');
 await p.reload();await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await go('strchain');R.n2=await onFile();if(R.n2!==34)bad.push('strategy: after a reload the chain holds '+R.n2+' lines, wanted 34');
 { const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,140)));await q.goto(URL_.replace(/#.*$/,'').replace(/\?.*$/,'')+'?book=customer&co=16#reports',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='reports'});await sleep(2000);
   const i=await q.evaluate(()=>{const pk=document.getElementById('pack');const B=[...pk.parentElement.previousElementSibling.querySelectorAll('button')];const k=B.findIndex(x=>x.innerText.trim()==='Strategy one-pager');if(k>=0)B[k].click();return k;});await sleep(500);
   R.cust=i<0?'MISSING':await q.evaluate(()=>document.getElementById('pack').parentElement.innerText.replace(/\s+/g,' ').slice(0,600));
   if(R.cust==='MISSING')bad.push('strategy: a customer book lists no Strategy one-pager');else if(/Speed without chaos|Florida revenue|HOT Leads|DashRite/.test(R.cust)||!/Strategy chain holds nothing yet/.test(R.cust))bad.push('strategy: a DashRite strategy line shows in a customer book ("'+(R.cust.match(/Speed without chaos|Florida revenue|HOT Leads|DashRite/)||[''])[0]+'")');await q.close(); }
 { const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push(e.message.slice(0,140)));await q.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");await q.goto(URL_.replace(/#.*$/,'')+'#strchain',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='strchain'});await sleep(1500);
   const o=await q.evaluate(()=>{const W=document.documentElement.clientWidth;let worst=null;const clip=e=>{let x=e.parentElement;while(x&&x!==document.body){const o=getComputedStyle(x).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return true;x=x.parentElement}return false};document.querySelectorAll('main .m-scroll *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+2&&!clip(e)&&(!worst||r.right>worst.r))worst={r:Math.round(r.right),t:e.tagName+'.'+String(e.className||'').split(/\s+/)[0]}});const ms=document.querySelector('main .m-scroll');if(!worst&&ms&&ms.scrollWidth>ms.clientWidth+1)worst={r:ms.scrollWidth,t:'the screen scrolls sideways'};return {sw:document.documentElement.scrollWidth,W,worst};});R.phone=o;
   if(o.sw>o.W+1||o.worst)bad.push('strategy: at 390 px the Strategy chain runs off the edge ('+(o.worst?o.worst.t+' to '+o.worst.r+' px':'page '+o.sw+' px')+')');await q.close(); }
 if(errs.length)bad.push('strategy: page error: '+errs[0]);
}catch(e){bad.push('strategy: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));bad.forEach(x=>console.log(x));
console.log(bad.length?'strategy: faults '+bad.length+' (each named above)':'strategy: the firm chain opens, every rule flags by known answer on the screen, Today and the Brain, Done clears an overdue action, the chain survives a reload, a customer book reads Empty, and 390 px holds');
process.exit(bad.length?1:0);})();
