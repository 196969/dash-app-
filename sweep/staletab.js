// Item 573 · node sweep/staletab.js <index-url> <out-dir>
// Two tabs on one firm book: tab B imports two rules and saves; tab A, still holding the older book, imports one rule.
// Known answer: A refuses to save and says so, the stored book keeps B's two rules and not A's, a reload of A shows B's rules,
// and A writes no autosave over B's.
// Item 662: each tab is waited for until its own opening saves end (the stored book is still for 4 s), never for a fixed 4.5 s: on a slow machine the first tab
// saved after the second had opened, which made the second tab the older one. Known answer added: opening a second tab leaves the first able to save.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL_=process.argv[2];const OUT=process.argv[3]||'.';fs.mkdirSync(OUT,{recursive:true});
const settle=async p=>{const at=()=>p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('dashrite.book.v8')||'{}').savedAt||''}catch(e){return ''}});await p.locator('main input[type=file]').first().waitFor({state:'attached',timeout:30000});await sleep(4000);let last=await at(),still=0;for(let i=0;i<160&&still<16;i++){await sleep(250);const z=await at();still=z===last?still+1:0;last=z;}};
const seed=(f,ids)=>{fs.writeFileSync(path.join(OUT,f),JSON.stringify({rules:ids.map(i=>({rid:i,domain:'Plant',rule:'Plant rule '+i,src:'plant'}))}));return path.join(OUT,f);};
(async()=>{const bad=[];let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const A=await ctx.newPage();await A.goto(URL_+'#rulebook');await settle(A);const B=await ctx.newPage();await B.goto(URL_+'#rulebook');await settle(B);
 const cnt=async p=>p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const v=L[L.indexOf('Rules on file')+1]||'';return /^\d+$/.test(v)?+v:0;});
 const stored=async p=>p.evaluate(()=>{try{const j=JSON.parse(localStorage.getItem('dashrite.book.v8'));const e=(((j.data||{}).connectors||{}).x473||{}).rulebook;return (e&&e.entries||[]).map(r=>r.rid);}catch(x){return []}});
 const base=await cnt(A);
 await B.locator('main input[type=file]').first().setInputFiles(seed('b.json',['PB1','PB2']));await sleep(2500);
 await A.bringToFront();const toastA=[];A.on('console',()=>{});
 await A.locator('main input[type=file]').first().setInputFiles(seed('a.json',['PA1']));let lostAt=0;for(let i=0;i<32;i++){await sleep(250);const z=await stored(B);if(!(z.includes('PB1')&&z.includes('PB2'))||z.includes('PA1')){lostAt=i+1;break;}}if(lostAt)bad.push('staletab: the stored book lost tab B\'s rules '+(lostAt*250)+' ms after the older tab changed');
 const said=await A.evaluate(()=>document.body.innerText.includes('saved from another Dash tab'));
 const st=await stored(A);const auto=await A.evaluate(()=>{try{return JSON.stringify(JSON.parse(localStorage.getItem('dash.autosave')||'{}')).includes('"PA1"')}catch(e){return false}});
 if(!(st.includes('PB1')&&st.includes('PB2')))bad.push('staletab: the stored book lost tab B\'s rules: '+st.filter(x=>/^P/.test(x)).join(','));
 if(st.includes('PA1'))bad.push('staletab: the older tab wrote over the newer book');
 if(!said)bad.push('staletab: the older tab did not say it was out of date');
 await A.evaluate(()=>window.dispatchEvent(new Event('beforeunload')));await sleep(300);const auto2=await A.evaluate(()=>{try{return JSON.stringify(JSON.parse(localStorage.getItem('dash.autosave')||'{}')).includes('"PA1"')}catch(e){return false}});
 if(auto||auto2)bad.push('staletab: the older tab wrote its book into the autosave');
 await A.reload();await sleep(4500);const after=await cnt(A);if(after!==base+2)bad.push('staletab: after a reload tab A reads '+after+' rules, wanted '+(base+2));
 const single=await ctx.newPage();await single.goto(URL_+'#rulebook');await sleep(4000);await A.close();await B.close();await single.locator('main input[type=file]').first().setInputFiles(seed('c.json',['PC1']));await sleep(2500);await single.reload();await sleep(4000);if(!(await stored(single)).includes('PC1'))bad.push('staletab: a single tab no longer saves its own change');
 const C1=await ctx.newPage();await C1.goto(URL_+'#rulebook');await sleep(4000);const n0=(await stored(C1)).length;
 await C1.evaluate(()=>{const j=JSON.parse(localStorage.getItem('dashrite.book.v8'));j.savedAt=new Date(Date.now()+1000).toISOString();delete j.tab;const rb=j.data.connectors.x473.rulebook;rb.entries=[{id:'RULE-900',rid:'POLD',domain:'Plant',rule:'Plant rule from an older Dash',src:'plant'}].concat(rb.entries);localStorage.setItem('dashrite.book.v8',JSON.stringify(j));});
 await C1.locator('main input[type=file]').first().setInputFiles(seed('d.json',['PD1']));await sleep(3000);const z1=await stored(C1);
 if(!z1.includes('POLD')||z1.includes('PD1'))bad.push('staletab: an unstamped save from an older Dash was written over'+(z1.includes('PD1')?' (PD1 stored)':' (POLD lost)'));
 await single.close();await C1.close();const F=await ctx.newPage();await F.goto(URL_+'#rulebook');await settle(F);const G=await ctx.newPage();await G.goto(URL_+'#rulebook');await settle(G);await F.bringToFront();await F.locator('main input[type=file]').first().setInputFiles(seed('e.json',['PF1']));await sleep(2500);
 if(!(await stored(F)).includes('PF1')||await F.evaluate(()=>document.body.innerText.includes('saved from another Dash tab')))bad.push('staletab: opening a second tab stopped the first from saving');
 console.log(bad.length?bad.join('\n'):'');console.log('staletab: '+(bad.length?bad.length+' fault(s)':'an older tab refuses to write over a newer book, says so, writes no autosave; a reload reads '+after+' rules; a single tab still saves; opening a second tab leaves the first able to save'));}catch(e){bad.push('staletab: run failed '+String(e.message).slice(0,160));console.log(bad.join('\n'));}try{await b.close()}catch(e){}process.exit(bad.length?1:0)})();
