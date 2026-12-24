// Item 652 · node sweep/i652.js <base-url> <out.json>
// Dash Fractionals pay rule, the Chair, 23 and 24 Dec 2026: approved overflow is paid with the month's days, the statement closes by the 3rd, expenses and late overflow on the 25th.
//  · a new firm book opens on the rule; · a book saved on the older rule follows once at its next open, keeps every other policy line and records the change once;
//  · a line the owner has rewritten is left alone; · a customer book is never touched; · no copy of the older rule is left as the live policy.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const BASE=process.argv[2].replace(/\/+$/,'').replace(/\/index\.html$/,'');const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PLANT=process.env.PLANT==='1';
const OLD='Fixed dates (Founders 72, 10 Dec 2026): SOW days and Continuity on the last business day of the service month; overflow and expenses on the 25th of the following month; every payment within 30 days of the work, whether or not the client has paid';
const OLDA='Eight DashRite standard forms: seven approved by the Founders 72 on 9 Dec 2026 and revised on 10 Dec 2026, and the Chief of Staff agreement of 23 Dec 2026, each signed with the State Addendum';
const WANT=['SOW days, Continuity and that month\u2019s approved overflow together on the last business day of the service month',PLANT?'closes by the 4th':'statement closes by the 3rd of the following month','approved expenses, and any overflow still unpaid when the statement closes, on the 25th of the following month','whether or not the client has paid'];
(async()=>{const bad=[],R={};let b;const dir=path.dirname(path.resolve(OUT));try{
 const html=await (await fetch(BASE+'/index.html')).text();const o='<script type="__bundler/template">';const i=html.indexOf(o)+o.length;const src=JSON.parse(html.slice(i,html.indexOf('</script>',i)).trim());
 if(src.indexOf(OLD)!==-1)bad.push('i652: the older pay rule is still in the app');
 const a=src.indexOf('  _ruling1224p(st) {'),z=src.indexOf('\n  }\n',a);const f=new Function('Component','return {stamp(){return "t";},'+src.slice(a,z+4).trim()+'};');const FP={schedule:'NEW',agreements:'NEWA'};
 const st={connectors:{},payroll:{ein:'x',fractional:{schedule:OLD,agreements:OLDA,split:0.8}},audit:[{what:'kept'}]};const r=f({BOOKMODE:'firm',FRAC_PAY:FP})._ruling1224p(st);
 if(!r||r.payroll.fractional.schedule!=='NEW'||r.payroll.fractional.agreements!=='NEWA'||r.payroll.fractional.split!==0.8||r.payroll.ein!=='x'||r.audit.length!==2)bad.push('i652: a saved book does not follow the rule');
 if(r&&f({BOOKMODE:'firm',FRAC_PAY:FP})._ruling1224p({connectors:r.connectors,payroll:st.payroll})!==null)bad.push('i652: the saved-book change runs twice');
 if(f({BOOKMODE:'customer',FRAC_PAY:FP})._ruling1224p(st)!==null)bad.push('i652: a customer book is touched');
 if(st.payroll.fractional.schedule!==OLD)bad.push('i652: the saved state is changed in place');
 {const m=f({BOOKMODE:'firm',FRAC_PAY:FP})._ruling1224p({payroll:{fractional:{schedule:'my own dates'}}});if(m&&(m.payroll||m.audit))bad.push('i652: a line the owner rewrote is replaced');}
 b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:950},acceptDownloads:true});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));p.on('dialog',d=>d.accept().catch(()=>{}));
 const open=async()=>{await p.goto('about:blank');await p.goto(BASE+'/index.html#enterprise',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);await p.evaluate(()=>{location.hash='enterprise'});await sleep(1500);};
 const backup=async n=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('main button',{hasText:/back ?up/i}).first().click()]);const g=path.join(dir,n);await d.saveAs(g);const j=JSON.parse(fs.readFileSync(g,'utf8'));return j;};
 const pol=j=>((j.state||j).payroll||{}).fractional||{};const notes=j=>((j.state||j).audit||[]).filter(x=>/approved overflow is paid with the month/.test(String(x.what||''))).length;
 const holds=(j,w)=>{const s=String(pol(j).schedule||'');WANT.forEach(x=>{if(s.indexOf(x)===-1)bad.push('i652: '+w+' does not carry "'+x+'"');});};
 await open();const j0=await backup('i652-new.json');holds(j0,'a new firm book');R.fresh=pol(j0).schedule;if(notes(j0))bad.push('i652: a new book records a change it never needed');
 const s=j0.state||j0;s.payroll.fractional=Object.assign({},s.payroll.fractional,{schedule:OLD,agreements:OLDA});if(s.connectors)delete s.connectors.r1224p;const g=path.join(dir,'i652-old.json');fs.writeFileSync(g,JSON.stringify(j0));
 await p.locator('main input[type=file][accept=".json,application/json"]').first().setInputFiles(g);await sleep(3000);
 await open();const j1=await backup('i652-1.json');holds(j1,'a book saved on the older rule');R.notes=notes(j1);if(R.notes!==1)bad.push('i652: the change is recorded '+R.notes+' times, wanted once');
 if(JSON.stringify(Object.assign({},pol(j1),{schedule:0,agreements:0}))!==JSON.stringify(Object.assign({},pol(j0),{schedule:0,agreements:0})))bad.push('i652: another policy line moved');
 await open();const j2=await backup('i652-2.json');if(notes(j2)!==1||pol(j2).schedule!==pol(j1).schedule)bad.push('i652: a second open changes the policy again');
 if(errs.length)bad.push('i652: page errors '+errs.slice(0,3).join(' | '));
}catch(e){bad.push('i652: run failed '+String(e.message||e).slice(0,300));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));console.log('i652: '+(bad.length?bad.length+' fault(s)':'the pay rule holds in a new book and a saved book'));process.exit(bad.length?1:0);})();
