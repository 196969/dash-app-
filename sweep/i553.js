// Item 553 · node sweep/i553.js <index-url> <out.json>
// Known answers through Dash's own writers, on a fresh firm book:
//  · Pass 2 (data honesty): the dashboard reads the plan of record (2026 window $53,500 with December from Finance settings, December plan
//    $5,000), never the retired $68,250 year or $4,500 month; an invoice sent and not yet paid leaves Blended DSO Blind on Invoices and on
//    Collections, never -Infinity; Sales analytics reads Blind for a win rate with no closed deal, says "No target set" where none is
//    declared, and shows no NaN; the Job projector's gap to goal reads the plan of record and its December row carries no seeded plan;
//    a deal saved by an older build with a stage outside the board is placed in the first column, flagged, and the board never throws;
//    the retired Won stamp '13 Nov 12:40' is gone from the source.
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
 // ---- the retired Won stamp
 const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');if(html.indexOf('13 Nov 12:40')>=0)bad.push('i553: the source still carries the retired stamp 13 Nov 12:40');
 if(errs.length)bad.push('i553: page error '+errs[0]);
}catch(e){bad.push('i553: harness error '+String(e.message).slice(0,200));}finally{if(b)await b.close();}
 fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));console.log('i553: '+(bad.length?bad.length+' fault(s)':'every known answer read')+' '+JSON.stringify({dso:R.dsoInv,gap:R.gap,plan26:R.plan26}));process.exit(bad.length?1:0);})();
