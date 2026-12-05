// Item 550 Passes 1 and 2 · node sweep/talent.js <index-url> <out.json>
// Known answers through Dash's own writers, on a fresh book: two critical roles and four people are entered on the screens, then
//  · the role with four ticked risks is at risk and the one with one is not; untick one on its line and it reads three;
//  · a role with no named successor is listed as having none, and its line reads Empty;
//  · a person tagged Ready successor for a role counts toward that role's bench;
//  · two or more tags with no backup is exposed, and the same tags with a backup are not;
//  · one of two people with a start date left within 90 days: the early-exit rate reads 50%;
//  · at 390 px neither screen runs off the edge.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1400);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();if(await e.evaluate(x=>x.tagName)==='SELECT')await e.selectOption(v);else await e.fill(v);await sleep(120);};
 const tick=async label=>{await p.locator('main input[type=checkbox][aria-label="'+label+'"]').first().check();await sleep(120);};
 const add=async t=>{await p.locator('main button',{hasText:t}).first().click();await sleep(700);};
 const read=async name=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(n);return i<0?'MISSING':L[i+1];},name);
 const RK={r1:'Role is changing: AI, automation or the market will reshape it',r2:'Not top talent: the role is not getting its full value',r3:'May leave soon: the holder may leave soon',r4:'Slow to grow a successor: it takes long experience or training',r5:'Thin bench: too few people could step in'};
 await go('talroles');
 await fill('Role','Ops lead');await fill('Who holds it','Pat');for(const k of ['r1','r3','r4','r5'])await tick(RK[k]);await add('Add the role');
 await fill('Role','Sales lead');await fill('Who holds it','Lee');await fill('Named successor','Sam');await fill('Successor readiness','Ready now');await tick(RK.r2);await add('Add the role');
 await go('talloss');
 const person=async(o,tags)=>{await fill('Person',o.person);if(o.role)await fill('Their role',o.role);if(o.backup)await fill('Backup',o.backup);if(o.succfor)await fill('Ready successor for (role)',o.succfor);if(o.start)await fill('Start date',o.start);if(o.exit)await fill('Exit date, if they left',o.exit);for(const t of tags)await tick(t);await add('Add the person');};
 await person({person:'Ana',role:'Analyst',succfor:'Ops lead'},['Top performer','Ready successor','Scarce skill']);
 await person({person:'Ben',role:'Planner',backup:'Ana'},['Top performer','High potential']);
 await person({person:'Cy',start:'2026-09-01',exit:'2026-10-15'},[]);
 await person({person:'Di',start:'2026-06-01'},[]);
 R.exposure=await read('Regrettable-loss exposure (two or more tags, no backup)');R.early=await read('Early-exit rate (left within 90 days of starting)');
 if(!/^1 · Ana \(3\)$/.test(R.exposure))bad.push('talent: the exposure list reads "'+R.exposure+'", wanted Ana with three tags alone (Ben has a backup)');
 if(!/^50% · 1 of 2/.test(R.early))bad.push('talent: the early-exit rate reads "'+R.early+'", wanted 50% · 1 of 2');
 await go('talroles');
 R.atRisk=await read('Roles at risk (three or more of six risks)');R.noSucc=await read('No named successor');R.bench=await read('Bench depth, from Regrettable-loss segments');
 if(!/^1 · Ops lead \(4\)$/.test(R.atRisk))bad.push('talent: the at-risk list reads "'+R.atRisk+'", wanted Ops lead with four risks alone');
 if(!/^1 · Ops lead\b/.test(R.noSucc))bad.push('talent: a role with no named successor is not listed as having none ("'+R.noSucc+'")');
 R.opsLine=await p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n');const i=L.findIndex(x=>/ · Ops lead · held by Pat/.test(x));return i<0?'':L[i+1];});
 if(!/^Successor: Empty/.test(R.opsLine))bad.push('talent: the Ops lead line reads "'+R.opsLine+'", wanted Successor: Empty');
 if(!/Ops lead 1\b/.test(R.bench)||!/Sales lead 0\b/.test(R.bench))bad.push('talent: the bench reads "'+R.bench+'", wanted Ops lead 1 and Sales lead 0');
 await p.locator('main input[type=checkbox][aria-label^="Role is changing · ROLES-001"]').first().uncheck();await sleep(700);
 R.atRisk2=await read('Roles at risk (three or more of six risks)');if(!/^1 · Ops lead \(3\)$/.test(R.atRisk2))bad.push('talent: after one risk is cleared on its line, the at-risk list reads "'+R.atRisk2+'", wanted Ops lead (3)');
 for(const h of ['talroles','talloss']){const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push(e.message.slice(0,140)));await q.goto(URL_.replace(/#.*$/,'')+'#'+h,{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(h=>{location.hash=h},h);await sleep(1500);
  const o=await q.evaluate(()=>{const W=document.documentElement.clientWidth;let worst=null;const clip=e=>{let x=e.parentElement;while(x&&x!==document.body){const o=getComputedStyle(x).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return true;x=x.parentElement}return false};document.querySelectorAll('main .m-scroll *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+2&&!clip(e)&&(!worst||r.right>worst.r))worst={r:Math.round(r.right),t:(e.className&&e.className.baseVal===undefined?String(e.className):e.tagName).slice(0,40)}});const ms=document.querySelector('main .m-scroll');if(!worst&&ms&&ms.scrollWidth>ms.clientWidth+1)worst={r:ms.scrollWidth,t:'the screen scrolls sideways'};return {sw:document.documentElement.scrollWidth,W,worst};});R['phone_'+h]=o;
  if(o.sw>o.W+1||o.worst)bad.push('talent: at 390 px '+h+' runs off the edge ('+(o.worst?o.worst.t+' to '+o.worst.r+' px':'page '+o.sw+' px')+')');await q.close();}
 if(errs.length)bad.push('talent: page error: '+errs[0]);
}catch(e){bad.push('talent: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));bad.forEach(x=>console.log(x));
console.log(bad.length?'talent: faults '+bad.length+' (each named above)':'talent: the risk count, the Empty successor, the bench, the exposure list and the early-exit rate read their known answers, and both screens hold at 390 px');
process.exit(bad.length?1:0);})();
