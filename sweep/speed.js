// Item 498 sweep: the command palette opens quickly, keeps every typed character, and its list follows the text once typing settles.
// node sweep/speed.js <index-url> <out.json>. Limits are generous for a shared runner; the typed-text check is exact.
const {chromium}=require('playwright');const fs=require('fs');const [URL_,OUT]=process.argv.slice(2);
const LIMIT={open:3000,typeAndList:4000};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const faults=[];const R={};try{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1440,height:900}});await c.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL_.replace(/#.*$/,'')+'#dash',{timeout:120000});await p.waitForSelector('aside button.m-nav',{timeout:120000});await sleep(4000);
let t0=Date.now();await p.keyboard.press('Control+k');await p.waitForSelector('input[placeholder^="Search clients"]',{timeout:15000});R.open=Date.now()-t0;
const Q='month-end close';t0=Date.now();await p.keyboard.type(Q,{delay:30});
try{await p.waitForFunction(q=>{const i=document.querySelector('input[placeholder^="Search clients"]');return i&&i.value===q&&[...document.querySelectorAll('button.m-nav')].filter(b=>b.closest('[style*="position: fixed"]')).slice(0,3).some(b=>/Month-end close/.test(b.innerText))},Q,{timeout:20000});R.typeAndList=Date.now()-t0}catch(e){R.typeAndList=null}
R.typed=await p.evaluate(()=>{const i=document.querySelector('input[placeholder^="Search clients"]');return i?i.value:null});
if(R.typed!==Q)faults.push('palette lost typed text: "'+R.typed+'" for "'+Q+'"');
if(R.open>LIMIT.open)faults.push('palette took '+R.open+' ms to open, limit '+LIMIT.open);
if(R.typeAndList===null)faults.push('palette list did not follow the typed text');else if(R.typeAndList>LIMIT.typeAndList)faults.push('typing and list took '+R.typeAndList+' ms, limit '+LIMIT.typeAndList);
await p.keyboard.press('Escape');await sleep(300);await p.keyboard.press('Control+k');await p.waitForSelector('input[placeholder^="Search clients"]');await p.keyboard.type('glossary',{delay:10});await sleep(600);await p.keyboard.press('ArrowDown');await sleep(300);await p.keyboard.press('Enter');await sleep(2000);
R.arrowEnter=await p.title();if(!/Glossary/.test(R.arrowEnter))faults.push('arrow then Enter opened "'+R.arrowEnter+'", not the Glossary');
if(errs.length)faults.push('page error '+errs[0].slice(0,80));await b.close()}catch(e){faults.push('speed run failed: '+String(e.message).slice(0,120))}
R.faults=faults;fs.writeFileSync(OUT,JSON.stringify(R));console.log('speed: palette open '+R.open+' ms, type 15 characters and list '+R.typeAndList+' ms, faults '+faults.length+(faults.length?' '+faults.join('; '):''));process.exit(faults.length?1:0)})();
