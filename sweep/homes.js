// Item 496 sweep: every screen opens by its address with its path on top, and every parent screen lists the screens inside it.
// node sweep/homes.js <index-url> <homes-plan.json> <out.json>. The plan is written by sweep.py from the app's own maps.
const {chromium}=require('playwright');const fs=require('fs');
const [URL_,PLAN,OUT]=process.argv.slice(2);const P=JSON.parse(fs.readFileSync(PLAN,'utf8'));const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const faults=[];let n=0;try{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:950}});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
let p=null;const errs=[];const fresh=async()=>{if(p){try{await p.close()}catch(e){}}p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{timeout:120000});await sleep(2500);};
await fresh();
for(const [id,kids,par] of P){if(n&&n%120===0)await fresh();n++;errs.length=0;
  try{await p.evaluate(i=>{location.hash=i},id);let r=null;
    for(let w=0;w<16;w++){await sleep(200);r=await p.evaluate(i=>{const c=document.getElementById('drCrumb');if(!c||c.getAttribute('data-k')!==i)return null;const a=document.getElementById('drArea');
      return {cur:(c.querySelector('[aria-current]')||{}).textContent||'',links:[...c.querySelectorAll('button')].map(x=>x.textContent),lab:a?a.querySelector('.a-lab').textContent:'',row:a?a.querySelectorAll('.a-row button').length:0,ak:a?a.getAttribute('data-k'):''}},id);if(r)break;}
    if(!r){faults.push(id+': no path on top after opening by address');continue}
    if(!r.cur.trim())faults.push(id+': path has no current screen');
    if(par&&r.links.indexOf(par)<0)faults.push(id+': path does not name its parent '+par);
    if(kids>0&&(r.row!==kids||!r.lab.endsWith('· '+kids)))faults.push(id+': In this area lists '+r.row+' of '+kids);
    if(kids===0&&r.lab)faults.push(id+': In this area shown on a screen with nothing inside');
    if(errs.length)faults.push(id+': page error '+errs[0].slice(0,80));
  }catch(e){faults.push(id+': '+String(e.message).slice(0,80));await fresh();}}
await b.close()}catch(e){faults.push('homes run failed: '+String(e.message).slice(0,120))}
fs.writeFileSync(OUT,JSON.stringify({screens:n,faults}));
console.log('homes: '+n+' screens opened by address, faults '+faults.length+(faults.length?' '+faults.slice(0,8).join('; '):''));process.exit(faults.length?1:0)})();
