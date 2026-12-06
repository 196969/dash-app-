// Item 553 Pass 9 · node sweep/roundtrip.js <index-url> <out-dir>
// The firm book leaves and comes back whole, by known answer. Through Dash's own controls only (Back up now, Restore from file):
//  1. back up a fresh book, restore that file, reload and back up again (N): loading settles a book once (seed merges, audit seats), so N is the settled book;
//  2. restore a planted book P (N plus a marker key date, a marker post and a marker key), reload, back up again: the file equals P;
//  3. restore N, reload, back up again: the file equals N, so nothing of P lingers (a restore replaces the book, it does not merge into it);
//  4. offer a file that is not a Dash backup: the book is unchanged.
// Equal means every stored key and value is the same, except the keys named in VOLATILE, which the app rewrites on every load.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const URL_=process.argv[2];const OUT=process.argv[3]||'.';fs.mkdirSync(OUT,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const VOLATILE=new Set(['view','modal','flash','toast','askOpen','askCaption','askSpeaking','askViseme','askListening','palette','paletteOpen','navOpen','openGroups','lastSeen','sessionStart','bootAt']);
const canon=v=>{if(Array.isArray(v))return v.map(canon);if(v&&typeof v==='object'){const o={};Object.keys(v).sort().forEach(k=>{o[k]=canon(v[k])});return o;}return v;};
function diff(a,b){const keys=new Set([...Object.keys(a),...Object.keys(b)]);const d=[];for(const k of keys){if(VOLATILE.has(k))continue;if(JSON.stringify(canon(a[k]))!==JSON.stringify(canon(b[k])))d.push(k+(k in a?'':' (only in the file read back)')+(k in b?'':' (missing from the file read back)'));}return d;}
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900},acceptDownloads:true});
 await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 const ready=async()=>{await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);};
 await p.goto(URL_,{timeout:120000});await ready();
 const backup=async name=>{await p.evaluate(()=>{location.hash='enterprise'});await sleep(1400);const [d]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('main button',{hasText:/back ?up/i}).first().click()]);const f=path.join(OUT,name);await d.saveAs(f);const j=JSON.parse(fs.readFileSync(f,'utf8'));return j.state||j;};
 const restore=async file=>{await p.evaluate(()=>{location.hash='enterprise'});await sleep(1400);await p.locator('main input[type=file][accept=".json,application/json"]').first().setInputFiles(file);await sleep(1800);await p.reload();await ready();};
 const base0=await backup('rt-base0.json');const f0=path.join(OUT,'rt-base0-in.json');fs.writeFileSync(f0,JSON.stringify({savedAt:new Date().toISOString(),state:base0}));await restore(f0);const base=await backup('rt-base.json');R.baseKeys=Object.keys(base).length;
 const f1=path.join(OUT,'rt-base1-in.json');fs.writeFileSync(f1,JSON.stringify({savedAt:new Date().toISOString(),state:base}));await restore(f1);R.settled=diff(base,await backup('rt-base2.json'));if(R.settled.length)bad.push('roundtrip: a settled book changes again on restore and reload in '+R.settled.slice(0,6).join(', '));
 const P=JSON.parse(JSON.stringify(base));P.keyDates=(P.keyDates||[]).concat([['2027-03-03','Round-trip marker','Timothy A. Edick','']]);P.posts=(P.posts||[]).concat([{id:5530,day:'1 Dec 2026',pillar:'Round trip',hook:'Marker post',status:'Posted',reach:0,convos:0}]);P.rtMarker={item:553,pass:9};
 const fP=path.join(OUT,'rt-planted.json');fs.writeFileSync(fP,JSON.stringify({savedAt:new Date().toISOString(),state:P}));
 await restore(fP);const back=await backup('rt-back.json');R.plantedDiff=diff(P,back);if(R.plantedDiff.length)bad.push('roundtrip: the planted book read back differs in '+R.plantedDiff.slice(0,6).join(', '));
 if(!back.rtMarker||back.rtMarker.item!==553)bad.push('roundtrip: the marker key did not survive restore and reload');
 const fB=path.join(OUT,'rt-base-in.json');fs.writeFileSync(fB,JSON.stringify({savedAt:new Date().toISOString(),state:base}));
 await restore(fB);const again=await backup('rt-again.json');R.baseDiff=diff(base,again);if(R.baseDiff.length)bad.push('roundtrip: restoring the first backup leaves '+R.baseDiff.slice(0,6).join(', '));
 if('rtMarker' in again)bad.push('roundtrip: the planted marker lingers after the first backup is restored');
 const garbage=path.join(OUT,'rt-garbage.json');fs.writeFileSync(garbage,'{"not a dash book"');await p.evaluate(()=>{location.hash='enterprise'});await sleep(1200);await p.locator('main input[type=file][accept=".json,application/json"]').first().setInputFiles(garbage);await sleep(1200);
 const after=await backup('rt-after-garbage.json');R.garbageDiff=diff(base,after);if(R.garbageDiff.length)bad.push('roundtrip: a file that is not a Dash backup changed the book in '+R.garbageDiff.slice(0,4).join(', '));
 if(errs.length)bad.push('roundtrip: page errors '+JSON.stringify(errs.slice(0,2)));
}catch(e){bad.push('roundtrip: run failed '+String(e.message||e).split('\n')[0].slice(0,200));}finally{if(b)await b.close();}
fs.writeFileSync(path.join(OUT,'roundtrip.json'),JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));
console.log('roundtrip: '+(bad.length?bad.length+' fault(s)':'the firm book leaves and returns whole ('+R.baseKeys+' stored keys), a restore replaces rather than merges, and a bad file changes nothing'));process.exit(bad.length?1:0);})();
