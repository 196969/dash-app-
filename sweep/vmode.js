// Item 553 Passes 6 and 7 · node sweep/vmode.js <index-url> <out.json>
// Simple, Advanced and Trace figures, by known answer, on every titled screen of the firm book and on a customer book's home:
//  · Simple folds every top-level card past the fourth, and the fold button names exactly how many it folded; pressing it shows them all;
//  · Advanced folds nothing; the choice survives a reload (a per-viewer convenience, held in this browser);
//  · Trace figures opens a dialog on a card by click and by keyboard (Tab to the card, Enter), lists the card's figures, names the card's
//    source or says Blind, and Escape closes it and returns focus to the card;
//  · coverage is measured, never typed: how many figure cards on all screens name their source.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const URL_=process.argv[2];const OUT=process.argv[3]||'vmode.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[];const R={screens:0,folded:0,cards:0,figCards:0,srcCards:0,blindCards:0,traceOK:0};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.speechSynthesis&&(window.speechSynthesis.speak=()=>{});");
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
const base=URL_.replace(/#.*$/,'');await p.goto(base+'#dash',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
const root=path.dirname(path.dirname(path.resolve(__filename)));
const src=execFileSync('python3',['-c','import sys;sys.path.insert(0,sys.argv[1]);from codec import decode;print(decode(open(sys.argv[2],encoding="utf-8").read())[1])',root,path.join(root,'index.html')],{maxBuffer:64*1024*1024}).toString();
const H=JSON.parse(src.match(/static get DR_HOME\(\) \{ (?:\/\*.*?\*\/ )?return (\{.*?\}); \}/)[1]);let ids=Object.keys(H).filter(k=>H[k][2]).sort();if(process.env.VM_IDS)ids=process.env.VM_IDS.split(',');
if(!await p.locator('#dash-vmode').count())throw new Error('the view group is missing');
const press=async m=>{await p.locator('#dash-vmode button[data-m="'+m+'"]').click();await sleep(150);};
const read=()=>p.evaluate(()=>{const m=document.querySelector('main');const top=[...m.querySelectorAll('.card')].filter(c=>!c.parentElement.closest('main .card'));const more=document.getElementById('dash-vmore');
  return {top:top.length,folded:top.filter(c=>c.getAttribute('data-fold')==='1').length,hidden:top.filter(c=>c.getAttribute('data-fold')==='1'&&getComputedStyle(c).display==='none').length,more:more&&!more.hidden&&document.contains(more)?more.textContent:''};});
await press('simple');
for(const id of ids){await p.evaluate(id=>{location.hash=id},id);await sleep(700);let r=await read();for(let k=0;k<10&&r.folded!==Math.max(0,r.top-4);k++){await sleep(300);r=await read();}   /* a slow screen settles within three seconds; the fold is read once it has */if(process.env.VM_DEBUG)console.log(id,JSON.stringify(r));R.screens++;const want=Math.max(0,r.top-4);
 if(r.folded!==want||r.hidden!==want)bad.push('vmode: Simple on '+id+' folds '+r.folded+' (hidden '+r.hidden+') of '+r.top+' cards, wanted '+want);
 if(want&&!new RegExp('· '+want+' more$').test(r.more))bad.push('vmode: the fold button on '+id+' reads "'+r.more+'", wanted '+want+' more');
 if(!want&&r.more)bad.push('vmode: a fold button shows on '+id+' with nothing folded');
 if(want){R.folded++;await p.locator('#dash-vmore').click();await sleep(250);const r2=await read();if(r2.hidden||r2.folded)bad.push('vmode: after Show the full screen, '+id+' still hides '+r2.hidden);}
 if(bad.length>8)break;}
await press('advanced');{await p.evaluate(()=>{location.hash='bkkprpt'});await sleep(800);const r=await read();if(r.hidden||r.folded||r.more)bad.push('vmode: Advanced still folds '+r.hidden+' cards');}
await press('simple');await p.reload();await p.waitForSelector('#dash-vmode',{timeout:120000});await sleep(2500);await p.evaluate(()=>{location.hash='bkkprpt'});await sleep(800);
{const pr=await p.getAttribute('#dash-vmode button[data-m="simple"]','aria-pressed');const r=await read();if(pr!=='true'||!r.folded)bad.push('vmode: Simple did not survive a reload (pressed '+pr+', folded '+r.folded+')');}
await press('advanced');await press('trace');
for(const id of ids){await p.evaluate(id=>{location.hash=id},id);await sleep(600);
 const cov=await p.evaluate(()=>{const FIG=/(-?\$\s?[\d,]+(?:\.\d+)?|-?\d+(?:\.\d+)?\s?%|\b\d{1,3}(?:,\d{3})+\b)/;const SRC=/(\bsource\b|\bbasis\b|read from|reads? the book|from the book|\bas of\b)/i;const m=document.querySelector('main');const top=[...m.querySelectorAll('.card')].filter(c=>!c.parentElement.closest('main .card'));
   let f=0,s=0;top.forEach(c=>{const t=c.innerText||'';if(FIG.test(t)){f++;if(SRC.test(t))s++;}});return {n:top.length,f,s};});
 R.cards+=cov.n;R.figCards+=cov.f;R.srcCards+=cov.s;}
R.blindCards=R.figCards-R.srcCards;
// the trace itself, by click and by keyboard, on a known screen
await p.evaluate(()=>{location.hash='bkkprpt'});await sleep(900);
await p.locator('main .card').nth(1).click();await sleep(300);
let d=await p.evaluate(()=>{const x=document.getElementById('dash-trace');return x?{role:x.getAttribute('role'),h:(x.querySelector('h2')||{}).textContent,lis:x.querySelectorAll('li').length,txt:x.innerText.slice(0,300),focus:document.activeElement&&document.activeElement.textContent}:null});
if(!d||d.role!=='dialog'||!/^Trace · /.test(d.h||''))bad.push('vmode: Trace by click did not open the dialog');else R.traceOK++;
if(d&&!/Blind|come from/.test(d.txt))bad.push('vmode: the trace names neither a source nor Blind');
await p.keyboard.press('Escape');await sleep(200);if(await p.locator('#dash-trace').count())bad.push('vmode: Escape did not close the trace');
await p.evaluate(()=>{const c=[...document.querySelectorAll('main .card[data-trace-tab="1"]')][2];c&&c.focus();});await p.keyboard.press('Enter');await sleep(300);
d=await p.evaluate(()=>!!document.getElementById('dash-trace'));if(!d)bad.push('vmode: Trace by keyboard (Enter on a card) did not open');else R.traceOK++;
await p.keyboard.press('Escape');await sleep(200);const back=await p.evaluate(()=>document.activeElement&&document.activeElement.getAttribute('data-trace-tab'));if(back!=='1')bad.push('vmode: focus did not return to the card after the trace closed');
await press('trace');{const t=await p.evaluate(()=>document.querySelectorAll('main .card[data-trace-tab]').length);if(t)bad.push('vmode: '+t+' cards keep their trace tab stop after Trace is turned off');}
// a customer book carries the same controls
const c2=await ctx.newPage();await c2.goto(base+'?book=customer#qbxhome',{timeout:120000});await sleep(5000);if(!await c2.locator('#dash-vmode button[data-m="trace"]').count())bad.push('vmode: a customer book has no view controls');await c2.close();
R.errors=errs.slice(0,3);if(errs.length)bad.push('vmode: page error '+errs[0].slice(0,100));}catch(e){bad.push('vmode: run failed '+String(e.message).slice(0,200))}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));bad.slice(0,10).forEach(x=>console.log(x));
console.log('vmode: '+(bad.length?bad.length+' fault(s)':'Simple folds and unfolds on '+R.screens+' screens ('+R.folded+' had cards to fold), Advanced folds none, the choice survives a reload, Trace opens by click and keyboard; '+R.srcCards+' of '+R.figCards+' figure cards name their source, '+R.blindCards+' read Blind'));try{await b.close()}catch(e){}process.exit(bad.length?1:0)})();
