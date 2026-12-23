// Item 650 · node sweep/i650.js <base-url> <out.json>
// The Dash Raptor standalone carries the seven Dash Fractionals seats on the sample price list, each at its client day rate, 23 Dec 2026.
const {chromium}=require('playwright');const fs=require('fs');const BASE=process.argv[2].replace(/\/+$/,'').replace(/\/index\.html$/,'');const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PLANT=process.env.PLANT==='1';
const WANT={'FR-CRO-DAY':'1,600','FR-CMO-DAY':'1,350','FR-COO-DAY':'1,500','FR-CFO-DAY':'1,400','FR-CHRO-DAY':'1,350','FR-CTO-DAY':'1,600','FR-COS-DAY':PLANT?'1,251':'1,250'};
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(BASE+'/app-raptor.html?sample=1#products',{timeout:120000});await sleep(2000);
 const rows=await p.$$eval('main tr',t=>t.map(x=>x.innerText.replace(/\s+/g,' ')));
 for(const k of Object.keys(WANT)){const r=rows.find(x=>x.indexOf(k)!==-1)||'';R[k]=r;if(r.indexOf(WANT[k])===-1||r.indexOf('/ day')===-1)bad.push('i650: '+k+' reads "'+r+'", wanted $'+WANT[k]+' / day');}
 if((await p.innerText('main')).indexOf('Dash Fractionals seats')!==-1)bad.push('i650: the DashRite-only card shows in the sample');
 await p.setViewportSize({width:390,height:800});await sleep(400);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)bad.push('i650: the price list runs off the edge at 390px ('+w+')');
 if(errs.length)bad.push('i650: page errors '+errs.join(' | '));
}catch(e){bad.push('i650: run failed '+String(e.message||e).slice(0,200));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));console.log('i650: '+(bad.length?bad.length+' fault(s)':'the seven seats hold'));process.exit(bad.length?1:0);})();
