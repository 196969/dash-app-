// Item 553 Pass 7 · node sweep/bellaall.js <index-url> <out.json> [customer]
// Bella reaches every screen, with no gaps, by known answer: every titled screen in the sidebar map (DR_HOME), every one of the
// eleven standalones and every twin is asked "open <its title>" through the same Ask box the voice layer feeds, on the firm book
// (and, with "customer", on a customer book). Pass mark: all of them. A screen Bella cannot open is named.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const URL_=process.argv[2];const OUT=process.argv[3]||'bellaall.json';const CUST=process.argv[4]==='customer';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[];const R={asked:0,opened:0,miss:[]};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.speechSynthesis&&(window.speechSynthesis.speak=()=>{});window.open=()=>null;window.print=()=>{};");
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
const base=URL_.replace(/#.*$/,'');await p.goto((CUST?base+(base.includes('?')?'&':'?')+'book=customer':base)+'#askdash',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(4000);
const root=path.dirname(path.dirname(path.resolve(__filename)));
const src=execFileSync('python3',['-c','import sys;sys.path.insert(0,sys.argv[1]);from codec import decode;print(decode(open(sys.argv[2],encoding="utf-8").read())[1])',root,path.join(root,'index.html')],{maxBuffer:64*1024*1024}).toString();
const H=JSON.parse(src.match(/static get DR_HOME\(\) \{ (?:\/\*.*?\*\/ )?return (\{.*?\}); \}/)[1]);
// the screens this book opens: a customer book opens only its own screens (Item 531 Pass 4), read here by opening each address and seeing whether it stays
let ids=Object.keys(H).filter(k=>H[k][2]).sort();
if(CUST){const ok=[];for(const id of ids){const h=await p.evaluate(async id=>{location.hash='qbxhome';await new Promise(r=>setTimeout(r,120));location.hash=id;await new Promise(r=>setTimeout(r,300));const m=document.querySelector('main');return (id==='qbxhome'||!/^Books \u00b7 Home/.test(((m&&m.innerText)||'').trim()))?location.hash.replace('#',''):'refused';},id);if(h===id)ok.push(id);}R.refused=ids.length-ok.length;ids=ok;}   // a screen a customer book does not carry renders its Books home in place
R.screens=ids.length;
const askCust=async q=>p.evaluate(async q=>{const btn=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Ask\u2026'&&x.offsetParent);if(!btn){location.hash='qbxhome';await new Promise(r=>setTimeout(r,600));}
  const b2=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Ask\u2026'&&x.offsetParent);if(!b2)return 'no Ask control';b2.click();await new Promise(r=>setTimeout(r,250));
  const d=document.querySelector('[role=dialog]');if(!d)return 'no dialog';const inp=d.querySelector('input');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(inp,q);inp.dispatchEvent(new Event('input',{bubbles:true}));
  await new Promise(r=>setTimeout(r,60));[...d.querySelectorAll('button')].find(x=>x.classList.contains('btn-primary')).click();await new Promise(r=>setTimeout(r,700));return location.hash.replace('#','');},q);
const ask=CUST?askCust:async q=>{const r=await p.evaluate(async q=>{location.hash='askdash';await new Promise(r=>setTimeout(r,350));const inp=document.querySelector('main input[aria-label="Which clients have the highest gross margin?"]');if(!inp)return 'no ask box';
  const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(inp,q);inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,80));
  const btn=[...document.querySelectorAll('main button')].find(x=>/^\s*Ask\s*$/.test(x.textContent));if(!btn)return 'no ask button';btn.click();await new Promise(r=>setTimeout(r,900));return location.hash.replace('#','');},q);return r;};
for(const id of ids){const got=await ask('open '+H[id][2]);R.asked++;if(got===id)R.opened++;else R.miss.push([id,H[id][2],got]);}
if(R.opened!==R.asked)bad.push('bellaall: Bella opened '+R.opened+' of '+R.asked+' screens'+(CUST?' on a customer book':'')+'; missed '+R.miss.slice(0,5).map(x=>x[1]+' (went to '+x[2]+')').join(', '));
if(R.asked<(CUST?20:150))bad.push('bellaall: only '+R.asked+' screens were asked');
if(CUST){ // book answers on a customer book come from that book alone: a fresh customer book holds no firm figure and no firm client
 await p.evaluate(()=>{location.hash='qbxhome'});await sleep(800);R.answers=[];
 for(const q of ['what is my cash balance','how much do clients owe me','what is 15 percent of 12000','who is my biggest client','what is my Q1 target']){await askCust(q);await sleep(300);const txt=await p.evaluate(()=>document.body.innerText);const i=txt.indexOf(q);R.answers.push([q,i<0?'(no answer shown)':txt.slice(i+q.length,i+q.length+220).replace(/\s+/g,' ').trim()]);}
 const all=JSON.stringify(R.answers);if(/Everlast|18,000|72,000|DashRite/.test(all))bad.push('bellaall: a customer-book answer names a firm figure or client: '+all.slice(0,200));
 if(R.answers.filter(a=>a[1]==='(no answer shown)').length)bad.push('bellaall: a customer-book question showed no answer: '+R.answers.filter(a=>a[1]==='(no answer shown)').map(a=>a[0]).join(', '));
 if(!/1,800/.test(R.answers[2][1]))bad.push('bellaall: the customer-book calculator read '+R.answers[2][1].slice(0,60));}
R.errors=errs.slice(0,3);if(errs.length)bad.push('bellaall: page error '+errs[0].slice(0,80));}catch(e){bad.push('bellaall: run failed '+String(e.message).slice(0,160))}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));bad.forEach(x=>console.log(x));console.log('bellaall: '+(bad.length?bad.length+' fault(s)':'Bella opened every one of '+R.asked+' screens'+(CUST?' on a customer book':' on the firm book')));try{await b.close()}catch(e){}process.exit(bad.length?1:0)})();
