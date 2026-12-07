// Item 515 · the Live Brain Map's known answers: node node brainmap.js <index-url> <out.json>
// 1 an untied trial balance turns Books amber and only Books · 2 a node with no declared signal reads grey, never green ·
// 3 a newly Paid invoice fires exactly one Brain pulse, to Books · 4 a new delegation fires exactly one Second Seat pulse ·
// 5 reduce-motion stops the motion · 6 accessibility at baseline and no sideways scroll at 390 px, map folded to the list ·
// 7 every node opens its screen. Reads only: fixtures go to the map's pure rules, never into the book.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js',{paths:[process.cwd(),path.join(__dirname,'..')]}),'utf8');
(async()=>{const bad=[];const R={};let b;try{b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1400,height:950}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL_.replace(/#.*$/,'')+'#brnattend',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3500);
if(!await p.evaluate(()=>!!window.DashBrainMap))throw new Error('window.DashBrainMap is missing from this build');
// 1 and 2: every declared signal clear except the trial balance tie
const ids=['decide','approvals','tie','cash30','runway','pipe','seq','bdquiet','posts','propage','followdue','rework','nextstep','checkin','learn','conc','backup','tiles','stmtrec'];
const rows=ids.map(id=>({id,name:id,value:'plant',state:id==='tie'?'tripped':'clear'}));
const C=await p.evaluate(r=>window.DashBrainMap.classify(r,[],[]),rows);R.classify=C.stand.map(n=>n.id+':'+n.status);
const amber=C.stand.filter(n=>n.status==='amber').map(n=>n.id);if(amber.join()!=='books')bad.push('brainmap: an untied trial balance turned '+(amber.join(', ')||'nothing')+' amber, wanted Books only');
['legal','acquisitions','mentorship'].forEach(k=>{const n=C.stand.find(x=>x.id===k);if(!n||n.status!=='grey')bad.push('brainmap: node '+k+' with no reading reads '+(n&&n.status)+', not grey');   /* since Item 553 Pass 8 these three declare a signal; a row this test leaves out of the register reads Blind, so grey */});
['command','growth','projects','people','learn','portal','connectors'].forEach(k=>{const n=C.stand.find(x=>x.id===k);if(!n||n.status!=='green')bad.push('brainmap: '+k+' with every declared signal clear reads '+(n&&n.status)+', not green');});
const U=await p.evaluate(r=>window.DashBrainMap.classify(r,[],[]),rows.map(x=>x.id==='tie'?Object.assign({},x,{state:'unmeasured'}):x));const ub=U.stand.find(x=>x.id==='books');if(!ub||ub.status!=='grey')bad.push('brainmap: Books with an unmeasured signal reads '+(ub&&ub.status)+', not grey');
// Item 527 E4: with every other signal clear, a statement that does not reconcile turns Books amber and nothing else
const S2=await p.evaluate(r=>window.DashBrainMap.classify(r,[],[]),rows.map(x=>Object.assign({},x,{state:x.id==='stmtrec'?'tripped':'clear'})));const a2=S2.stand.filter(n=>n.status==='amber').map(n=>n.id);if(a2.join()!=='books')bad.push('brainmap: a statement that does not reconcile turned '+(a2.join(', ')||'nothing')+' amber, wanted Books only');
// 3 and 4: pulses from record changes
const e3=await p.evaluate(()=>window.DashBrainMap.events({inv:[['1006','Sent']],del:[],comms:3},{inv:[['1006','Paid']],del:[],comms:3}));R.e3=e3;
if(!(e3.length===1&&e3[0].by==='brain'&&e3[0].to==='books'))bad.push('brainmap: a newly Paid invoice fired '+JSON.stringify(e3)+', wanted one Brain pulse to Books');
const e4=await p.evaluate(()=>window.DashBrainMap.events({inv:[],del:[],comms:0},{inv:[],del:[['D1','tie']],comms:0}));R.e4=e4;
if(!(e4.length===1&&e4[0].by==='seat'))bad.push('brainmap: a new delegation fired '+JSON.stringify(e4)+', wanted one Second Seat pulse');
const e0=await p.evaluate(()=>window.DashBrainMap.events({inv:[['1006','Paid']],del:[['D1','']],comms:2},{inv:[['1006','Paid']],del:[['D1','']],comms:2}));if(e0.length)bad.push('brainmap: nothing changed yet '+e0.length+' pulse(s) fired');
// the live read: 20 nodes, each opens its screen
const L=await p.evaluate(()=>window.DashBrainMap.read());R.read={nodes:L.nodes.length,pulses:L.pulses};
if(L.nodes.length!==20)bad.push('brainmap: the map holds '+L.nodes.length+' nodes, wanted 2 overseers, 11 standalones and 7 sellables');
if(L.nodes.some(n=>n.status==='green'&&['legal','acquisitions','mentorship'].indexOf(n.id)>=0))bad.push('brainmap: a node with no declared signal reads green on the live map');
const svgN=await p.locator('main .bmap-node').count();if(svgN!==20)bad.push('brainmap: '+svgN+' nodes drawn, wanted 20');
for(let i=0;i<L.nodes.length;i++){const want=L.nodes[i].go;await p.evaluate(()=>{location.hash='dash'});await sleep(1300);await p.evaluate(()=>{location.hash='brnattend'});await p.waitForSelector('main .bmap-node',{state:'attached',timeout:20000});await sleep(400);
  await p.locator('main .bmap-node').nth(i).dispatchEvent('click');await sleep(700);const v=await p.evaluate(()=>window.DashBrainMap.view());
  if(v!==want)bad.push('brainmap: node '+L.nodes[i].id+' opened '+v+', wanted '+want);}
// 5 reduce motion
const rm=await b.newContext({viewport:{width:1400,height:950},reducedMotion:'reduce'});await rm.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const q=await rm.newPage();
await q.goto(URL_.replace(/#.*$/,'')+'#brnattend',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
const an=await q.evaluate(()=>{const c=document.querySelector('main .bmap-core');const ss=[...document.styleSheets].map(s=>{try{return [...s.cssRules].map(r=>r.cssText).join(' ')}catch(e){return ''}}).join(' ');return {core:c?getComputedStyle(c).animationName:'missing',pulseRule:(()=>{const sv=document.querySelector('main .bmap-svg');if(!sv)return false;const x=document.createElementNS('http://www.w3.org/2000/svg','path');x.setAttribute('class','bmap-pulse');x.setAttribute('d','M0 0 L10 10');sv.appendChild(x);const nm=getComputedStyle(x).animationName;x.remove();return nm==='none';})()}});R.motion=an;
if(an.core!=='none')bad.push('brainmap: with reduce motion the core still animates ('+an.core+')');if(!an.pulseRule)bad.push('brainmap: no reduce-motion rule stops the pulses');await rm.close();
// 6 accessibility on the map card, and phone width
await p.evaluate(()=>{location.hash='brnattend'});await sleep(1500);await p.addScriptTag({content:AXE});
const ax=await p.evaluate(async()=>{const r=await axe.run(document.querySelector('main .bmap-card'),{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']});return r.violations.filter(x=>x.impact==='critical'||x.impact==='serious').map(x=>x.id+'×'+x.nodes.length)});R.a11y=ax;if(ax.length)bad.push('brainmap: accessibility '+ax.join(', '));
const ph=await b.newContext({viewport:{width:390,height:844}});await ph.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const m=await ph.newPage();
await m.goto(URL_.replace(/#.*$/,'')+'#brnattend',{timeout:120000});await m.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
const phone=await m.evaluate(()=>{const w=document.querySelector('main .bmap-phone');const sv=w&&w.querySelector('svg');const fs=sv?[...sv.querySelectorAll('.bmap-plabel')].map(t=>Number(t.getAttribute('font-size'))*sv.getBoundingClientRect().width/sv.viewBox.baseVal.width):[];return {sw:document.documentElement.scrollWidth,wrap:getComputedStyle(document.querySelector('main .bmap-wrap')).display,list:document.querySelectorAll('main .bmap-list button').length,pshow:!!(w&&w.offsetParent),pnodes:w?w.querySelectorAll('.bmap-pnode').length:0,pmin:fs.length?Math.round(Math.min(...fs)*10)/10:0}});R.phone=phone;
// Item 539 (the Chair, 17:36 MST 3 Dec): a phone draws its own Brain map, the same 20 areas, with words of at least 10 px
if(!phone.pshow||phone.pnodes!==20)bad.push('brainmap: the phone map shows '+phone.pnodes+' areas at 390 px, wanted 20 (Item 539)');else if(phone.pmin<10)bad.push('brainmap: the phone map words read '+phone.pmin+' px at 390 px, wanted at least 10 (Item 539)');
{const t=await m.evaluate(()=>{const x=[...document.querySelectorAll('main .bmap-pnode')].find(g=>g.dataset.id==='growth')||document.querySelectorAll('main .bmap-pnode')[3];return x?x.dataset.id:null});if(t){await m.locator('main .bmap-pnode[data-id="'+t+'"]').first().click();await sleep(800);const c=await m.evaluate(()=>{const c=document.querySelector('main .bmap-phone-card');return c&&c.offsetParent?c.innerText:''});R.phoneCard=c.slice(0,80);if(!c)bad.push('brainmap: tapping an area on the phone map opens no card (Item 539)');}}
if(phone.sw>390)bad.push('brainmap: sideways scroll at 390 px ('+phone.sw+')');if(phone.wrap!=='none')bad.push('brainmap: the drawn map is not folded at 390 px');if(phone.list!==20)bad.push('brainmap: the list holds '+phone.list+' buttons at 390 px, wanted 20');await ph.close();
if(errs.length)bad.push('brainmap: page error '+errs[0].slice(0,100));
}catch(e){bad.push('brainmap run failed: '+String(e.message||e).replace(/\s+/g,' ').slice(0,160));}finally{if(b)await b.close();}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log('brainmap: '+(bad.length?'faults '+bad.join('; '):'20 nodes; an untied trial balance turns Books amber alone; nodes with no reading read grey; one Brain pulse for a Paid invoice and one Second Seat pulse for a delegation; reduce-motion still; accessibility clean; folded to a list at 390 px; every node opens its screen'));process.exit(bad.length?1:0);})();
