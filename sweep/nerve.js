// Item 499 · node sweep/nerve.js <index-url> <out.json>. Known answers for the nervous system and the book bridge, through Dash's own controls.
//  1 Q1 tile: a planted book with one real receipt of $1,500 dated 15 January 2027, one example receipt of $9,000 in the quarter and one real
//    receipt of $700 in December 2026, against a declared $12,000, must read "$1,500 collected of $12,000 · 13%".
//  2 Follow-ups: the same book with a lead last contacted 20 days ago and no next step must show it on Today as "No next step".
//  3 Book bridge: after Dash saves, Dash Books shows Cash marked "from your Dash book", and the Practice dashboard shows its live panel.
//  4 Client reply: "Record the reply" stores the score typed (6), never a ready-made one.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const URL_=process.argv[2];const OUT=process.argv[3]||'nerve.json';const base=URL_.replace(/index\.html.*$/,'');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[];const R={};let b;try{b=await chromium.launch();const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1400,height:900}});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
const open=async h=>{await p.goto(base+'index.html#'+(h||'dash'),{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(4500);};
await open('enterprise');const [d]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('main button',{hasText:/back ?up/i}).first().click()]);const f0=path.join(path.dirname(path.resolve(OUT)),'nerve-base.json');await d.saveAs(f0);
const B=JSON.parse(fs.readFileSync(f0,'utf8'));const st=B.state||B;const T=(st.invoices||[])[0]||{type:'Project',terms:'Net-10',due:'1 Jan',days:0};const mk=o=>Object.assign({},T,{memo:'plant',ref:''},o);
st.connectors=Object.assign({},st.connectors,{quarterTarget:12000});st.invoices=(st.invoices||[]).filter(i=>i&&!/^Q/.test(String(i.id))).concat([mk({id:'Q1P',customer:'PlantQ',amount:1500,status:'Paid',paidLong:'15 January 2027'}),mk({id:'Q1X',customer:'PlantEx',amount:9000,status:'Paid',paidLong:'20 January 2027',example:true}),mk({id:'Q4P',customer:'PlantOld',amount:700,status:'Paid',paidLong:'20 December 2026'})]);
const dd=new Date();dd.setDate(dd.getDate()-20);const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
st.bdPipeline=[{id:93,company:'PlantNerve',market:'Florida',tier:'A',dm:'',contacted:dd.getDate()+' '+M[dd.getMonth()]+' '+dd.getFullYear(),outcome:'Contacted',next:''}];
st.feedback=[{id:77,client:'PlantFeedback',project:'Plant',asked:'1 Nov',score:null,quote:'',permission:false}];
const f1=path.join(path.dirname(path.resolve(OUT)),'nerve-plant.json');fs.writeFileSync(f1,JSON.stringify({savedAt:new Date().toISOString(),state:st}));
await p.locator('main input[type=file][accept=".json,application/json"]').first().setInputFiles(f1);await sleep(3000);
await open('dash');const q=p.locator('main [aria-label="Q1 2027 revenue"]');R.q1=(await q.count())?(await q.innerText()).replace(/\n/g,' | '):'NO CARD';
if(!/\$1,500 collected of \$12,000 · 13%/.test(R.q1))bad.push('Q1 tile reads "'+R.q1.slice(0,120)+'", wanted "$1,500 collected of $12,000 · 13%"');
await open('brnsense');const fu=p.locator('main [aria-label="Follow-ups"]');R.follow=(await fu.count())?(await fu.innerText()).replace(/\n/g,' | '):'NO CARD';
if(!/PlantNerve · No next step/.test(R.follow))bad.push('Follow-ups does not show PlantNerve as No next step');
await p.goto(base+'app-books.html');await sleep(1500);R.books=await p.evaluate(()=>{const l=[...document.querySelectorAll('#in label')].find(x=>/^Cash/.test(x.firstChild.textContent));return l?l.firstChild.textContent+'|'+l.querySelector('input').readOnly:'none'});
if(!/from your Dash book\|true/.test(R.books))bad.push('Dash Books Cash is not read from the book ('+R.books+')');
await p.goto(base+'db-practice.html');await sleep(1000);R.db=await p.evaluate(()=>{const x=document.getElementById('dbLive');return x?x.innerText.replace(/\n/g,' | ').slice(0,200):'none'});
if(!/Revenue to date/.test(R.db))bad.push('Practice dashboard live panel missing ('+R.db.slice(0,80)+')');
await open('feedback');await p.evaluate(()=>{location.hash='dash'});await sleep(600);await p.evaluate(()=>{location.hash='feedback'});await sleep(2000);await p.locator('main button',{hasText:'Record the reply'}).first().click();await sleep(800);const ins=p.locator('input:visible');const n=await ins.count();
if(n>=5){await ins.nth(n-5).fill('6');await p.locator('button:visible',{hasText:/^(Save|OK|Done|Confirm)/}).last().click();await sleep(1000);}
R.reply=(await p.locator('main').innerText()).split('\n').filter(x=>/\/ 10/.test(x)).slice(0,2).join(' / ');if(!/6 \/ 10/.test(R.reply)||/10 \/ 10/.test(R.reply))bad.push('Client reply stored "'+R.reply+'", wanted 6 / 10');
R.errors=errs.slice(0,3);if(errs.length)bad.push('page error '+errs[0].slice(0,80));}catch(e){bad.push('nerve run failed: '+String(e.message).slice(0,160))}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log('nerve: '+(bad.length?'faults '+bad.join('; '):'Q1 tile, follow-ups, book bridge and client reply meet their known answers'));try{await b.close()}catch(e){}process.exit(bad.length?1:0)})();
