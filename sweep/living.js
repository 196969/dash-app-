// Item 522 · The Living Brain known answers: node living.js <index-url> <out.json>
// 1 the Founders 72 ring holds 72 seats, the Chair first, the four governing seats next, then the Chief Advisor to the Chair and the “Plan, then verify the work” seat (Item 530), on the home screen and the Brain screen ·
// 2 every seat's colour is the stance the app's own ballot gives it (agree, neutral, dissent, or grey for no reading) · 3 ambient motion is never a data pulse ·
// 4 the home card draws the same 20 nodes with the same colours as the Brain map, and its button opens the map · 5 reduce-motion leaves nothing running ·
// 6 no sideways scroll at 390 px on the home screen.
const {chromium}=require('playwright');const fs=require('fs');
const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));const base=URL_.replace(/#.*$/,'');
const COL={agree:'#5fd39a',neutral:'#7f97d9',dissent:'#E5484D','no reading':'#5d6377'};
(async()=>{const bad=[];const R={};let b;try{b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1400,height:950},serviceWorkers:'block'});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'#dash',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(4000);
const read=async(scope)=>p.evaluate(sc=>{const root=document.querySelector(sc);if(!root)return null;
  const seats=[...root.querySelectorAll('.bmap-seat')].map(c=>({k:c.getAttribute('data-seat'),st:c.getAttribute('data-stance'),f:c.getAttribute('fill')}));
  const nodes=[...root.querySelectorAll('.bmap-node')].map(g=>(g.querySelector('text')||{}).textContent+'|'+(g.querySelector('rect')||{getAttribute:()=>''}).getAttribute('stroke'));
  return {seats,nodes,ai:root.querySelectorAll('.bmap-ai').length,pulses:root.querySelectorAll('.bmap-pulse').length,flows:root.querySelectorAll('.bmap-flow').length,flowAsPulse:root.querySelectorAll('.bmap-flow.bmap-pulse').length};},scope);
const H=await read('main .bmap-home');if(!H)throw new Error('no living map on the Dash home screen');
const ballot=await p.evaluate(()=>window.DashBallot&&window.DashBallot.run());
const check=(where,X)=>{if(X.seats.length!==72)bad.push('living: '+where+' ring holds '+X.seats.length+' seats, wanted 72');
  const ks=X.seats.map(s=>s.k);if(ks[0]!=='chair')bad.push('living: '+where+' ring does not open with the Chair');
  if(ks.slice(1,5).sort().join()!=='A1,A2,L1,L2')bad.push('living: '+where+' ring does not place the four governing seats next');if(ks[5]!=='mindset'||ks[6]!=='platform')bad.push('living: '+where+' ring places '+ks[5]+' then '+ks[6]+' after the governing seats, wanted mindset (Chief Advisor to the Chair, Item 530) then cherny');
  if(X.ai!==1)bad.push('living: '+where+' marks '+X.ai+' AI seats, wanted cherny alone');
  X.seats.forEach(s=>{if(COL[s.st]!==s.f){bad.push('living: '+where+' seat '+s.k+' reads '+s.st+' but is coloured '+s.f);}});
  if(ballot&&ballot.ran){const by={};ballot.votes.forEach(v=>{by[v.key]=/no reading yet|no read$/.test(String(v.reason||''))?'no reading':v.stance;});X.seats.forEach(s=>{if(by[s.k]!==s.st)bad.push('living: '+where+' seat '+s.k+' shows '+s.st+', the app ballot gives '+by[s.k]);});}
  if(X.flowAsPulse)bad.push('living: '+where+' counts ambient motion as a data pulse');};
check('home',H);R.home={seats:H.seats.length,nodes:H.nodes.length,pulses:H.pulses,flows:H.flows};R.ballot=ballot&&ballot.ran?ballot.tally:null;
const hp=await p.evaluate(()=>window.DashBrainMap.read());if(H.pulses!==hp.pulses)bad.push('living: home shows '+H.pulses+' pulse(s), the map read gives '+hp.pulses);
// 4 the home button opens the full map, and the two draw the same nodes
await p.locator('main .bmap-home .bmap-open').click();await sleep(2500);const v=await p.evaluate(()=>window.DashBrainMap.view());if(v!=='brnattend')bad.push('living: the home button opened '+v+', wanted brnattend');
const M=await read('main .bmap-card:not(.bmap-home)');if(!M)bad.push('living: no map on the Brain screen');else{check('brain',M);R.brain={seats:M.seats.length,nodes:M.nodes.length};
  await p.locator('main .bmap-card:not(.bmap-home) .bmap-node[data-id="books"]').hover();await sleep(700);   /* hover spotlights a node's own links */
  const hv=await p.evaluate(()=>{const r=document.querySelector('main .bmap-card:not(.bmap-home)');const op=e=>+getComputedStyle(e).opacity;const own=[...r.querySelectorAll('.bmap-link[data-to="books"]')].map(op);const other=[...r.querySelectorAll('.bmap-link[data-to="growth"]')].map(op);return {own,other};});R.hover=hv;
  if(!hv.own.length||hv.own.some(x=>x<0.9)||!hv.other.length||hv.other.some(x=>x>0.3))bad.push('living: hovering Books did not spotlight its own links ('+JSON.stringify(hv)+')');await p.mouse.move(5,5);
  await p.evaluate(()=>{location.hash='dash'});await sleep(3000);const H2=await read('main .bmap-home')||{nodes:[]};   /* read the home card again after the map: screens-opened counts move signals between the two reads */
  if(H2.nodes.slice().sort().join('~')!==M.nodes.slice().sort().join('~'))bad.push('living: the home card and the Brain map draw different nodes or colours: home only '+H2.nodes.filter(x=>M.nodes.indexOf(x)<0).join(', ')+'; map only '+M.nodes.filter(x=>H2.nodes.indexOf(x)<0).join(', '));
  if(M.nodes.length!==20)bad.push('living: the Brain map holds '+M.nodes.length+' nodes, wanted 20');}
// 5 reduce motion, on both screens
const rm=await b.newContext({viewport:{width:1400,height:950},reducedMotion:'reduce',serviceWorkers:'block'});await rm.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const q=await rm.newPage();
for(const h of ['dash','brnattend']){await q.goto(base+'#'+h,{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3500);
  const n=await q.evaluate(()=>document.getAnimations().filter(a=>a.effect&&a.effect.target&&a.effect.target.closest&&a.effect.target.closest('.bmap-svg')&&!(a.effect.target.classList&&a.effect.target.classList.contains('bmap-pulse'))&&a.playState==='running').length);
  R['motion_'+h]=n;if(n)bad.push('living: with reduce motion '+n+' animation(s) still run on '+h);}
await rm.close();
// 6 phone width on the home screen
const ph=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await ph.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const m=await ph.newPage();
await m.goto(base+'#dash',{timeout:120000});await m.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
const sw=await m.evaluate(()=>document.documentElement.scrollWidth);R.phone=sw;if(sw>390)bad.push('living: sideways scroll at 390 px on the home screen ('+sw+')');await ph.close();
if(errs.length)bad.push('living: page error '+errs[0].slice(0,100));
}catch(e){bad.push('living run failed: '+String(e.message||e).replace(/\s+/g,' ').slice(0,160));}finally{if(b)await b.close();}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log('living: '+(bad.length?'faults '+bad.join('; '):'72 seats on both screens, the Chair, the four governing seats, then the Chief Advisor to the Chair and the “Plan, then verify the work” seat; every seat coloured as the app ballot reads it; ambient motion never counted as a pulse; the home card draws the Brain map\'s 20 nodes and opens it; reduce-motion still on both screens; no sideways scroll at 390 px'));process.exit(bad.length?1:0);})();
