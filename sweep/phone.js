// Item 540 · Dash on a phone: node sweep/phone.js <index-url> <out.json>
// One link. At 390 px wide (a phone) every screen read here must:
//  · never scroll sideways, and keep every block inside the screen unless it sits in its own scroll box;
//  · keep the header to 160 px and the Continue bar to 70 px, so the screen's own content has the room;
//  · show no text under 11 px and no button under 32 px tall;
//  · turn a table too wide for the phone into one card per row, each cell labelled by its column.
// At 1400 px wide (the web) nothing may change: the header buttons keep their own height, no table turns to cards,
// and the header tools are not put in a scroll box.
// Item 548: at 390 px, on the screens that draw charts, no chart text reads under 11 px (font size times the drawing's own scale) and
// no chart runs off the edge outside its own scroll box; Today leads with the welcome, the one thing today, the Brain card and the
// follow-ups. At 1400 px Today keeps its desktop order and no chart is widened.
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
const CHARTS=['reason','rollfc','cmdxcash','drlive','bkkpccc','fndxhome','command','memory'];let widened=0;R.charts={};   /* Item 548 Pass 3: the screens the full read found with chart text under 11 px */
for(const v of CHARTS){await p.evaluate(h=>{location.hash=h},v);await sleep(1400);
 const c=await p.evaluate(()=>{const m=document.querySelector('main');const W=innerWidth;const clip=e=>{let x=e.parentElement;while(x&&x!==document.body){const o=getComputedStyle(x).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return x;x=x.parentElement}return null};let min=null,txt='',off=0,wide=0,n=0;
  m.querySelectorAll('svg').forEach(g=>{if(g.parentElement&&g.parentElement.closest('svg'))return;const rc=g.getBoundingClientRect();if(rc.width<40||rc.height<1)return;n++;if(g.dataset.pcw)wide++;if(rc.right>W+2){const x=clip(g);if(!x||x.getBoundingClientRect().right>W+2)off++;}
   g.querySelectorAll('text').forEach(t=>{if(!t.textContent.trim())return;const M=t.getScreenCTM();if(!M)return;const px=(parseFloat(getComputedStyle(t).fontSize)||0)*Math.hypot(M.a,M.b);if(px>0&&(min===null||px<min)){min=px;txt=t.textContent.trim().slice(0,24);}});});
  return {n,min:min===null?null:Math.round(min*10)/10,txt,off,wide}});R.charts[v]=c;widened+=c.wide;
 if(!c.n)bad.push('phone: '+v+' draws no chart at 390 px, so the chart rule reads nothing there');
 if(c.min!==null&&c.min<11)bad.push('phone: chart text under 11 px at 390 px on '+v+' ('+c.min+' px: "'+c.txt+'")');
 if(c.off)bad.push('phone: a chart runs off the edge at 390 px on '+v+' ('+c.off+')');}
if(!widened)bad.push('phone: no chart was widened on any chart screen read, so the chart rule is not proved');
await p.evaluate(()=>{location.hash='dash'});await sleep(1800);
const ORDER=async()=>q0.evaluate(()=>{const m=document.querySelector('main .m-scroll');const y=s=>{const e=m&&m.querySelector(':scope > '+s);return e&&e.getBoundingClientRect().height>0?Math.round(e.getBoundingClientRect().top):null};return {welcome:y('.rb-welcome'),one:y('.dash-onething'),brain:y('.bmap-card'),follow:y('.dash-followups'),tickets:y('.dash-todaytk'),rhythm:y('.dash-rhythm'),focus:y('.dash-focus'),hw:(document.querySelector('main .rb-welcome')||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height}});
let q0=p;const to=await ORDER();R.todayPhone=to;
if(Object.values(to).some(v=>v===null))bad.push('phone: Today at 390 px is missing a box ('+JSON.stringify(to)+')');
else if(!(to.welcome<to.one&&to.one<to.brain&&to.brain<to.follow&&to.follow<to.rhythm&&to.follow<to.focus))bad.push('phone: Today at 390 px does not lead with the welcome, the one thing today, the Brain card and the follow-ups ('+['welcome','one','brain','follow','rhythm','focus'].sort((a,b)=>to[a]-to[b]).join(' > ')+')');
if(to.follow!==null&&to.tickets!==null&&!(to.follow<to.tickets&&to.tickets<to.rhythm))bad.push('phone: the Tickets box on Today at 390 px does not follow the follow-ups');   /* Item 549 */
if(to.hw<60)bad.push('phone: the welcome card on Today is squeezed to '+Math.round(to.hw)+' px at 390 px');
await ph.close();
const dk=await b.newContext({viewport:{width:1400,height:950}});await dk.addInitScript(INIT);const q=await dk.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,140)));
await q.goto(base+'#salxhotleads',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='salxhotleads'});await sleep(2000);
const d=await q.evaluate(()=>{const head=document.querySelector('main > header');const tools=head?head.lastElementChild:null;const hb=head?[...head.querySelectorAll('button.btn')].filter(e=>e.offsetParent).map(e=>Math.round(e.getBoundingClientRect().height)):[];const nx=document.getElementById('drNext');return {cards:document.querySelectorAll('main table.pc-cards').length,toolsScroll:tools?getComputedStyle(tools).overflowX:'',hb:hb.slice(0,4),label:nx&&nx.firstElementChild?getComputedStyle(nx.firstElementChild).display:''}});R.web=d;
if(d.cards)bad.push('phone: the web version at 1400 px turned '+d.cards+' table(s) to cards');
if(d.toolsScroll==='auto'||d.toolsScroll==='scroll')bad.push('phone: the web version at 1400 px puts the header tools in a scroll box');
if(d.hb.some(h=>h>32))bad.push('phone: the web version at 1400 px shows header buttons '+d.hb.join(', ')+' px tall, wanted their own 28 to 32');
if(d.label==='none')bad.push('phone: the web version at 1400 px hides the Continue label');
await q.evaluate(()=>{location.hash='dash'});await sleep(1800);q0=q;const tw=await ORDER();R.todayWeb=tw;   /* Item 548: the desktop order of Today is Item 535's, untouched */
if(Object.values(tw).some(v=>v===null)||!(tw.welcome<tw.brain&&tw.brain<tw.one&&tw.one<tw.rhythm&&tw.rhythm<tw.focus&&tw.focus<tw.tickets&&tw.tickets<tw.follow))   /* Item 549: on the web the Tickets box sits right above Follow-ups, so Follow-ups stays the box before Back up the book (Item 535 Pass 4) */bad.push('phone: Today at 1400 px is no longer in its desktop order ('+['welcome','one','brain','follow','tickets','rhythm','focus'].sort((a,b)=>tw[a]-tw[b]).join(' > ')+')');
await q.evaluate(()=>{location.hash='reason'});await sleep(1500);const dw=await q.evaluate(()=>document.querySelectorAll('main svg[data-pcw]').length+document.querySelectorAll('main .pc-chart').length);if(dw)bad.push('phone: the web version at 1400 px widens '+dw+' chart(s)');
await dk.close();
}catch(e){bad.push('phone: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
const real=errs.filter(e=>!/fetch|Failed to load|CORS|network/i.test(e));if(real.length)bad.push('phone: page error: '+real[0]);
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));
if(bad.length){console.log(bad.slice(0,8).join(' | '));process.exit(1);}
console.log('phone: '+Object.keys(R.screens).length+' screens at 390 px, none scrolls sideways or runs off the edge, no text under 11 px, no button under 32 px, '+R.cards+' wide table(s) shown as cards, header and Continue bar compact; '+Object.keys(R.charts||{}).length+' chart screens read with no chart text under 11 px and none off the edge; Today leads with the welcome, the one thing today, the Brain card and the follow-ups; the web version at 1400 px unchanged, Today in its desktop order');})();
