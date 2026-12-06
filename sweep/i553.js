// Item 553 · node sweep/i553.js <index-url> <out.json>
// Known answers through Dash's own writers, on a fresh firm book (Passes 3 and 4 are listed after Pass 2):
//  · Pass 2 (data honesty): the dashboard reads the plan of record (2026 window $53,500 with December from Finance settings, December plan
//    $5,000), never the retired $68,250 year or $4,500 month; an invoice sent and not yet paid leaves Blended DSO Blind on Invoices and on
//    Collections, never -Infinity; Sales analytics reads Blind for a win rate with no closed deal, says "No target set" where none is
//    declared, and shows no NaN; the Job projector's gap to goal reads the plan of record and its December row carries no seeded plan;
//    a deal saved by an older build with a stage outside the board is placed in the first column, flagged, and the board never throws;
//    the retired Won stamp '13 Nov 12:40' is gone from the source.
//  · Pass 3 (chart kit): a chart is reachable by keyboard; an arrow key shows the value with its as-of date (and source where the chart
//    declares one) and reads it to a screen reader; Escape clears it and no mark title is left blank; a tap shows the tip; an engine chart
//    reads its value by keyboard and no engine mark shows a pointer cursor without an action.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1400);};
 const main=async()=>p.evaluate(()=>document.querySelector('main').innerText);
 const after=(t,label)=>{const L=t.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(label);return i<0?'MISSING':L[i+1];};
 // ---- the plan of record on the dashboard
 const f=await p.evaluate(()=>window.DashFin.read());R.dec=f.dec26hi;
 const plan26=4500+9000+14500+20500+(Number(f.dec26hi)||0);R.plan26=plan26;
 await go('dash');const d=await main();R.dash=d.slice(0,200);
 const money=n=>'$'+Math.round(n).toLocaleString('en-US');
 if(/68,250/.test(d))bad.push('i553: the dashboard year plan still reads the retired $68,250');
 if(new Date().getFullYear()===2026&&d.indexOf(money(plan26)+' full plan')<0)bad.push('i553: the dashboard year plan does not read '+money(plan26)+' full plan');
 if(new Date().getFullYear()===2026&&new Date().getMonth()===11&&d.indexOf('plan '+money(f.dec26hi))<0)bad.push('i553: the dashboard month plan does not read plan '+money(f.dec26hi)+' (December from Finance settings)');
 // ---- an invoice sent and unpaid: DSO is Blind
 await go('salechain');for(let k=0;k<4;k++){const c=p.locator('main .chain-go');if(!await c.count())break;await c.first().click();await sleep(800);}
 await go('invoices');const iv=await main();R.dsoInv=after(iv,'Blended DSO');
 if(/Infinity|NaN/.test(iv))bad.push('i553: invoices Blended DSO shows Infinity or NaN');
 if(!/^Blind/.test(R.dsoInv))bad.push('i553: invoices Blended DSO reads "'+R.dsoInv+'", wanted Blind with an invoice sent and nothing paid');
 await go('collections');const co=await main();if(co.indexOf('Blind · no paid revenue yet')<0||/Infinity|NaN/.test(co))bad.push('i553: collections DSO does not read Blind · no paid revenue yet');
 // ---- Sales analytics with no closed deal
 await go('salesan');const sa=await main();R.sa=sa.slice(0,400);
 if(/NaN|Infinity|undefined/.test(sa))bad.push('i553: sales analytics shows NaN, Infinity or undefined');
 if(after(sa,'Win rate')!=='Blind')bad.push('i553: sales analytics win rate reads "'+after(sa,'Win rate')+'", wanted Blind with no closed deal');
 if(sa.indexOf('No target set')<0)bad.push('i553: sales analytics does not say No target set where none is declared');
 // ---- Job projector
 await go('projector');const pj=await main();R.gap=after(pj,'Gap to goal');
 if(/19,750/.test(pj))bad.push('i553: the job projector December row still carries the seeded $19,750');
 if(new Date().getFullYear()===2026&&R.gap!==money(plan26))bad.push('i553: projector gap to goal reads "'+R.gap+'", wanted '+money(plan26)+' from the plan of record with nothing paid');
 // ---- a stage outside the board, in a book saved by an older build
 await go('engtemplates');const u=p.locator('main button',{hasText:'Use this template'});if(await u.count())await u.first().click();await sleep(900);
 await go('dash');await sleep(3000);await p.close();   // the old page's last save lands before the plant
 p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,160)));await p.route('**/index.html?plant553',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>plant</title>'}));await p.goto(URL_+'?plant553');
 const planted=await p.evaluate(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=='dashrite.book.v8')continue;const J=JSON.parse(localStorage.getItem(k));if(!J||!J.data||!Array.isArray(J.data.deals)||!J.data.deals.length)return 'no deals';J.data.deals[0].stage=9;J.data.deals[0].company='Stage Nine Test Co';localStorage.setItem(k,JSON.stringify(J));return 'ok';}return 'no book';});
 R.planted=planted;if(planted!=='ok')bad.push('i553: the stage guard could not be read ('+planted+')');else{
  const e0=errs.length;await p.goto(URL_);let up=true;try{await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:60000});}catch(x){up=false;}await sleep(2500);
  if(!up){bad.push('i553: the stage guard: the app did not render after reopening a book with a stage outside the board ('+(errs[errs.length-1]||'no page error')+')');}else{await go('pipeline');const pl=await main();
  if(errs.length>e0)bad.push('i553: the stage guard: the board threw ('+errs[errs.length-1]+')');
  if(pl.indexOf('Stage Nine Test Co')<0)bad.push('i553: the stage guard: a deal with stage 9 vanished from the board');
  if(pl.indexOf('Stage not recognised (9)')<0)bad.push('i553: the stage guard: the deal with stage 9 is not flagged');}}
 // ---- Pass 3: the chart kit — keyboard, touch and the screen-reader line
 await go('expenses');await sleep(900);
 const kit=await p.waitForSelector('main svg[data-dr-kit][tabindex="0"]',{state:'attached',timeout:5000}).then(()=>true,()=>false);
 if(!kit)bad.push('i553: the chart kit: Expense ledger has no chart reachable by keyboard');else{
  const h=await p.$('main svg[data-dr-kit][tabindex="0"]');await h.focus();await p.keyboard.press('ArrowRight');await sleep(250);
  const k1=await p.evaluate(()=>({o:getComputedStyle(document.getElementById('drTip')).opacity,t:((document.getElementById('drTip').firstChild||{}).textContent||'').trim(),m:((document.querySelector('#drTip .dr-tip-meta')||{}).textContent||''),l:document.getElementById('drLive').textContent.trim()}));R.kit=k1;
  if(k1.o!=='1'||!k1.t)bad.push('i553: the chart kit: a key press on a chart shows no tip');
  else if(k1.l.indexOf(k1.t)!==0)bad.push('i553: the chart kit: the screen-reader line does not read the tip ('+k1.l+')');
  if(k1.o==='1'&&!/^As of \d{1,2} \w{3}|^As of \w{3} \d{1,2}, \d{4}/.test(k1.m))bad.push('i553: the chart kit: the tip carries no as-of date ('+k1.m+')');
  await p.keyboard.press('Escape');await sleep(250);if(await p.evaluate(()=>getComputedStyle(document.getElementById('drTip')).opacity)!=='0')bad.push('i553: the chart kit: Escape does not clear the tip');
  const tl=await p.evaluate(()=>[...document.querySelectorAll('main svg[data-dr-kit] title')].filter(t=>!t.textContent.trim()).length);if(tl)bad.push('i553: the chart kit: '+tl+' mark title(s) left blank after the tip closed');}
 let tp=await p.evaluate(()=>{const m=[...document.querySelectorAll('main svg[data-dr-kit] rect, main svg[data-dr-kit] circle, main svg[data-dr-kit] path')].find(x=>{const t=x.querySelector(':scope > title');return (t&&t.textContent.trim())||x.getAttribute('data-tip');});if(!m)return 'no mark';m.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch'}));return 'sent';});if(tp==='sent'){await sleep(300);tp=await p.evaluate(()=>{const tip=document.getElementById('drTip');return getComputedStyle(tip).opacity+'|'+tip.textContent.trim();});}
 R.tap=tp;if(!/^1\|./.test(tp))bad.push('i553: the chart kit: a tap on a chart mark shows no tip ('+tp+')');
 await go('drlive');await sleep(1500);
 const en=await p.evaluate(()=>{const s=document.querySelector('main .dr-chart svg[data-dr-kit]');return s?String(s.getAttribute('tabindex')):'none';});
 if(en!=='0')bad.push('i553: the chart kit: a Live charts engine chart is not reachable by keyboard ('+en+')');else{const h=await p.$('main .dr-chart svg[data-dr-kit]');await h.focus();await p.keyboard.press('ArrowRight');await sleep(250);const t=await p.evaluate(()=>((document.getElementById('drTip').firstChild||{}).textContent||'').trim()+' | '+((document.querySelector('#drTip .dr-tip-meta')||{}).textContent||''));R.engine=t;if(!/: .* \| As of .* · ./.test(t))bad.push('i553: the chart kit: an engine chart reads no value, as-of date and source by keyboard ('+t+')');await p.keyboard.press('Escape');}
 const pc=await p.evaluate(()=>[...document.querySelectorAll('main .dr-chart [data-tip]')].filter(m=>m.style.cursor==='pointer').length);if(pc)bad.push('i553: the chart kit: engine marks show a pointer cursor with no action ('+pc+')');
 // ---- the retired Won stamp
 const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');if(html.indexOf('13 Nov 12:40')>=0)bad.push('i553: the source still carries the retired stamp 13 Nov 12:40');
 if(errs.length)bad.push('i553: page error '+errs[0]);
}catch(e){bad.push('i553: harness error '+String(e.message).slice(0,200));}finally{if(b)await b.close();}
 fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));console.log('i553: '+(bad.length?bad.length+' fault(s)':'every known answer read')+' '+JSON.stringify({dso:R.dsoInv,gap:R.gap,plan26:R.plan26}));process.exit(bad.length?1:0);})();
