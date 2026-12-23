// Item 651 · node sweep/i651.js <base-url> <out.json>
// Every 2027 Dash Mentorship gathering keeps its month, its date to be determined; Fort Lauderdale is virtual in January; a saved book's nexus notes follow once, 23 Dec 2026.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const BASE=process.argv[2].replace(/\/+$/,'').replace(/\/index\.html$/,'');const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PLANT=process.env.PLANT==='1';const TBD=', date to be determined';
const WANT=[['Virtual Kickoff Summit','January 2027'],['Fort Lauderdale',PLANT?'February 2027':'January 2027'],['Atlanta','April 2027'],['Dallas','June 2027'],['Chicago','August 2027'],['New York','September 2027'],['Las Vegas','October 2027'],['Miami','December 2027']];
(async()=>{const bad=[],R={};let b;try{
 const html=await (await fetch(BASE+'/index.html')).text();const o='<script type="__bundler/template">';const i=html.indexOf(o)+o.length;const src=JSON.parse(html.slice(i,html.indexOf('</script>',i)).trim());
 const a=src.indexOf('  _ruling1223g(st) {'),z=src.indexOf('\n  }\n',a);const f=new Function('Component','return {stamp(){return "t";},'+src.slice(a,z+4).trim()+'};');
 const old='Dash Mentorship gathering state: Atlanta 2027-04-15 to 2027-04-16 at Georgia Tech Hotel and Conference Center. CPA to rule',mine='Atlanta: my own note';
 const st={connectors:{r1212g:{at:'x'},x473:{nexus:{entries:[{id:'NEX-001',note:old},{id:'NEX-002',note:mine}]}}},audit:[{what:'kept'}]};
 const r=f({BOOKMODE:'firm'})._ruling1223g(st),e=r&&r.connectors.x473.nexus.entries;R.saved=e;
 if(!e||e[0].note!=='Dash Mentorship gathering state: Atlanta, April 2027, date to be determined, at Georgia Tech Hotel and Conference Center. CPA to rule'||e[1].note!==mine||r.audit.length!==2)bad.push('i651: a saved book reads '+JSON.stringify(e));
 if(r&&f({BOOKMODE:'firm'})._ruling1223g({connectors:r.connectors})!==null)bad.push('i651: the saved-book change runs twice');
 if(f({BOOKMODE:'customer'})._ruling1223g(st)!==null)bad.push('i651: a customer book is touched');
 if(st.connectors.x473.nexus.entries[0].note!==old)bad.push('i651: the saved state is changed in place');
 for(const x of ['2027-02-11','Atlanta 2027-04-15 to 2027-04-16'])if(src.replace(src.slice(a,z),'').indexOf(x)!==-1)bad.push('i651: Dash Raptor still seeds '+x);
 b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1300,height:900}})).newPage();const errs=[];p.on('pageerror',x=>errs.push(x.message.slice(0,160)));
 await p.goto(BASE+'/app-mentorship.html?sample=1#today',{timeout:120000});await sleep(1800);const today=(await p.innerText('main')).replace(/\s+/g,' ');
 if(!/Virtual Kickoff Summit/i.test(today)||today.indexOf('January 2027'+TBD)===-1)bad.push('i651: Next gathering does not read the Kickoff in January, date to be determined');
 await p.goto(BASE+'/app-mentorship.html?sample=1#events',{timeout:120000});await sleep(1500);
 const rows=(await p.$$eval('main tr',t=>t.map(x=>x.innerText.replace(/\s+/g,' ')))).filter(x=>x.indexOf('2027')!==-1);R.rows=rows;
 if(rows.length!==8)bad.push('i651: '+rows.length+' gatherings listed, wanted 8');
 WANT.forEach((w,k)=>{const r=rows[k]||'';if(r.indexOf(w[0])===-1||r.indexOf(w[1]+TBD)===-1)bad.push('i651: gathering '+(k+1)+' reads "'+r+'", wanted '+w[0]+', '+w[1]+TBD);});
 if(rows.some(x=>/2027-\d\d-\d\d/.test(x)))bad.push('i651: a gathering still shows a set date');
 if((rows[1]||'').indexOf('Moved to virtual')===-1)bad.push('i651: Fort Lauderdale does not read Moved to virtual');
 await p.setViewportSize({width:390,height:800});await sleep(400);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)bad.push('i651: the gatherings run off the edge at 390px ('+w+')');
 if(process.env.SHOT){await p.setViewportSize({width:1300,height:900});await p.screenshot({path:process.env.SHOT});}
 if(errs.length)bad.push('i651: page errors '+errs.join(' | '));
}catch(e){bad.push('i651: run failed '+String(e.message||e).slice(0,300));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));console.log('i651: '+(bad.length?bad.length+' fault(s)':'the eight gatherings hold, each date to be determined'));process.exit(bad.length?1:0);})();
