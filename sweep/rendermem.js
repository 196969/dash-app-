// Item 525 · the render memory never outlives its render: node rendermem.js <index-url> <out.json>
// The app's own rule 21 test (Brain · Memory) changes a copy of the book in memory, then requires the app's render to show every
// cache-fed figure from the current book. Since Pass 1 remembers Founders readings within a render, a memory that survived the
// render would show the previous book here. Satisfied passes; Violated or Blind fails.
const {chromium}=require('playwright');const fs=require('fs');const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));const base=URL_.replace(/#.*$/,'');
(async()=>{const bad=[];let R={};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950},serviceWorkers:'block'});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");await ctx.route(/api\.github\.com|dash-api-steel/,r=>r.abort());
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(base+'#brnmemory',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
const btn=p.locator('main button',{hasText:/rule 21/i}).first();if(!(await btn.count()))throw new Error('no rule 21 button on Brain · Memory');
await btn.click();let toast='';for(let i=0;i<40&&!/Rule 21 test:/.test(toast);i++){await sleep(250);toast=await p.evaluate(()=>{const t=[...document.querySelectorAll('body *')].find(e=>e.children.length===0&&/^Rule 21 test:/.test((e.textContent||'').trim()));return t?t.textContent.trim():'';});}
R={toast:toast.slice(0,300),errors:errs.slice(0,3)};if(!/^Rule 21 test: Satisfied/.test(toast))bad.push('rendermem: '+(toast?toast.slice(0,240):'the rule 21 test gave no reading'));
if(errs.length)bad.push('rendermem: page error '+errs[0].slice(0,160));}catch(e){bad.push('rendermem: '+String(e.message||e).slice(0,200));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));console.log(bad.length?'RENDERMEM FAILED\n'+bad.join('\n'):'RENDERMEM PASSED · '+R.toast.slice(0,160));process.exit(bad.length?1:0);})();
