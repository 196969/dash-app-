// Item 540 · Dash on a phone: node sweep/phone.js <index-url> <out.json>
// One link. At 390 px wide (a phone) every screen read here must:
//  · never scroll sideways, and keep every block inside the screen unless it sits in its own scroll box;
//  · keep the header to 160 px and the Continue bar to 70 px, so the screen's own content has the room;
//  · show no text under 11 px and no button under 32 px tall;
//  · turn a table too wide for the phone into one card per row, each cell labelled by its column.
// At 1400 px wide (the web) nothing may change: the header buttons keep their own height, no table turns to cards,
// and the header tools are not put in a scroll box.
const {chromium}=require('playwright');const fs=require('fs');const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SCREENS=['dash','salxhotleads','salxcontacts','approvals','cpxportal','coreport','qbxhome','invoices','hrxpeople','brnattend','playbooks','cmdxcapital','expenses','pipeline','bkkpje','fndxcouncil','ceo','reports','bkkprec','prjxeng'];
const INIT="try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;";
(async()=>{const bad=[];const R={screens:{}};const errs=[];let b;try{b=await chromium.launch();const base=URL_.replace(/#.*$/,'');
const ph=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await ph.addInitScript(INIT);const p=await ph.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
await p.goto(base+'#dash',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
let cards=0;
for(const v of SCREENS){await p.evaluate(h=>{location.hash=h},v);await sleep(1100);
 const r=await p.evaluate(()=>{const m=document.querySelector('main');if(!m)return null;const W=innerWidth;const vis=e=>!!e.offsetParent;
  const clip=e=>{let x=e.parentElement;while(x&&x!==document.body){const o=getComputedStyle(x).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return true;x=x.parentElement}return false};
  const out=[...m.querySelectorAll('*')].filter(e=>vis(e)&&!e.closest('svg')&&e.getBoundingClientRect().right>W+2&&!clip(e)).map(e=>e.tagName.toLowerCase()+'.'+String(e.className||'').split(/\s+/)[0]);
  let tiny=null;const tw=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);let n,seen=0;while(!tiny&&(n=tw.nextNode())&&seen<6000){seen++;const el=n.parentElement;if(!n.data.trim()||!el||!vis(el)||el.closest('svg'))continue;const fs=parseFloat(getComputedStyle(el).fontSize);if(fs<11)tiny=fs+' px: "'+n.data.trim().slice(0,30)+'"';}
  const small=[...m.querySelectorAll('button,a.btn,[role=button]')].filter(e=>vis(e)&&!e.closest('svg')).map(e=>[e,e.getBoundingClientRect()]).filter(([e,r])=>r.height>0&&r.height<32).map(([e,r])=>Math.round(r.height)+' px "'+(e.innerText||'').trim().slice(0,24)+'"');
  const wideT=[...m.querySelectorAll('table')].filter(t=>vis(t)&&!t.classList.contains('pc-cards')&&t.scrollWidth>(t.parentElement?t.parentElement.clientWidth:W)+2).length;
  const head=document.querySelector('main > header');const nx=document.getElementById('drNext');
  return {page:document.documentElement.scrollWidth>W+1,out:out.slice(0,3),outN:out.length,tiny,small:small.slice(0,2),smallN:small.length,wideT,cards:m.querySelectorAll('table.pc-cards').length,head:head?Math.round(head.getBoundingClientRect().height):0,next:nx&&vis(nx)?Math.round(nx.getBoundingClientRect().height):0}});
 if(!r){bad.push('phone: '+v+' has no main area');continue;}R.screens[v]=r;cards+=r.cards;
 if(r.page)bad.push('phone: sideways scroll at 390 px on '+v);
 if(r.outN)bad.push('phone: blocks run off the right edge at 390 px on '+v+' ('+r.outN+': '+r.out.join(', ')+')');
 if(r.tiny)bad.push('phone: text under 11 px at 390 px on '+v+' ('+r.tiny+')');
 if(r.smallN)bad.push('phone: buttons under 32 px tall at 390 px on '+v+' ('+r.smallN+': '+r.small.join('; ')+')');
 if(r.wideT)bad.push('phone: a table wider than the phone stays a table on '+v+' ('+r.wideT+')');
 if(r.head>160)bad.push('phone: the header stands too tall at 390 px on '+v+' ('+r.head+' px, wanted 160 or less)');
 if(r.next>70)bad.push('phone: the Continue bar stands too tall at 390 px on '+v+' ('+r.next+' px, wanted 70 or less)');}
R.cards=cards;if(!cards)bad.push('phone: no table turned to cards on any screen read, so the card rule is not proved');
await ph.close();
const dk=await b.newContext({viewport:{width:1400,height:950}});await dk.addInitScript(INIT);const q=await dk.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,140)));
await q.goto(base+'#salxhotleads',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='salxhotleads'});await sleep(2000);
const d=await q.evaluate(()=>{const head=document.querySelector('main > header');const tools=head?head.lastElementChild:null;const hb=head?[...head.querySelectorAll('button.btn')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().height)):[];const nx=document.getElementById('drNext');return {cards:document.querySelectorAll('main table.pc-cards').length,toolsScroll:tools?getComputedStyle(tools).overflowX:'',hb:hb.slice(0,4),label:nx&&nx.firstElementChild?getComputedStyle(nx.firstElementChild).display:''}});R.web=d;
if(d.cards)bad.push('phone: the web version at 1400 px turned '+d.cards+' table(s) to cards');
if(d.toolsScroll==='auto'||d.toolsScroll==='scroll')bad.push('phone: the web version at 1400 px puts the header tools in a scroll box');
if(d.hb.some(h=>h>32))bad.push('phone: the web version at 1400 px shows header buttons '+d.hb.join(', ')+' px tall, wanted their own 28 to 32');
if(d.label==='none')bad.push('phone: the web version at 1400 px hides the Continue label');
await dk.close();
}catch(e){bad.push('phone: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
const real=errs.filter(e=>!/fetch|Failed to load|CORS|network/i.test(e));if(real.length)bad.push('phone: page error: '+real[0]);
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));
if(bad.length){console.log(bad.slice(0,8).join(' | '));process.exit(1);}
console.log('phone: '+Object.keys(R.screens).length+' screens at 390 px, none scrolls sideways or runs off the edge, no text under 11 px, no button under 32 px, '+R.cards+' wide table(s) shown as cards, header and Continue bar compact; the web version at 1400 px unchanged');})();
