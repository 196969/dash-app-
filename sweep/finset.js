// Item 518 Pass 1 · Finance Settings known answers: node finset.js <index-url> <out.json>
// 1 a fresh book reads the ruled plan: $18,000 every quarter (Q1 moved from $12,000 by the Chair, 5 Dec 2026, Item 551), a year of $72,000, all-in burn $1,240.50, reserve $7,443 ·
// 2 the year is derived: Q2 typed to $20,000 through the screen moves the year to $74,000 on Finance settings and on the year-end planner ·
// 3 a book still carrying the retired $500,000 target reads the four quarters, and its old default retainers and draw are retired with it ·
// 4 the screen is reachable, clean on accessibility, and folds without sideways scroll at 390 px.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js',{paths:[process.cwd(),path.join(__dirname,'..')]}),'utf8');
const base=URL_.replace(/#.*$/,'');
(async()=>{const bad=[];const R={};let b;try{b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1400,height:950}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'#finset',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
if(!await p.evaluate(()=>!!window.DashFin))throw new Error('window.DashFin is missing from this build');
// 1 the ruled plan on a fresh book
const f0=await p.evaluate(()=>window.DashFin.read());R.fresh={q:f0.q,year:f0.year,allIn:f0.allIn,reserve:f0.reserveTarget,open:f0.openingCash,draw:f0.draw};
if(JSON.stringify(f0.q)!=='[18000,18000,18000,18000]')bad.push('finset: fresh quarters read '+JSON.stringify(f0.q)+', wanted 18000, 18000, 18000, 18000');
if(f0.year!==72000)bad.push('finset: fresh year reads '+f0.year+', wanted 72000 from the four quarters');
if(f0.allIn!==1240.5)bad.push('finset: all-in burn reads '+f0.allIn+', wanted 1240.5 from the 15 cost lines');
if(f0.reserveTarget!==7443)bad.push('finset: reserve target reads '+f0.reserveTarget+', wanted 7443');
if(f0.openingCash!==null||f0.draw!==null)bad.push('finset: opening cash or draw reads a number on a fresh book, wanted unmeasured');
const txt0=await p.evaluate(()=>document.querySelector('main').innerText);if(txt0.indexOf('$72,000')<0)bad.push('finset: the screen does not show the $72,000 year');if(/\$500,000/.test(txt0))bad.push('finset: the screen still shows $500,000');
// 3 the retired target, as a pure-rule fixture (never written into the book)
const L=await p.evaluate(()=>window.DashFin.read({y27:{target:'500000',retainers:'4',retFee:'2000',draw:'8000',rate:'350',avgFee:'3200'}}));R.legacy={year:L.year,retainers:L.retainers,draw:L.draw,legacy:L.legacy};
if(L.year!==72000||L.retainers!==0||L.draw!==null||!L.legacy)bad.push('finset: a book with the retired $500,000 target reads year '+L.year+', retainers '+L.retainers+', draw '+L.draw+'; wanted 72000, 0, unmeasured');
// 2 Q2 to $20,000 through the screen's own input
const q2=p.locator('main input.fin-in[data-fin="q2"]');if(await q2.count()!==1)bad.push('finset: the Q2 input is missing');else{await q2.fill('20000');await q2.dispatchEvent('change');await sleep(900);
  const f1=await p.evaluate(()=>window.DashFin.read());R.afterQ2=f1.year;if(f1.year!==74000)bad.push('finset: Q2 at $20,000 moved the year to '+f1.year+', wanted 74000');
  const t1=await p.evaluate(()=>document.querySelector('main').innerText);if(t1.indexOf('$74,000')<0)bad.push('finset: the screen does not show $74,000 after Q2 changed');
  await p.evaluate(()=>{location.hash='yearend'});await sleep(1500);const yeRead=()=>p.evaluate(()=>{const c=[...document.querySelectorAll('main .card')].find(x=>x.children[0]&&x.children[0].textContent.trim()==='Revenue target');return c&&c.children[1]?c.children[1].textContent.trim():null;});   /* figures count up on arrival: read until two reads a second apart agree */
  let prev=null;for(let i=0;i<20;i++){const v=await yeRead();if(v&&v===prev)break;prev=v;await sleep(1000);}R.yearend=prev;
  if(R.yearend!=='$74,000')bad.push('finset: the year-end planner reads '+R.yearend+' after Q2 changed, wanted $74,000');}
// 5 Item 551: a saved firm book still holding $12,000 opens at $18,000 (first quarter and next-quarter target); one holding $15,000 keeps its own figure. Loaded through the backup import, never written into the live book by hand.
{const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message));q.on('dialog',d=>d.dismiss().catch(()=>{}));
 const go=async h=>{await q.goto(base+'#'+h,{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(4000);};
 await go('enterprise');const [dl]=await Promise.all([q.waitForEvent('download',{timeout:20000}),q.locator('main button',{hasText:/back ?up/i}).first().click()]);const fb=path.join(path.dirname(path.resolve(OUT)),'finset-base.json');await dl.saveAs(fb);
 for(const [q1,wantQ1] of [['12000',18000],['15000',15000]]){const B=JSON.parse(fs.readFileSync(fb,'utf8'));const st=B.state||B;const c=Object.assign({},st.connectors);delete c.i551Filed;c.quarterTarget=12000;st.connectors=c;st.y27=Object.assign({},st.y27||{},{q1:q1});
  const fp=path.join(path.dirname(path.resolve(OUT)),'finset-i551-'+q1+'.json');fs.writeFileSync(fp,JSON.stringify({savedAt:new Date().toISOString(),state:st}));
  await go('enterprise');await q.locator('main input[type=file][accept=".json,application/json"]').first().setInputFiles(fp);await sleep(3000);
  await go('finset');const f=await q.evaluate(()=>window.DashFin.read());R['i551_'+q1]={q1:f.q[0],year:f.year};
  if(f.q[0]!==wantQ1)bad.push('finset: a saved book holding '+q1+' opens with Q1 '+f.q[0]+', wanted '+wantQ1+' (Item 551)');
  await go('dash');const tile=q.locator('main [aria-label="Q1 2027 revenue"]');const tx=(await tile.count())?(await tile.innerText()).replace(/\n/g,' | '):'NO CARD';R['i551tile_'+q1]=tx.slice(0,120);
  if(!/of \$18,000/.test(tx))bad.push('finset: after loading a book with the $12,000 target the Q1 tile reads "'+tx.slice(0,90)+'", wanted the $18,000 target (Item 551)');}
 await q.close();}
// 4 accessibility and phone width
await p.evaluate(()=>{location.hash='finset'});await sleep(1500);await p.addScriptTag({content:AXE});
const ax=await p.evaluate(async()=>{const r=await axe.run(document.querySelector('main'),{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']});return r.violations.filter(x=>x.impact==='critical'||x.impact==='serious').map(x=>x.id+'×'+x.nodes.length)});R.a11y=ax;if(ax.length)bad.push('finset: accessibility '+ax.join(', '));
const ph=await b.newContext({viewport:{width:390,height:844}});await ph.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const m=await ph.newPage();
await m.goto(base+'#finset',{timeout:120000});await m.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
const sw=await m.evaluate(()=>document.documentElement.scrollWidth);R.phone=sw;if(sw>390)bad.push('finset: sideways scroll at 390 px ('+sw+')');await ph.close();
if(errs.length)bad.push('finset: page error '+errs[0].slice(0,100));
}catch(e){bad.push('finset run failed: '+String(e.message||e).replace(/\s+/g,' ').slice(0,160));}finally{if(b)await b.close();}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log('finset: '+(bad.length?'faults '+bad.join('; '):'a fresh book reads $18,000 a quarter and $72,000 a year, $1,240.50 all-in burn and a $7,443 reserve; Q2 typed to $20,000 moves the year to $74,000 here and on the year-end planner; a saved book at $12,000 opens at $18,000 and one at $15,000 keeps it (Item 551); the retired $500,000 target is not read; accessibility clean; no sideways scroll at 390 px'));process.exit(bad.length?1:0);})();
