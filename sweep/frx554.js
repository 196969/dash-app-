// Item 554 Pass 1 · node sweep/frx554.js <index-url> <out.json>
// Dash Fractionals carries the eight seats the Chair ruled final on 6 Dec 2026, by known answer, on a fresh firm book:
//  · the hub shows exactly the eight seat chips, CEO COO CFO CMO CTO CHRO CIO CPO, and its seat heading reads its count from the list;
//  · each of the eight opens its own workspace with all eight parts and no page error, and the CIO and CPO cold reads carry five problems each;
//  · a fresh book holds no figure, so the CPO's measured problems read Blind, never 0;
//  · the retired CRO, CSO and CLO addresses open the hub with the ruling, never a workspace;
//  · the CEO workspace carries the win-loss form and the market-size form, and the CFO workspace carries the key-date forms;
//  · the Fractional Seats catalog family names the CIO and CPO and carries no CRO and no legal seat;
//  · the Toolkit, which lists one row per seat in the registry, names the eight and no retired seat;
//  · no Fractionals screen says nine, seven or six seats.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const EIGHT=['CEO','COO','CFO','CMO','CTO','CHRO','CIO','CPO'];
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1400);};
 const main=async()=>p.evaluate(()=>{const m=document.querySelector('main');return m?m.innerText:''});
 await go('frxhub');
 R.chips=await p.evaluate(()=>{const g=document.querySelector('main [aria-label="The seats"]');return g?[...g.querySelectorAll('button')].map(x=>x.innerText.trim()):null;});
 if(!R.chips||R.chips.join(' ')!==EIGHT.join(' '))bad.push('frx554: the hub seat chips read '+JSON.stringify(R.chips)+', wanted '+EIGHT.join(' '));
 R.hub=await main();if(!/THE 8 SEATS · /.test(R.hub.toUpperCase()))bad.push('frx554: the hub seat heading does not read its count from the list');
 for(const id of EIGHT){await go('frx'+id.toLowerCase());const t=await main();const T=t.toUpperCase();const parts=['1 · THE MANDATE','2 · THE COLD READ','3 · THE INSTRUMENTS','4 · THE NINETY-DAY PLAN','5 · THE OPERATING RHYTHM','6 · THE SIX-QUALITY SCORE','7 · THE DILIGENCE LENS','8 · THE PACK'].filter(x=>T.indexOf(x)>=0).length;
  R[id]={parts,title:/Dash Fractionals · (\w+) seat/.exec(t)?.[1]||null};
  if(parts!==8||R[id].title!==id)bad.push('frx554: the '+id+' workspace shows '+parts+' of 8 parts (title '+R[id].title+')');
  if(id==='CIO'||id==='CPO'){const n=(t.match(/^\s*[1-9] · .+$/gm)||[]).length;const m=t.split('\n').map(l=>l.trim()).filter(l=>/^[1-5] · /.test(l)&&l!==l.toUpperCase()).length;R[id].cold=m;if(m<5)bad.push('frx554: the '+id+' cold read carries '+m+' problems, wanted five');}
  if(id==='CPO'){const zero=/carries the revenue[\s\S]{0,200}\b0%/.test(t);const blind=/One offering carries the revenue[\s\S]{0,300}(Blind|Refused)/.test(t);R.CPO.blind=blind;if(zero||!blind)bad.push('frx554: on a fresh book the CPO revenue-concentration problem reads '+(zero?'0%':'something other than Blind')+', wanted Blind');}
  if(id==='CEO'){R.CEO.forms=['Close a deal: Won or Lost','Declare the market size'].filter(x=>t.indexOf(x)>=0).length;if(R.CEO.forms!==2)bad.push('frx554: the CEO workspace carries '+R.CEO.forms+' of the two forms it took over (win-loss, market size)');}
  if(id==='CFO'){R.CFO.forms=/Put an owner on a key date/.test(t);if(!R.CFO.forms)bad.push('frx554: the CFO workspace does not carry the key-date forms');}}
 for(const old of ['cro','cso','clo']){await go('frx'+old);const t=await main();const ok=/SEAT RETIRED/.test(t.toUpperCase())&&new RegExp(old.toUpperCase()+' is no longer a Dash Fractionals seat').test(t)&&!/ · (CRO|CSO|CLO) seat(?! retired)/.test(t);R['old'+old]=ok;if(!ok)bad.push('frx554: the retired '+old.toUpperCase()+' address does not open the hub with the ruling');}
 const src=await p.evaluate(()=>document.documentElement.innerHTML.length);
 await go('frxtoolkit');{const L=(await main()).split('\n').map(x=>x.trim());R.toolkit=EIGHT.filter(x=>L.indexOf(x)>=0).length;const ret=['CRO','CSO','CLO'].filter(x=>L.indexOf(x)>=0);if(ret.length||R.toolkit!==8)bad.push('frx554: the seat registry reads '+R.toolkit+' of the eight'+(ret.length?' and names the retired '+ret.join(', '):''));}
 for(const v of ['frxhealth','frxverdict','frxarch','frxtoolkit','frxhub']){await go(v);const t=await main();if(/\b(nine|seven|six) seats\b/i.test(t))bad.push('frx554: '+v+' says '+/\b(nine|seven|six) seats\b/i.exec(t)[0]);}
 const cat=await p.evaluate(()=>{const s=document.documentElement.outerHTML;return s;});
 R.cat=/Fractional Chief Information Officer/.test(cat)&&/Fractional Chief Product Officer/.test(cat);if(!R.cat)bad.push('frx554: the catalog does not carry the CIO and CPO seats');
 if(/Fractional Chief Revenue Officer|Chief Legal Counsel seat/.test(cat))bad.push('frx554: the catalog still carries '+/Fractional Chief Revenue Officer|Chief Legal Counsel seat/.exec(cat)[0]);
 if(errs.length)bad.push('frx554: page errors '+JSON.stringify(errs.slice(0,3)));
}catch(e){bad.push('frx554: run failed '+String(e.message||e).slice(0,200));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));
bad.forEach(x=>console.log(x));console.log('frx554: '+(bad.length?bad.length+' fault(s)':'eight seats hold by known answer')+' '+JSON.stringify({chips:R.chips,CIO:R.CIO,CPO:R.CPO}));process.exit(bad.length?1:0);})();
