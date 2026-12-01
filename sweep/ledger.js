// Item 527 Batch 3 · Pass 7 known answers: node ledger.js <index-url> <out.json>
// 1 the firm book's revenue recognition reads from the book and ties to the ledger's income accounts ·
// 3 a customer book, and its downloaded file, carry none of DashRite's records; it carries no DashRite identity and no internal Dash feature (Brain, Second Seat, RITE Edition, audit panels), sets up under its own name, and its book file downloads and reopens ·
// 4 the Books homes (Banking & reconciliation, Ledger & close, Reports & analysis, Tax; Money in, Money out) read the same in both books ·
// 5 the account drop-downs hold the whole chart in the browser running the sweep (Item 531) ·
// 7 a fresh customer book reads none of the firm's finance plan, offers no firm header tool, and shows no firm wording on any Books screen (Item 531 Pass 3) ·
// 8 an entry saved in the firm book is shown again when the book is reopened, and no load step throws (Item 527 repair) ·
// 2 on a fresh customer company: an asset of $6,000 over 5 years, in service twelve months, gives a $1,200.00 schedule against $0.00 in 1590;
//   one press posts it, and the reading then ties; the trial balance still balances.
const {chromium}=require('playwright');const fs=require('fs');const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));const base=URL_.replace(/#.*$/,'');
(async()=>{const bad=[];const R={};const errs=[];let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const loadErrs=[];const open=async(q,h)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,120)));p.on('console',m=>{if(m.type()==='error'&&/ReferenceError|TypeError|SyntaxError|RangeError/.test(m.text()))loadErrs.push(m.text().replace(/\s+/g,' ').slice(0,110))});await p.goto(base+q+'#'+h,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await p.evaluate(h=>{location.hash=h},h);await sleep(2000);return p;};
// 1 firm book: revenue recognition ties to the ledger
{const p=await open('','revrec');const r=await p.evaluate(()=>{const c=document.querySelector('main .revrec-tie');let led=null;try{const j=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');if(j&&j.data)led=-(j.data.coa||[]).filter(a=>a&&a.type==='Income').reduce((x,a)=>x+(Number(a.balance)||0),0);}catch(e){}return c?{s:c.dataset.state,t:c.querySelector('.revrec-tie-line').textContent,led}:{led}});R.revrec=r;
 if(!r.s)bad.push('ledger: revenue recognition shows no ledger tie');else{const want='$'+Number(r.led||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});if(r.s!=='tied')bad.push('ledger: revenue recognition reads "'+r.t+'", wanted a tie at the ledger revenue '+want);else if(r.t.indexOf(want)<0)bad.push('ledger: the revenue tie reads "'+r.t+'" without the ledger revenue '+want);}
 await p.close();}
// 2 customer company 7: add an asset, read the gap, post it, read the tie
{const p=await open('?book=customer&co=7','assetreg');const d=new Date();d.setMonth(d.getMonth()-12);d.setDate(15);const iso=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-15';
 const line=()=>p.evaluate(()=>{const c=document.querySelector('main .dep-ledger');return c?{s:c.dataset.state,t:c.querySelector('.dep-line').textContent}:null});
 const l0=await line();R.dep0=l0;if(!l0)bad.push('ledger: the customer asset register has no depreciation reading');else{
  await p.locator('main details.dep-add summary').click();await sleep(300);
  const f=async(sel,v)=>{const x=p.locator('main '+sel).first();await x.fill(v);await x.dispatchEvent('change');await sleep(200);};
  await f('.asset-item','Plant press');await f('.asset-cost','6000');await f('.asset-life','5');await f('.asset-acq',iso);await p.locator('main .asset-add').click();await sleep(800);
  const l1=await line();R.dep1=l1;if(!l1||l1.s!=='differs'||l1.t.indexOf('$1,200.00')<0)bad.push('ledger: after adding a $6,000 five-year asset in service twelve months, depreciation reads "'+(l1&&l1.t)+'", wanted a $1,200.00 difference');
  const pb=p.locator('main .dep-post');if(await pb.count()!==1)bad.push('ledger: no post button for the depreciation difference');else{await pb.click();await sleep(800);
   const l2=await line();R.dep2=l2;if(!l2||l2.s!=='tied')bad.push('ledger: after posting, depreciation reads "'+(l2&&l2.t)+'", wanted a tie');
   const tb=await p.evaluate(()=>{try{const j=JSON.parse(localStorage.getItem('dashbooks.customer.co7.v1')||'null');const c=(j&&j.data&&j.data.coa)||[];const g=k=>(c.find(a=>a.code===k)||{}).balance;return {a1590:g('1590'),a6400:g('6400'),fp:(j.data.bkkp&&j.data.bkkp.journal||[]).some(x=>/Depreciation to/.test(x.memo||''))}}catch(e){return null}});R.tb=tb;
   if(!tb||Math.abs((tb.a6400||0)-1200)>0.005||Math.abs((tb.a1590||0)+1200)>0.005||!tb.fp)bad.push('ledger: the posted entry reads 6400 '+(tb&&tb.a6400)+' and 1590 '+(tb&&tb.a1590)+', wanted 1200 and -1200 with a journal line');
   const fb=await p.evaluate(()=>{try{const j=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');return !!(j&&j.data&&(j.data.assets||[]).some(a=>a.item==='Plant press'))}catch(e){return false}});if(fb)bad.push('ledger: the customer asset reached the firm book');}}
 await p.close();}
// 3 Pass 8: a customer book shows no DashRite identity; it sets up under its own name; its book file downloads and reopens in a fresh company
{const p=await open('?book=customer&co=8','qbxhome');
 const idn=await p.evaluate(()=>{const t=document.body.innerText;const m=t.match(/DashRite|Dash Rite|Edick|Fort Lauderdale/);return {hit:m?m[0]:'',img:[...document.querySelectorAll('img')].some(i=>i.offsetParent&&/DashRite/.test(i.alt||'')),ql:!!document.querySelector('.dr-ql')}});R.identity=idn;
 if(idn.hit||idn.img||idn.ql)bad.push('ledger: the customer book shows DashRite identity ('+(idn.hit||(idn.img?'DashRite logo':'Quick Links'))+')');
 const inner=await p.evaluate(()=>{const m=document.body.innerText.match(/Dash Brain|Second Seat|RITE Edition|Declared reads|Drill-through|Ask Brain/);return m?m[0]:''});R.internal=inner;if(inner)bad.push('ledger: the customer book shows an internal Dash feature ('+inner+')');
 const f=async(sel,v)=>{const x=p.locator('main '+sel).first();await x.fill(v);await x.dispatchEvent('change');await sleep(200);};
 if(await p.locator('main .cust-name').count()!==1)bad.push('ledger: a fresh customer book offers no set-up');else{await f('.cust-name','Harbor Tile Co');await f('.cust-start','2026-12-01');await p.locator('main .cust-go').click();await sleep(800);
  const co=await p.evaluate(()=>(document.querySelector('main .cust-company')||{}).textContent||'');R.setup=co;if(!/Harbor Tile Co · from 2026-12-01/.test(co))bad.push('ledger: after set-up the book reads "'+co+'"');
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.locator('main .cust-dl').click()]);const fp=await dl.path();let J=null;try{J=JSON.parse(fs.readFileSync(fp,'utf8'));}catch(e){}
  {const fm=J?JSON.stringify(J.data).match(/Everlast|DashRite|Dash Rite|Edick|Timothy|Oleg|Gladshteyn|Fort Lauderdale|Broward|Florida/):null;R.fileFirm=fm?fm[0]:'';if(fm)bad.push('ledger: the customer book file carries firm records ('+fm[0]+')');}
  if(!J||J.kind!=='dash-books-file'||!J.data||J.data.bookCompany!=='Harbor Tile Co')bad.push('ledger: the book file does not carry the book');else{
   const q=await open('?book=customer&co=10','qbxhome');await q.locator('main .cust-file').setInputFiles(fp);await sleep(1200);const nt=await q.evaluate(()=>(document.querySelector('main .cust-note')||{}).textContent||'');
   if(!/^Ready/.test(nt))bad.push('ledger: the book file did not reopen ('+nt.slice(0,80)+')');else{await q.locator('main .cust-replace').click();await sleep(1000);const c2=await q.evaluate(()=>(document.querySelector('main .cust-company')||{}).textContent||'');R.reopen=c2;if(!/Harbor Tile Co/.test(c2))bad.push('ledger: the book file did not reopen ('+c2+')');}
   await q.close();}}
 const fb=await p.evaluate(()=>{try{const j=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');return !!(j&&j.data&&j.data.bookCompany)}catch(e){return false}});if(fb)bad.push('ledger: the customer set-up reached the firm book');
 await p.close();
 const g=await open('','qbxhome');const fi=await g.evaluate(()=>({ql:!!document.querySelector('.dr-ql'),logo:!!document.querySelector('img[alt="DashRite Advisory LLC"]')}));if(!fi.ql||!fi.logo)bad.push('ledger: the firm book lost its own Quick Links or logo');await g.close();}
// 4 Pass 9: the Books homes, the same in both books
{const WANT={revrec:['Banking & reconciliation','Ledger & close','Reports & analysis','Tax'],invoices:['Money in','Money out']};const got={};
 for(const [q,tag] of [['','firm'],['?book=customer&co=11','customer']]){for(const h of ['revrec','invoices']){const p=await open(q,h);const rd=()=>p.evaluate(()=>[...document.querySelectorAll('aside button.nav-dd[data-dd]')].map(b=>b.getAttribute('data-dd')));let L=await rd();if(L.indexOf(WANT[h][0])<0){const hd=h==='revrec'?'Books':'Money in & out';await p.evaluate(hd=>{const x=[...document.querySelectorAll('aside button.nav-dd:not([data-dd])')].find(b=>b.textContent.trim().indexOf(hd)===0&&b.getAttribute('aria-expanded')!=='true');if(x)x.click();},hd);await sleep(1200);L=await rd();}await p.close();
  const w=WANT[h];const i=L.indexOf(w[0]);const seq=i<0?[]:L.slice(i,i+w.length);got[tag+' '+h]=seq.join(' | ');if(seq.join('|')!==w.join('|'))bad.push('ledger: the '+tag+' book shows the '+(h==='revrec'?'Books':'Money in & out')+' homes as "'+seq.join(', ')+'", wanted '+w.join(', '));}}
 R.homes=got;}
// 5 Item 531: the account drop-downs hold the whole chart, in whichever browser runs the sweep
{const p=await open('','bkkpje');const r=await p.evaluate(()=>{let coa=0;try{const j=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');coa=((j&&j.data&&j.data.coa)||[]).length;}catch(e){}const s=[...document.querySelectorAll('main select')].find(x=>x.getAttribute('aria-label')==='Debit account');return {coa,opts:s?s.options.length:-1}});R.selects=r;await p.close();
 if(r.opts<r.coa||!r.coa)bad.push('ledger: the Debit account drop-down holds '+r.opts+' options for a chart of '+r.coa+' accounts');}
// 6 Item 531 Pass 2: report names a customer reads; the firm keeps its own
{for(const [q,tag] of [['?book=customer&co=12','customer'],['','firm']]){const p=await open(q,'reports');const t=await p.evaluate(()=>document.querySelector('main').innerText);await p.close();
 const m=t.match(/CEO \d+ ·|\bBD\b|Founder (pay|scorecard|time)/);if(tag==='customer'&&m)bad.push('ledger: the customer report library still reads "'+m[0]+'"');if(tag==='firm'&&!/CEO 4 · Pipeline & BD|Pipeline & BD/.test(t))bad.push('ledger: the firm report library lost its own names');}}
// 7 Item 531 Pass 3: a fresh customer book shows none of the firm's wording, plan or personal examples on any Books screen
{const p=await open('?book=customer&co=13','qbxhome');
 const fin=await p.evaluate(()=>{const f=window.DashFin.read();return {q:f.q,costs:f.costs.length,rate:f.rate}});R.custFin=fin;
 if(fin.q.some(x=>x)||fin.costs||fin.rate)bad.push('ledger: the customer book reads the firm finance plan (quarters '+fin.q.join('/')+', '+fin.costs+' cost lines, rate '+fin.rate+')');
 const hdr=await p.evaluate(()=>[...document.querySelectorAll('main header button')].map(b=>b.textContent.trim()).filter(t=>/Talk to Dash|Dash Refresh|Present|New email|CEO pack/.test(t)));if(hdr.length)bad.push('ledger: the customer header offers a firm tool ('+hdr.join(', ')+')');
 const ids=await p.evaluate(()=>window.DashBooks.nav().map(x=>Array.isArray(x)?x[0]:(x.id||x)));const re=/Everlast|DashRite|dashrite|Dash Rite|Edick|Timothy|Oleg|Gladshteyn|Fort Lauderdale|Broward|Florida|\bFL\b|Clearwater|Built RITE|Chair\b|Founder|Highlander/;const hits=[];
 for(const id of ids){await p.evaluate(id=>{location.hash=id},id);await sleep(900);const m=await p.evaluate(src=>{const t=document.querySelector('main .m-scroll').innerText;const x=t.match(new RegExp(src));return x?x[0]:''},re.source);if(m)hits.push(id+' ('+m+')');}
 R.custTerms=ids.length+' screens, '+hits.length+' with firm wording';if(hits.length)bad.push('ledger: customer screens carry firm wording: '+hits.slice(0,5).join(', '));if(ids.length<30)bad.push('ledger: the customer book lists only '+ids.length+' Books screens');
 await p.close();}
// 8 Item 527 repair: an entry saved in the firm book is shown again when the book is reopened, and no load step throws on any page of this run
{const p=await open('','decisions');const set=async(sel,v)=>{const l=p.locator('main '+sel).first();await l.fill(v);await l.dispatchEvent('change');await sleep(150);};
 await set('input[aria-label="One sentence"]','Reload probe decision');await set('input[aria-label="The reasoning you want to be held to"]','Probe');await set('input.dec-first','Probe action');await set('input.dec-first-date','2026-12-02');await p.locator('main button',{hasText:'Record it'}).first().click();await sleep(4000);
 const st=await p.evaluate(()=>{try{const j=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');return !!(j&&j.data&&(j.data.decisions||[]).some(d=>/Reload probe decision/.test(d.what||'')))}catch(e){return false}});await p.close();
 const q=await open('','decisions');await sleep(1500);const shown=await q.evaluate(()=>/Reload probe decision/.test(document.querySelector('main').innerText));await q.close();R.reload={saved:st,shown};
 if(!st)bad.push('ledger: the firm book did not save a new entry');else if(!shown)bad.push('ledger: a saved firm entry is not shown after a reload');
 if(loadErrs.length)bad.push('ledger: a load step threw ('+loadErrs[0]+')');}
}catch(e){bad.push('ledger run failed: '+String(e.message||e).replace(/\s+/g,' ').replace(/"/g,"'").slice(0,200));}finally{if(b)await b.close();}
if(errs.length)bad.push('ledger: page error '+errs[0]);R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('ledger: '+(bad.length?'faults '+bad.join('; '):'revenue recognition ties to the ledger ('+(R.revrec&&R.revrec.t)+'); a $6,000 five-year asset reads a $1,200.00 difference, posts in one press and then ties; the firm book is untouched; a customer book shows no DashRite identity, sets up as '+(R.setup||'')+' and its book file reopens in a fresh company; the Books homes read the same in both books; the account drop-down holds '+(R.selects?R.selects.opts:'?')+' options for '+(R.selects?R.selects.coa:'?')+' accounts'));process.exit(bad.length?1:0);})();
