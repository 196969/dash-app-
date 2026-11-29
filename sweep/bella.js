// Item 500 · node sweep/bella.js <index-url> <out.json>. Bella by known answer, through the same Ask box the voice layer feeds.
//  Screens: 30 titled screens spread across the sidebar (a different slice each day), each asked as "open <title>" (pass mark 28 of 30)
//  and as "take me to <two title words>" (pass mark 24 of 30). Money: sums and book answers with known results (all must pass).
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const URL_=process.argv[2];const OUT=process.argv[3]||'bella.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[];const R={nav:[],money:[]};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.speechSynthesis&&(window.speechSynthesis.speak=()=>{});window.open=()=>null;window.print=()=>{};");
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
await p.goto(URL_.replace(/#.*$/,'')+'#askdash',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(5000);
const root=path.dirname(path.dirname(path.resolve(__filename)));const {execFileSync}=require('child_process');
const src=execFileSync('python3',['-c','import sys;sys.path.insert(0,sys.argv[1]);from codec import decode;print(decode(open(sys.argv[2],encoding="utf-8").read())[1])',root,path.join(root,'index.html')],{maxBuffer:64*1024*1024}).toString();
const H=JSON.parse(src.match(/static get DR_HOME\(\) \{ (?:\/\*.*?\*\/ )?return (\{.*?\}); \}/)[1]);const ids=Object.keys(H).filter(k=>H[k][2]).sort();
const day=Number(process.env.BELLA_DAY||Math.floor(Date.now()/864e5));const step=Math.floor(ids.length/30);const pick=[];for(let i=0;i<30;i++)pick.push(ids[(i*step+day%step)%ids.length]);
const ask=async q=>{await p.evaluate(()=>{location.hash='askdash'});await sleep(800);const inp=p.locator('main input[aria-label="Which clients have the highest gross margin?"]');if(!await inp.count())return {hash:'no ask box',txt:''};
 await inp.fill(q);await inp.press('Tab');await sleep(120);await p.locator('main button',{hasText:/^\s*Ask\s*$/}).first().click();await sleep(1800);
 const hash=await p.evaluate(()=>location.hash.replace('#',''));const txt=(await p.locator('main').innerText()).slice(0,3000);return {hash,txt};};
const loose=t=>t.toLowerCase().replace(/&/g,'and').replace(/[·:,()]/g,' ').split(/\s+/).filter(w=>w.length>3).slice(0,2).join(' ');
for(const id of pick){const t=H[id][2];const a=await ask('open '+t);const l=loose(t);const c=l?await ask('take me to '+l):{hash:id};R.nav.push({id,t,exact:a.hash,loose:l,looseAt:c.hash});}
const ex=R.nav.filter(x=>x.exact===x.id).length,lo=R.nav.filter(x=>x.looseAt===x.id).length;R.exact=ex;R.loose=lo;
if(ex<28)bad.push('open by title '+ex+' of 30 (pass mark 28): missed '+R.nav.filter(x=>x.exact!==x.id).slice(0,4).map(x=>x.t).join(', '));
if(lo<24)bad.push('open by two words '+lo+' of 30 (pass mark 24)');
const K=[['what is 15 percent of 12000',/1,800 — worked as/],['if I bill 10 hours at 350 dollars what do I make',/\$3,500 — worked as/],['what is 12000 divided by 13',/923\.08 — worked as/],['how much do I need per week to hit my Q1 target',/collected of \$[\d,]+ · \d+%/],['how much do clients owe me',/Clients owe you/],['who owes me the most',/(owes the most|Nobody owes you)/],['what did I collect this month',/^Collected in [A-Z][a-z]+ \d{4}: \$/m]];
for(const [q,re] of K){const a=await ask(q);const i=a.txt.indexOf(q);const ans=i<0?'':a.txt.slice(i+q.length,i+q.length+300).replace(/\s+/g,' ').trim();R.money.push({q,ans:ans.slice(0,160)});if(!re.test(ans))bad.push('money "'+q+'" read "'+ans.slice(0,70)+'"');}
R.errors=errs.slice(0,3);if(errs.length)bad.push('page error '+errs[0].slice(0,80));}catch(e){bad.push('bella run failed: '+String(e.message).slice(0,160))}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log('bella: '+(bad.length?'faults '+bad.join('; ').replace(/\s+/g,' '):'open by title '+R.exact+'/30, by two words '+R.loose+'/30, '+R.money.length+' money answers meet their known results'));try{await b.close()}catch(e){}process.exit(bad.length?1:0)})();
