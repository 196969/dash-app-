// Item 497 · the Founders 72 ballot, run outside the app by the app's own rule (window.DashBallot). Read-only.
//   node sweep/ballot.js <index-url> --action "text" [--book backup.json] --out ballot.json    run one ballot
//   node sweep/ballot.js <index-url> --probe --out probe.json                                  known answers; exit 1 on any miss
// A book is restored only through Dash's own restore control. Ballot records file in the governing set, never in this repository.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const argv=process.argv.slice(2);const URL_=argv[0];const opt=k=>{const i=argv.indexOf(k);return i>0?argv[i+1]:null};const OUT=opt('--out')||'ballot.json';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function open(ctx){const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  await p.goto(URL_.replace(/#.*$/,'')+'#fndxhome',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});
  for(let i=0;i<40&&!(await p.evaluate(()=>!!(window.DashBallot&&window.DashBallot.ready())));i++)await sleep(500);return {p,errs};}
async function council(p){await p.evaluate(()=>{location.hash='cmdxcommand'});await sleep(800);await p.evaluate(()=>{location.hash='fndxhome'});
  for(let i=0;i<30;i++){await sleep(400);const t=await p.evaluate(()=>{const m=document.querySelector('main').innerText.match(/(\d+) of (\d+) seats agree with “([^”]*)”, all voting \(([\d.]+) of ([\d.]+) by council weight/);return m?m.slice(1):null});if(t)return t;}return null;}
async function restore(p,file){await p.evaluate(()=>{location.hash='enterprise'});await sleep(1500);
  const inp=p.locator('main input[type=file][accept=".json,application/json"]').first();if(!await inp.count())throw new Error('restore control not found on Enterprise access points');
  await inp.setInputFiles(file);await sleep(1500);}
async function backup(p,dir){await p.evaluate(()=>{location.hash='enterprise'});await sleep(1500);
  const [d]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('main button',{hasText:/back ?up/i}).first().click()]);const f=path.join(dir,'book-base.json');await d.saveAs(f);return JSON.parse(fs.readFileSync(f,'utf8'));}
const run=(p,a)=>p.evaluate(a=>window.DashBallot.run(a),a);
(async()=>{let code=0;const b=await chromium.launch();try{const ctx=await b.newContext({viewport:{width:1500,height:950},acceptDownloads:true});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const {p,errs}=await open(ctx);if(!await p.evaluate(()=>!!window.DashBallot))throw new Error('window.DashBallot is missing from this build');
if(!argv.includes('--probe')){if(opt('--book')){await restore(p,opt('--book'))}
  const scr=await council(p);const r=await run(p,opt('--action'));r.screen=scr;r.build=await p.evaluate(async()=>{try{const b=await(await fetch(location.href.split('#')[0].split('?')[0],{cache:'no-store'})).arrayBuffer();const d=await crypto.subtle.digest('SHA-256',b);return 'Build '+[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,8)}catch(e){return null}});
  r.pageErrors=errs.slice(0,3);fs.writeFileSync(OUT,JSON.stringify(r,null,1));
  console.log('ballot: '+(r.ran?(r.seats+' seats on "'+r.action+'" · agree '+r.tally.agree+' ('+r.tally.weightAgree+') · neutral '+r.tally.neutral+' ('+r.tally.weightNeutral+') · dissent '+r.tally.dissent+' ('+r.tally.weightDissent+') of '+r.tally.weightAll):r.reason));process.exit(r.ran?0:1);}
// known answers
const miss=[];const P={};const dir=path.dirname(path.resolve(OUT));
const scr=await council(p);const own=await run(p);P.screen=scr;P.own={action:own.action,seats:own.seats,tally:own.tally,roster:[own.rosterSeats,own.rosterWeight]};
if(!scr)miss.push('council screen tally not found');
else{const [ag,se,act,wa,wt]=scr;if(+ag!==own.tally.agree||+se!==own.seats||act!==own.action||Math.abs(+wa-own.tally.weightAgree)>0.05||Math.abs(+wt-own.tally.weightAll)>0.05)miss.push('ballot differs from the council screen: screen '+scr.join('/')+' vs ballot '+[own.tally.agree,own.seats,own.action,own.tally.weightAgree,own.tally.weightAll].join('/'));}
if(own.seats!==72||own.rosterWeight!==737)miss.push('roster is '+own.seats+' seats at '+own.rosterWeight+', not 72 at 737');
const base=await backup(p,dir);const st=base.state||base;
const gov=r=>Object.fromEntries(r.votes.filter(v=>/^governing/.test(v.tier)).map(v=>[v.name,v.stance]));
const A=JSON.parse(JSON.stringify(st));A.keyDates=(A.keyDates||[]).map(d=>Array.isArray(d)?[d[0],d[1],d[2]||'Timothy A. Edick'].concat(d.slice(3)):d);A.bkkp=Object.assign({},A.bkkp||{},{recHist:[{id:'REC-PLANT',account:'1000',acctName:'Plant',when:'plant',stmtBalance:0,clearedCount:0,clearedKeys:[],diff:0,locked:true}]});
const B=JSON.parse(JSON.stringify(st));B.keyDates=(B.keyDates||[]).concat([['2027-02-01','Plant: compliance date with no owner','']]);B.bkkp=Object.assign({},B.bkkp||{},{recHist:[]});
for(const [k,S] of [['A',A],['B',B]]){const f=path.join(dir,'book-plant-'+k+'.json');fs.writeFileSync(f,JSON.stringify({savedAt:new Date().toISOString(),state:S}));await restore(p,f);await council(p);P[k]=gov(await run(p,'Plant '+k));}
const want={A:'agree',B:'dissent'};for(const k of ['A','B'])for(const n of ['Legal seat L1','Legal seat L2','Accounting seat A1','Accounting seat A2'])if(P[k][n]!==want[k])miss.push('plant '+k+': '+n+' reads '+P[k][n]+', wanted '+want[k]);
const ch=(await run(p,'Plant action')).votes.find(v=>v.tier==='chair');if(!ch||ch.stance!=='agree'||!/Plant action/.test(ch.reason))miss.push('the Chair does not carry the stated action');
const r0=await run(p,'Plant action');if(r0.tally.agree+r0.tally.neutral+r0.tally.dissent!==72)miss.push('stances do not add to 72');
P.errors=errs.slice(0,3);if(errs.length)miss.push('page error '+errs[0].slice(0,80));P.miss=miss;fs.writeFileSync(OUT,JSON.stringify(P,null,1));
console.log('ballot probe: screen '+(scr?scr[0]+' of '+scr[1]+' on "'+scr[2]+'"':'not found')+' · plant A governing '+JSON.stringify(P.A)+' · plant B governing '+JSON.stringify(P.B)+' · misses '+miss.length+(miss.length?' '+miss.join('; '):''));code=miss.length?1:0;
}catch(e){console.log('ballot run failed: '+String(e.message).slice(0,200));code=1}await b.close();process.exit(code)})();
