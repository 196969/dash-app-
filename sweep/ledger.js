// Item 527 Batch 3 · Pass 7 known answers: node ledger.js <index-url> <out.json>
// 1 the firm book's revenue recognition reads Empty at zero and a stated difference after one invoice is sent and paid through the app's writers (Item 544) ·
// 3 a customer book, and its downloaded file, carry none of DashRite's records; it carries no DashRite identity and no internal Dash feature (Brain, Second Seat, RITE Edition, audit panels), sets up under its own name, and its book file downloads and reopens ·
// 4 the Books homes (Banking & reconciliation, Ledger & close, Reports & analysis, Tax; Money in, Money out) read the same in both books ·
// 5 the account drop-downs hold the whole chart in the browser running the sweep (Item 531) ·
// 7 a fresh customer book reads none of the firm's finance plan, offers no firm header tool, and shows no firm wording on any Books screen (Item 531 Pass 3) ·
// 8 an entry saved in the firm book is shown again when the book is reopened, and no load step throws (Item 527 repair) ·
// 9 a customer book has a Planning home of twelve screens, opens only its own screens, plans from its own Finance settings and writes its audit lines as the owner (Item 531 Pass 4) ·
// 2 on a fresh customer company: an asset of $6,000 over 5 years, in service twelve months, gives a $1,200.00 schedule against $0.00 in 1590;
//   one press posts it, and the reading then ties; the trial balance still balances.
const {chromium}=require('playwright');const fs=require('fs');const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));const base=URL_.replace(/#.*$/,'');
(async()=>{const bad=[];const R={};const errs=[];let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const FIRMRE=/Everlast|DashRite|dashrite|Dash Rite|Edick|Timothy|Oleg|Gladshteyn|Fort Lauderdale|Broward|Florida|\bFL\b|Clearwater|Built RITE|Chair\b|Founder|Highlander|AMEX|\u2022\u2022\s?\d{4}|\b[Rr]uling\b|#190|19 Aug|[Ll]aunch window|\bruled\b|predates the firm|single-member|QuickBooks|Hot List|Tune the Seat|partner track|Year One|[Hh]ot list|ROI model|\(Pass \d|[Ww]eighted pipeline|specialist bench|Declared reads|ABSENT|Refused \u2014|bkkp\.|connectors\.|\w\[\]|Second Seat|Dash Brain|\bBD\b/;   /* the words and field names a customer book must never show; Item 531 Passes 4 and 6 */
const loadErrs=[];const open=async(q,h)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,120)));p.on('console',m=>{if(m.type()==='error'&&/ReferenceError|TypeError|SyntaxError|RangeError/.test(m.text()))loadErrs.push(m.text().replace(/\s+/g,' ').slice(0,110))});await p.goto(base+q+'#'+h,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await p.evaluate(h=>{location.hash=h},h);await sleep(2000);return p;};
// 1 firm book: the book opens at zero on 1 Dec 2026 (Item 544), so revenue recognition reads Empty; one invoice written and paid through the app's own writers then moves it to a stated difference
{const p=await open('','revrec');const rd=()=>p.evaluate(()=>{const c=document.querySelector('main .revrec-tie');return c?{s:c.dataset.state,t:c.querySelector('.revrec-tie-line').textContent}:null});const r=await rd();R.revrec=r;
 if(!r)bad.push('ledger: revenue recognition shows no ledger tie');else if(r.s!=='empty'||r.t!=='Empty \u00b7 no invoice on the book and no revenue on the ledger')bad.push('ledger: the zero book reads revenue recognition "'+r.t+'", wanted Empty with no invoice and no ledger revenue');
 try{await require('./plantinv.js')(p,{client:'Planted Client',rate:1000});await p.evaluate(()=>{location.hash='revrec'});await sleep(1500);const r2=await rd();R.revrec2=r2;
  if(!r2||r2.s!=='differs'||r2.t.indexOf('revenue on the ledger $1,000.00')<0||r2.t.indexOf('by -$1,000.00')<0)bad.push('ledger: after one $1,000 invoice is sent and paid, revenue recognition reads "'+(r2&&r2.t)+'", wanted a -$1,000.00 difference against $1,000.00 on the ledger');}catch(e){bad.push('ledger: the invoice plant failed ('+String(e.message).slice(0,90)+')');}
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
 for(const [q,tag] of [['','firm'],['?book=customer&co=11','customer']]){for(const h of ['revrec','invoices']){const p=await open(q,h);const rd=()=>p.evaluate(()=>[...document.querySelectorAll('aside button.nav-dd[data-dd]')].map(b=>b.getAttribute('data-dd')));let L=await rd();if(L.indexOf(WANT[h][0])<0){const hd=h==='revrec'?'Books':'Books · Money in & out';await p.evaluate(hd=>{const x=[...document.querySelectorAll('aside button.nav-dd:not([data-dd])')].find(b=>b.textContent.trim().indexOf(hd)===0&&b.getAttribute('aria-expanded')!=='true');if(x)x.click();},hd);await sleep(1200);L=await rd();}await p.close();
  const w=WANT[h];const i=L.indexOf(w[0]);const seq=i<0?[]:L.slice(i,i+w.length);got[tag+' '+h]=seq.join(' | ');if(seq.join('|')!==w.join('|'))bad.push('ledger: the '+tag+' book shows the '+(h==='revrec'?'Books':'Books · Money in & out')+' homes as "'+seq.join(', ')+'", wanted '+w.join(', '));}}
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
 const ids=await p.evaluate(()=>window.DashBooks.nav().map(x=>Array.isArray(x)?x[0]:(x.id||x)));const re=FIRMRE;const hits=[];
 for(const id of ids){await p.evaluate(id=>{location.hash=id},id);await sleep(900);const m=await p.evaluate(src=>{const t=document.querySelector('main').innerText;const x=t.match(new RegExp(src));return x?x[0]:''},re.source);if(m)hits.push(id+' ('+m+')');}
 R.custTerms=ids.length+' screens, '+hits.length+' with firm wording';if(hits.length)bad.push('ledger: customer screens carry firm wording: '+hits.slice(0,5).join(', '));if(ids.length<45)bad.push('ledger: the customer book lists only '+ids.length+' screens');
 await p.close();}
// 8 Item 527 repair: an entry saved in the firm book is shown again when the book is reopened, and no load step throws on any page of this run
{const p=await open('','decisions');const set=async(sel,v)=>{const l=p.locator('main '+sel).first();await l.fill(v);await l.dispatchEvent('change');await sleep(150);};
 await set('input[aria-label="One sentence"]','Reload probe decision');await set('input[aria-label="The reasoning you want to be held to"]','Probe');await set('input.dec-first','Probe action');await set('input.dec-first-date','2026-12-02');await p.locator('main button',{hasText:'Record it'}).first().click();await sleep(4000);
 const st=await p.evaluate(()=>{try{const j=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');return !!(j&&j.data&&(j.data.decisions||[]).some(d=>/Reload probe decision/.test(d.what||'')))}catch(e){return false}});await p.close();
 const q=await open('','decisions');await sleep(1500);const shown=await q.evaluate(()=>/Reload probe decision/.test(document.querySelector('main').innerText));await q.close();R.reload={saved:st,shown};
 if(!st)bad.push('ledger: the firm book did not save a new entry');else if(!shown)bad.push('ledger: a saved firm entry is not shown after a reload');
 if(loadErrs.length)bad.push('ledger: a load step threw ('+loadErrs[0]+')');
 /* 8b Item 531 Pass 4 repair: a saved firm book opened at a screen's own address shows that screen, read with no second navigation */
 {const d=await ctx.newPage();d.on('pageerror',e=>errs.push(e.message.slice(0,120)));await d.goto(base+'#catalog',{timeout:120000});await d.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
  const at=await d.evaluate(()=>(window.DashFin&&window.DashFin.view)?window.DashFin.view():null);await d.close();R.address=at;
  if(!st)bad.push('ledger: the address check had no saved firm book to reopen');else if(at!=='catalog')bad.push('ledger: a saved firm book opened at the catalog address shows '+at+', not the catalog');}
 /* 8c Item 534: a brand-new book, with nothing saved, lists every catalog family at its first load */
 {const c2=await b.newContext({viewport:{width:1400,height:950}});await c2.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const d=await c2.newPage();d.on('pageerror',e=>errs.push(e.message.slice(0,120)));await d.goto(base+'#catalog',{timeout:120000});await d.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
  const miss=await d.evaluate(()=>{const t=(document.querySelector('main')||document.body).innerText;return ['Dash Mentorship','Dash Software'].filter(x=>t.indexOf(x)<0)});await c2.close();R.firstCatalog=miss;
  if(miss.length)bad.push('ledger: a brand-new book opened at the catalog does not list '+miss.join(' or '));}}
// 8d Item 531 Pass 6: every report in a fresh customer book. A report written around the firm's own figures reads Not run, and no tab shows a firm name, a firm term or a dollar figure that is not a sourced reference amount
{const p=await open('?book=customer&co=15','reports');await sleep(700);
 const n=await p.evaluate(()=>{const pk=document.getElementById('pack');const row=pk&&pk.parentElement.previousElementSibling;return row?row.querySelectorAll('button').length:0});
 const REF=[2500,75,184500,5000,2000,16100,201750,340,25,1500,5,200,200000,50000,2560000,4090000,32000,24500,72000];const leaks=[];let heldSeen=0;   /* Item 548: the Startup & allowances limits are sourced reference amounts — §195 and §248 ($5,000 and $50,000, the Code), §179 ($2,560,000, $4,090,000, $32,000, Rev. Proc. 2025-32), 401(k) $24,500 and the $72,000 cap (IRS, 2026) */const firmLabs=[];const FIRMREP=/^(Key account plan|Proof bank|P&L monthly|Rate card|First-year plan|Sales objectives|Funnel targets|Startup cost tracker|Utilization by person|The regret test)/;   /* Item 531 Pass 9: the firm’s own reports a customer book does not list */
 for(let i=0;i<n;i++){const lab=await p.evaluate(i=>{const pk=document.getElementById('pack');const x=pk.parentElement.previousElementSibling.querySelectorAll('button')[i];x.click();return x.innerText.trim()},i);await sleep(260);
  const t=await p.evaluate(()=>document.getElementById('pack').parentElement.innerText);if(/Held until it reads your own book/.test(t))heldSeen++;if(FIRMREP.test(lab))firmLabs.push(lab);
  const w=t.match(new RegExp(FIRMRE.source));const figs=(t.match(/\$\s?[\d,]*[1-9][\d,]*(?:\.\d+)?/g)||[]).map(x=>Number(x.replace(/[$,]|\s/g,''))).filter(v=>REF.indexOf(v)<0);
  if(w||figs.length)leaks.push(lab+' ('+(w?w[0]:'$'+figs[0])+')');}
 R.custReports=n+' reports, '+heldSeen+' held, '+leaks.length+' leaking';
 if(n<100)bad.push('ledger: the customer report library lists '+n+' reports, wanted over 100');
 if(leaks.length)bad.push('ledger: a customer report shows what is not the customer book: '+leaks.slice(0,4).join(', '));
 if(heldSeen)bad.push('ledger: '+heldSeen+' report(s) still read as held in a customer book');   /* Item 548: Startup & allowances, the last held report, now reads the customer book */
 if(firmLabs.length)bad.push('ledger: the customer report library lists a firm report ('+firmLabs.slice(0,3).join(', ')+')');await p.close();}
// 8e Item 531 Pass 7: every screen a fresh customer book can open by address, not only those in its sidebar. Each one is opened and read, and a held screen must not open
{const c8=await b.newContext({viewport:{width:1400,height:950}});await c8.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");   /* its own browser context: a customer's other companies show in the consolidated report, and they are the customer's own figures */
 const p=await c8.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,120)));await p.goto(base+'?book=customer&co=16#qbxhome',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2600);
 const REF=[2500,75,184500,5000,2000,16100,201750,340,25,1500,5,200,200000,2.56,7000];   /* Item 548: $7,000 is the FUTA wage base (IRS Topic 759) on the payroll screens */const OKLINE=/QuickBooks Desktop IIF/;   /* 2.56 is the published section 179 limit in millions; the IIF line names a file format */
 const ids=await p.evaluate(()=>window.DashBooks.reach());const held=await p.evaluate(()=>window.DashBooks.held());const leaks=[];let opened=0;
 for(const id of ids){await p.evaluate(h=>{location.hash=h},id);await sleep(650);if(await p.evaluate(()=>window.DashBooks.view())!==id)continue;opened++;
  const t=(await p.evaluate(()=>document.querySelector('main').innerText)).split('\n').filter(l=>!OKLINE.test(l)).join('\n');
  const w=t.match(new RegExp(FIRMRE.source));const figs=(t.match(/\$\s?[\d,]*[1-9][\d,]*(?:\.\d+)?/g)||[]).map(x=>Number(x.replace(/[$,]|\s/g,''))).filter(v=>REF.indexOf(v)<0);
  if(w||figs.length)leaks.push(id+' ('+(w?w[0]:'$'+figs[0])+')');}
 const got=[];for(const id of held){await p.evaluate(h=>{window.DashBooks.go(h)},id);await sleep(450);if(await p.evaluate(()=>window.DashBooks.view())===id)got.push(id);}
 R.custReach=ids.length+' screens open by address, '+opened+' read, '+held.length+' held, '+leaks.length+' leaking';
 if(ids.length<120)bad.push('ledger: a customer book opens only '+ids.length+' screens by address, wanted over 120');
 if(leaks.length)bad.push('ledger: a screen a customer book can open shows what is not the customer book: '+leaks.slice(0,5).join(', '));
 /* Item 531 Pass 9: ten screens were released after reading clean, so the floor is the named set still uncertified, not a count */
 const MUSTHOLD=['bkshare','qbxpro','qbxwork','qbxenterprise','qbxtools'];   /* Item 548: the 1099 screen and the five payroll screens are released and read with every other screen; each reads its threshold and state rate from the customer's own Finance settings */   /* Item 546: taxxprov is released and read for firm wording with every other screen a customer book can open; Pass 2 holds bkkp1099 again, since its threshold writer sits on Tune the Seat */const unheld=MUSTHOLD.filter(x=>held.indexOf(x)<0);
 if(held.length<MUSTHOLD.length||unheld.length)bad.push('ledger: only '+held.length+' Books screens are held in a customer book, wanted every screen not yet certified'+(unheld.length?' (open: '+unheld.join(', ')+')':''));
 if(got.length)bad.push('ledger: a customer book opens a held screen: '+got.slice(0,5).join(', '));
 // 8f the Period reviews tabs and the closing-pack tabs, each one clicked and read
 const tabLeaks=[];let heldTabs=0;
 for(const scr of ['review','pack']){await p.evaluate(h=>{location.hash=h},scr);await sleep(1000);
  const want=scr==='review'?['Monthly','Quarterly','Annual','Week over week','Month over month','Month trend','Year over year','Year-end trend','Month-end assessment','Year-end assessment']:['Week-end','Month-end','Year-end'];
  for(const lab of want){const ok=await p.evaluate(l=>{const x=[...document.querySelectorAll('main .m-scroll button')].find(z=>z.innerText.trim()===l&&z.getBoundingClientRect().height>0);if(!x)return false;x.click();return true},lab);if(!ok){tabLeaks.push(scr+' has no '+lab+' tab');continue;}await sleep(420);
   const t=await p.evaluate(()=>document.querySelector('main').innerText);if(/Held until it reads your own book/.test(t))heldTabs++;
   const w=t.match(new RegExp(FIRMRE.source));const figs=(t.match(/\$\s?[\d,]*[1-9][\d,]*(?:\.\d+)?/g)||[]).map(x=>Number(x.replace(/[$,]|\s/g,''))).filter(v=>REF.indexOf(v)<0);if(w||figs.length)tabLeaks.push(scr+' / '+lab+' ('+(w?w[0]:'$'+figs[0])+')');}}
 R.custTabs=heldTabs+' review and pack tabs held, '+tabLeaks.length+' leaking';
 if(tabLeaks.length)bad.push('ledger: a customer Period review or closing pack shows what is not the customer book: '+tabLeaks.slice(0,4).join(', '));
 if(heldTabs)bad.push('ledger: '+heldTabs+' Period review or pack tab(s) still read as held in a customer book');   /* Item 531 Pass 9: each tab now reads the customer book */
 await c8.close();}
// 9 Item 531 Pass 4: the Planning home, the screen guard, the plan read from the customer's own Finance settings, and the owner's audit label
{const P12=['finset','finplan','rollfc','workcap','cmdxcash','cmdxcapital','cmdxguard','ceoalloc','coreport','revmix','ceoprice','founder'];
 const p=await open('?book=customer&co=14','qbxhome');const nav=await p.evaluate(()=>window.DashBooks.nav());const side=await p.evaluate(()=>document.querySelector('aside').innerText);
 const miss=P12.filter(x=>nav.indexOf(x)<0);R.planning={nav:nav.length,miss};if(miss.length||!/PLANNING/i.test(side))bad.push('ledger: the customer book lists no Planning home ('+(miss.length?'missing '+miss.join(', '):'no Planning heading in the sidebar')+')');
 for(const h of ['dash','hotlist','cmdxcommand']){await p.evaluate(h=>{location.hash=h},h);await sleep(1500);const v=await p.evaluate(()=>window.DashFin.view());if(v!=='qbxhome')bad.push('ledger: a customer book opens a firm screen ('+h+' gave '+v+')');}
 await p.evaluate(()=>{location.hash='bkkprec'});await sleep(1500);if(await p.evaluate(()=>window.DashFin.view())!=='bkkprec')bad.push('ledger: the customer book refuses one of its own screens (bkkprec)');
 for(const h of ['dash','hotlist','cmdxcommand','brnsense']){await p.evaluate(h=>{window.DashBooks.go(h)},h);await sleep(900);const r=await p.evaluate(()=>({v:window.DashFin.view(),t:/Welcome back/.test(document.querySelector('main').innerText)}));if(r.v===h||r.t)bad.push('ledger: a customer book opens a firm screen ('+h+' by its own button gave '+r.v+')');}
 await p.evaluate(()=>{window.DashBooks.go('finset')});await sleep(900);if(await p.evaluate(()=>window.DashFin.view())!=='finset')bad.push('ledger: the customer book refuses one of its own screens (finset)');
 const INT=/\bBrain\b|Second Seat|Super-intelligence|House Command|Mindset|[Hh]ot list|hot leads|ROI model|\bPass \d|\bItem \d|perturbation|seed book|\bRITE\b|Bella|client two|\bBD\b|Declared reads|computeTB|COO read/;const FIG=/\$\s?(?!0(?:\.0+)?(?![\d]|[,.]\d))\d[\d,]*(?:\.\d+)?/;const hits=[];
 for(const id of P12){await p.evaluate(id=>{location.hash=id},id);await sleep(1300);const r=await p.evaluate(([a,f])=>{const t=document.querySelector('main').innerText.replace(/The IRS threshold for payments made in \d{4} is \$[\d,]+ \(Form 1099-NEC instructions\)\./g,'');   /* Item 548: the published 1099-NEC threshold, shown beside the customer's own field, is a sourced reference and not a figure from any book */const x=t.match(new RegExp(a)),y=t.match(new RegExp(f));return {v:window.DashFin.view(),x:x?x[0]:'',y:y?y[0]:''}},[INT.source,FIG.source]);if(r.v!==id)hits.push(id+' (did not open)');else if(r.x)hits.push(id+' ('+r.x+')');else if(r.y)hits.push(id+' ('+r.y+')');}
 R.planClean=hits;if(hits.length)bad.push('ledger: a fresh customer Planning screen carries an internal feature or a figure: '+hits.slice(0,5).join(', '));
 const set=async(sel,v)=>{const l=p.locator('main '+sel).first();await l.fill(String(v));await l.dispatchEvent('change');await sleep(300);};const go=async id=>{await p.evaluate(id=>{location.hash=id},id);await sleep(1700);return p.evaluate(()=>document.querySelector('main').innerText.replace(/\s+/g,' '));};
 await go('finset');for(const [k,v] of [['q1',30000],['q2',36000],['q3',36000],['q4',42000],['draw',5000],['tax','0.25'],['avgFee',4000]])await set('input[data-fin="'+k+'"]',v);
 for(const [n,a] of [['Rent',2500],['Software',500]]){await set('input.fin-cost-name',n);await set('input.fin-cost-amt',a);await p.locator('main button.fin-cost-add').click();await sleep(600);}
 let t=await go('finset');if(!/CY2027 revenue plan \$144,000/.test(t)||!/All-in burn a month \$3,000 The 2 cost lines, summed/.test(t))bad.push('ledger: customer Finance settings do not sum the typed quarters and cost lines');
 t=await go('finplan');if(!/CY2027 plan of record \$144,000/.test(t)||!/passes the cost base in Jan 2027/.test(t)||/68,250|63,750|500,000/.test(t))bad.push('ledger: the customer Financial plan does not read Finance settings');
 t=await go('founder');if(!/Owner draw \$5,000 a month \$60,000 a year/.test(t)||!/Revenue that funds it \$10,667 a month/.test(t)||/175,000|floor draw/.test(t))bad.push('ledger: customer Owner pay does not read Finance settings');R.ownerPay=(t.match(/Revenue that funds it \$[\d,]+ a month/)||[''])[0];
 await go('ceoprice');for(const [l,v] of [['Customer or prospect','Probe Supply'],['Product or service','Service plan'],['List price ($)','1000'],['Price given ($)','800'],['Why','Term'],['Approved by','Probe']])await set('input[aria-label="'+l+'"]',v);await p.locator('main button',{hasText:'Log the decision'}).first().click();await sleep(1200);
 t=await go('ceoprice');if(!/Given below list price 1 of 1 · \$200 under list price in total/.test(t))bad.push('ledger: the customer price log does not read the list price');
 t=await go('audit');if(/Founder/.test(t)||!/Owner Pricing decisions log/.test(t))bad.push('ledger: a customer audit line reads Founder');
 {await go('reports');const rd=async lab=>{const ok=await p.evaluate(l=>{const pk=document.getElementById('pack');const x=pk&&[...pk.parentElement.previousElementSibling.querySelectorAll('button')].find(z=>z.innerText.trim()===l);if(!x)return false;x.click();return true},lab);await sleep(500);return ok?p.evaluate(()=>document.getElementById('pack').parentElement.innerText.replace(/\s+/g,' ')):''};   /* Item 531 Pass 9 */
  const got=[/CY2027 \$144,000/.test(await rd('Plan vs actual')),/Total fixed per month \$8,000\.00/.test(await rd('Break-even')),/Annual target \$144,000\.00/.test(await rd('Forecast vs quota'))];
  await go('pack');await p.evaluate(()=>{const x=[...document.querySelectorAll('main .m-scroll button')].find(z=>z.innerText.trim()==='Year-end');if(x)x.click();});await sleep(800);got.push(/Revenue target \(Finance settings\) \$144,000/.test(await p.evaluate(()=>document.querySelector('main').innerText.replace(/\s+/g,' '))));
  R.planReports=got;if(got.some(x=>!x))bad.push('ledger: a customer plan report does not read Finance settings (plan, break-even, quota, year-end pack: '+got.join('/')+')');}
 await p.close();}
// 10 Item 548: a fresh customer book sets its own 1099 threshold and state unemployment rate in Finance settings. Before: the 1099 screen reads Not run beside the IRS threshold and never names a firm screen; every payroll screen reads the state rate as Not run and federal withholding as an estimate. After typing a $600 threshold and Ohio at 2.7% on $9,000 through the field writers: the 1099 screen reads $600.00 set in Finance settings, and the pay run reads Ohio unemployment 2.7%.
{const p=await open('?book=customer&co=18','finset');const go=async id=>{await p.evaluate(id=>{location.hash=id},id);await sleep(1400);return p.evaluate(()=>document.querySelector('main').innerText.replace(/\s+/g,' '))};const nec='$2,000';R.i548={};
 let t=await go('bkkp1099');R.i548.t0=(t.match(/Threshold: [^.]*\./)||[''])[0];
 if(!/Threshold: Not run — not set in Finance settings; the IRS threshold for payments made in 2026 is \$2,000\.00/.test(t))bad.push('ledger: a fresh customer 1099 screen reads "'+R.i548.t0.slice(0,140)+'", wanted Not run beside the IRS $2,000 threshold');
 if(/Tune the Seat/.test(t))bad.push('ledger: the customer 1099 screen names Tune the Seat');
 t=await go('payrun');R.i548.r0=(t.match(/Employer burden \$[\d,.]+ [^$]*?(?=Total to fund)/)||[''])[0];
 if(!/Not run \(not set in Finance settings\)/.test(t)||/2\.7%/.test(t))bad.push('ledger: a fresh customer pay run reads the state rate as "'+R.i548.r0.slice(0,120)+'", wanted Not run until Finance settings sets it');
 t=await go('payslips');t=await go('paystub');
 t=await go('finset');const fl=async(k,v)=>{const l=p.locator('main input[data-fin="'+k+'"]').first();if(!(await l.count())){bad.push('ledger: the customer Finance settings have no '+k+' field');return;}await l.fill(String(v));await l.dispatchEvent('change');await sleep(300);};
 await fl('thr1099',600);await fl('sutaState','Ohio');await fl('sutaRate','2.7');await fl('sutaBase','9000');
 t=await go('bkkp1099');R.i548.t1=(t.match(/Threshold: [^.]*\./)||[''])[0];if(!/Threshold: \$600\.00 set in Finance settings/.test(t))bad.push('ledger: after a $600 threshold is set, the customer 1099 screen reads "'+R.i548.t1.slice(0,120)+'"');
 t=await go('payrun');R.i548.r1=(t.match(/Employer burden \$[\d,.]+ [^$]*?(?=Total to fund)/)||[''])[0];if(!/Ohio unemployment 2\.7%/.test(t))bad.push('ledger: after Ohio at 2.7% is set, the customer pay run reads "'+R.i548.r1.slice(0,120)+'"');
 await p.close();}
}catch(e){bad.push('ledger run failed: '+String(e.message||e).replace(/\s+/g,' ').replace(/"/g,"'").slice(0,200));}finally{if(b)await b.close();}
if(errs.length)bad.push('ledger: page error '+errs[0]);R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('ledger: '+(bad.length?'faults '+bad.join('; '):'the zero book reads '+(R.revrec&&R.revrec.t)+', and one $1,000 invoice sent and paid reads '+(R.revrec2&&R.revrec2.t)+'; a $6,000 five-year asset reads a $1,200.00 difference, posts in one press and then ties; the firm book is untouched; a customer book shows no DashRite identity, sets up as '+(R.setup||'')+' and its book file reopens in a fresh company; a saved firm book opens at a screen’s own address; the Books homes read the same in both books; the account drop-down holds '+(R.selects?R.selects.opts:'?')+' options for '+(R.selects?R.selects.coa:'?')+' accounts; '+(R.custTerms||'')+'; the customer Planning home holds twelve screens, opens none of the firm’s, and plans from its own Finance settings ('+(R.ownerPay||'')+'); the customer 1099 screen and pay run read Not run until Finance settings sets them, then $600 and Ohio 2.7%'));process.exit(bad.length?1:0);})();
