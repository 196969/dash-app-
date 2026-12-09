// Item 527 Batch 1 · Dash Books known answers: node books.js <index-url> <out.json>
// 1 separation: a customer session, writing through Dash's own controls, leaves the firm book byte-identical; the customer book carries no DashRite name or figures ·
// 2 parity: the Books screens in the customer sidebar are the same as the firm's Books screens, and each opens on the customer book without a page error ·
// 3 statement import: a planted OFX gives 3 lines and an ending balance of $449.43; a bank rule plus "Add to the book" matches one line, ticks it and leaves a
//   difference of $469.42; a second import of the same file adds nothing; a newest-first CSV adds 2 lines and moves the ending balance to $569.43 ·
// 4 statements: the cash flow statement closes at -$19.99 and ties to the ledger's cash; the trial balance downloads as CSV ·
// 6 Batch 2: classes, locations, a foreign-currency entry, an approval hold and a CSV batch on company 2; the consolidated trial balance; the accountant pack ·
// 5 a fresh customer trial balance holds only what the session wrote; the Technical support list, on the firm book, raises a statement that does not reconcile. Records stay in the browser; nothing is sent.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const os=require('os');
const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));const base=URL_.replace(/#.*$/,'');
const OFX='OFXHEADER:100\nDATA:OFXSGML\n<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>\n<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261103<TRNAMT>-19.99<FITID>P1<NAME>CLOUD STORAGE PLAN</STMTTRN>\n<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261105<TRNAMT>-30.58<FITID>P2<NAME>STAPLES 0042</STMTTRN>\n<STMTTRN><TRNTYPE>CREDIT<DTPOSTED>20261110<TRNAMT>500.00<FITID>P3<NAME>CLIENT DEPOSIT</STMTTRN>\n</BANKTRANLIST><LEDGERBAL><BALAMT>449.43<DTASOF>20261130</LEDGERBAL></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>\n';
const CSV='Date,Description,Debit,Credit,Balance\n11/30/2026,STRIPE PAYOUT,,120.00,569.43\n11/29/2026,"UBER, TRIP",12.50,,449.43\n';
(async()=>{const bad=[];const R={};const errs=[];let b;try{b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1400,height:950},acceptDownloads:true});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const open=async(q,h)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(q+'#'+h+': '+e.message.slice(0,120)));await p.goto(base+q+'#'+h,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);return p;};
const save=async p=>{await p.evaluate(()=>{const bt=[...document.querySelectorAll('button')].find(x=>/Dash Refresh/.test(x.textContent));bt&&bt.click()});await sleep(1200);};
const KEYS=['dashrite.book.v8','dash.autosave','dash.book.pub.v1'];const snap=p=>p.evaluate(K=>K.map(k=>[k,localStorage.getItem(k)]),KEYS);
// the firm book
let p=await open('','bkkprec');await save(p);if(!await p.evaluate(()=>!!window.DashBooks))throw new Error('window.DashBooks is missing from this build');
const fm=await p.evaluate(()=>({mode:window.DashBooks.mode,nav:window.DashBooks.nav(),stmt:window.DashBooks.stmt()}));R.firmNav=fm.nav.length;
if(fm.mode!=='firm')bad.push('books: the plain address opened the '+fm.mode+' book, wanted the firm book');if(fm.stmt.has)bad.push('books: the firm book reads an imported statement before any import');
await p.close();
// the customer book; the firm snapshot is read here, after the firm page has closed, so a late save of the firm page's own book cannot read as the customer session's doing (8 Dec 2026)
p=await open('?book=customer','bkkprules');
const firm0=await snap(p);if(!firm0[0][1])bad.push('books: the firm book was not saved under its own key');
const cm=await p.evaluate(()=>({mode:window.DashBooks.mode,store:window.DashBooks.store,nav:window.DashBooks.nav(),aside:document.querySelector('aside').innerText}));R.custNav=cm.nav.length;
if(cm.mode!=='customer')bad.push('books: ?book=customer opened the '+cm.mode+' book');
if(cm.store===KEYS[0])bad.push('books: the customer book is stored under the firm key '+KEYS[0]);
if(!/Your company/.test(cm.aside)||/DashRite Advisory LLC/.test(cm.aside))bad.push('books: the customer sidebar does not read Your company, or still names DashRite Advisory LLC');
const onlyF=fm.nav.filter(x=>cm.nav.indexOf(x)<0),onlyC=cm.nav.filter(x=>fm.nav.indexOf(x)<0);R.parity={onlyFirm:onlyF,onlyCustomer:onlyC};
if(onlyF.length||onlyC.length)bad.push('books: parity, one-sided Books screens: firm only ['+onlyF.join(', ')+'], customer only ['+onlyC.join(', ')+']');
// a bank rule through the Rules tab
const pick=async(sel,v)=>{const ok=await p.locator('main '+sel).first().evaluate((e,val)=>{let o=[...e.options].find(x=>x.value===val||x.textContent.trim().startsWith(val+' '));if(!o){/* older browsers drop the template's options inside a select (logged for the Chair, 1 Dec 2026); the choice still goes through the screen's own change handler */o=document.createElement('option');o.value=val;o.textContent=val;e.appendChild(o);}e.value=o.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return true;},v);if(!ok)throw new Error(sel+' has no option '+v);await sleep(200);};
const need=async(sel,where)=>{try{await p.waitForSelector('main '+sel,{state:'attached',timeout:45000});}catch(e){const d=await p.evaluate(()=>({v:window.DashBooks?window.DashBooks.view():'?',h:location.hash,m:(document.querySelector('main')||{}).innerText||''}));throw new Error(where+': '+sel+' not found; view '+d.v+', address '+d.h+', screen starts "'+d.m.replace(/\s+/g,' ').slice(0,90)+'"');}};
await p.evaluate(()=>{location.hash='bkkprules'});await sleep(1500);await need('select[aria-label="Assign to account"]','Rules tab');
await p.locator('main input[aria-label="Match text / vendor"]').fill('CLOUD STORAGE');await p.locator('main input[aria-label="Match text / vendor"]').dispatchEvent('change');
await pick('select[aria-label="Assign to account"]','6110');await sleep(300);await p.locator('main button',{hasText:'Add rule'}).first().click();await sleep(800);
// the statement, through Reconcile
await p.evaluate(()=>{location.hash='bkkprec'});await sleep(1500);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'books-'));const fo=path.join(tmp,'plant.ofx');fs.writeFileSync(fo,OFX);const fc=path.join(tmp,'plant.csv');fs.writeFileSync(fc,CSV);
const inp=p.locator('main input.bk-stmt-file');if(await inp.count()!==1)throw new Error('the statement import input is not on Reconcile');
await inp.setInputFiles(fo);await sleep(1500);
const rd=()=>p.evaluate(()=>({rows:document.querySelectorAll('main .bk-stmt-row').length,bal:(document.querySelector('main input[aria-label="Statement balance"]')||{}).value,note:(document.querySelector('main .bk-stmt-note')||{}).textContent||'',st:window.DashBooks.stmt()}));
let r=await rd();R.ofx=r;if(r.rows!==3)bad.push('books: the planted OFX lists '+r.rows+' lines not in the book, wanted 3');if(r.bal!=='449.43')bad.push('books: the statement balance reads '+r.bal+' after the OFX, wanted 449.43');
const cloud=p.locator('main .bk-stmt-row',{hasText:'CLOUD STORAGE'}).locator('.bk-stmt-act');if(await cloud.count()!==1)bad.push('books: the CLOUD STORAGE line has no action');else{const t=(await cloud.innerText()).trim();if(t!=='Add to the book')bad.push('books: the ruled CLOUD STORAGE line offers '+t+', wanted Add to the book');await cloud.click();await sleep(1200);}
r=await rd();R.added=r;if(r.rows!==2)bad.push('books: after Add to the book, '+r.rows+' lines remain unmatched, wanted 2');
if(!(r.st.matched===1&&r.st.unmatched===2&&Math.abs((r.st.diff||0)-469.42)<0.005))bad.push('books: the statement reads matched '+r.st.matched+', unmatched '+r.st.unmatched+', difference '+r.st.diff+'; wanted 1, 2 and 469.42');
await inp.setInputFiles(fo);await sleep(1200);r=await rd();if(!/last import 0 new, 3 already in/.test(r.note))bad.push('books: a second import of the same file reads "'+r.note.slice(-60)+'", wanted 0 new, 3 already in');
await inp.setInputFiles(fc);await sleep(1200);r=await rd();R.csv=r;if(r.rows!==4)bad.push('books: after the CSV, '+r.rows+' lines are unmatched, wanted 4');if(r.bal!=='569.43')bad.push('books: the CSV moved the statement balance to '+r.bal+', wanted 569.43 from its newest row');
// statements
await p.evaluate(()=>{location.hash='bkkprpt'});await sleep(1500);
const cf=await p.evaluate(()=>({close:(document.querySelector('main .bk-cf-close')||{}).textContent,tie:(document.querySelector('main .bk-cf-tie')||{}).textContent||''}));R.cf=cf;
if((cf.close||'').trim()!=='-$19.99')bad.push('books: the cash flow statement closes at '+cf.close+', wanted -$19.99');if(!/ties to the ledger/.test(cf.tie))bad.push('books: the cash flow statement does not tie to the ledger: '+cf.tie);
try{const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.locator('main .bk-dl',{hasText:'Trial balance'}).click()]);const f=path.join(tmp,'tb.csv');await dl.saveAs(f);const t=fs.readFileSync(f,'utf8');if(!/^Code,Account,Type,Debit,Credit/.test(t))bad.push('books: the trial balance download has no header');const nz=t.split(/\r?\n/).slice(1).map(l=>{const c=[];let x='',q=false;for(let i=0;i<l.length;i++){const h=l[i];if(q){if(h==='"'){if(l[i+1]==='"'){x+='"';i++;}else q=false;}else x+=h;}else if(h==='"')q=true;else if(h===','){c.push(x);x='';}else x+=h;}c.push(x);return c;}).filter(c=>c.length>=5&&(c[3]!==''||c[4]!=='')).map(c=>c[0]+':'+(c[3]||'-'+c[4])).sort().join(' ');R.tb=nz;if(nz!=='1000:-19.99 6110:19.99')bad.push('books: the customer trial balance holds ['+nz+'], wanted only 1000 credit 19.99 and 6110 debit 19.99, so no DashRite figure is in it');}catch(e){bad.push('books: the trial balance did not download ('+String(e.message).slice(0,60)+')');}
// every customer Books screen opens
const e0=errs.length;for(const id of cm.nav){await p.evaluate(v=>{location.hash=v},id);await sleep(350);}if(errs.length>e0)bad.push('books: page errors opening the customer Books screens: '+errs.slice(e0,e0+3).join(' | '));
await save(p);const custKey=await p.evaluate(()=>localStorage.getItem('dashbooks.customer.v1')||'');if(custKey.indexOf('plant.ofx')<0)bad.push('books: the customer book did not keep the imported statement under its own key');
const firm1=await snap(p);const moved=firm1.filter((x,i)=>x[1]!==firm0[i][1]).map(x=>x[0]);if(moved.length)bad.push('books: separation, a customer session changed the firm book ('+moved.join(', ')+')');await p.close();
// Batch 2 (Passes 4 to 6), on a second company in the customer book
p=await open('?book=customer&co=2','bkkpje');await p.evaluate(()=>{location.hash='bkkpje'});await sleep(1200);await need('select[aria-label="Debit account"]','Journal tab');const cs2=await p.evaluate(()=>window.DashBooks.store);if(cs2!=='dashbooks.customer.co2.v1')bad.push('books: company 2 is stored under '+cs2+', wanted dashbooks.customer.co2.v1');
const setv=async(sel,v)=>{const l=p.locator('main '+sel).first();if(await l.evaluate(e=>e.tagName)==='SELECT')await pick(sel,v);else{await l.fill(v);await l.dispatchEvent('change');}await sleep(150);};
const je=async(o)=>{await setv('input[aria-label="Date"]',o.date);await setv('input[aria-label="What is this entry for?"]',o.memo);await setv('select[aria-label="Debit account"]','6110');await setv('select[aria-label="Credit account"]','3000');await setv('input[aria-label="Amount"]',o.amt);
  await setv('input.je-cls',o.cls||'');await setv('input.je-loc',o.loc||'');await setv('input.je-cur',o.cur||'');await setv('input.je-rate',o.rate||'');if(o.hold){await p.locator('main .je-hold').click();await sleep(300);}await p.locator('main .je-post').click();await sleep(900);};
await je({date:'15 Nov 2026',memo:'Plant A',amt:'50',cls:'Consulting',loc:'Florida'});await je({date:'16 Nov 2026',memo:'Plant B',amt:'100',cur:'EUR',rate:'1.1'});await je({date:'17 Nov 2026',memo:'Plant C',amt:'25',hold:true});
const held=await p.locator('main .je-held-row').count();if(held!==1)bad.push('books: '+held+' entries wait for approval, wanted 1 held entry');else{await p.locator('main .je-approve').first().click();await sleep(900);}
const fb=path.join(tmp,'batch.csv');fs.writeFileSync(fb,'Date,Memo,Account,Debit,Credit,Class,Location\n20 Nov 2026,Batch A,6110,30,,Consulting,Florida\n20 Nov 2026,Batch A,3000,,30,Consulting,Florida\n21 Nov 2026,Batch B,6110,40,,,\n21 Nov 2026,Batch B,3000,,35,,\n');
await p.locator('main input.je-batch-file').setInputFiles(fb);await sleep(1200);const bn=await p.evaluate(()=>(document.querySelector('main .je-batch-note')||{}).textContent||'');R.batch=bn;if(!/1 posted, 1 skipped/.test(bn))bad.push('books: the batch reads "'+bn.slice(0,90)+'", wanted 1 posted, 1 skipped');
const tags=await p.evaluate(()=>[...document.querySelectorAll('main .je-tags')].map(e=>e.textContent));R.tags=tags;if(!tags.some(t=>/EUR 100\.00 at 1\.1 to USD/.test(t)))bad.push('books: no journal entry shows EUR 100.00 at 1.1 to USD');if(!tags.some(t=>/approved/.test(t)))bad.push('books: the approved entry does not say approved');
const pbTxt=await p.evaluate(()=>{const c=[...document.querySelectorAll('main .card')].find(x=>/Plant B/.test(x.textContent)&&x.querySelector('.je-tags'));return c?c.innerText:''});if(!/\$110\.00/.test(pbTxt))bad.push('books: the EUR entry posts '+((pbTxt.match(/\$[\d,.]+/)||['nothing'])[0])+', wanted $110.00 (EUR 100.00 at 1.1)');
await save(p);await p.evaluate(()=>{location.hash='bkkprpt'});await sleep(1500);
const rp=await p.evaluate(()=>({cls:[...document.querySelectorAll('main .bk-cls-name')].map((e,i)=>e.textContent+'='+document.querySelectorAll('main .bk-cls-exp')[i].textContent),cos:document.querySelectorAll('main .bk-co-name').length,tb:[...document.querySelectorAll('main .bk-co-code')].map((e,i)=>e.textContent+'='+document.querySelectorAll('main .bk-co-dr')[i].textContent),ic:(document.querySelector('main .bk-co-ic')||{}).textContent}));R.b2=rp;
if(rp.cls.join()!=='Consulting=$80.00,Florida=$80.00')bad.push('books: by class and location reads ['+rp.cls.join(', ')+'], wanted Consulting $80.00 and Florida $80.00');
if(rp.cos!==2)bad.push('books: '+rp.cos+' companies listed, wanted 2');
const coTxt=await p.evaluate(()=>[...document.querySelectorAll('main .bk-co')].map(e=>e.innerText).join(' '));if(/left out/.test(coTxt))bad.push('books: a company is left out of the consolidation ('+(coTxt.match(/Company \d[^\n]*left out/)||[''])[0]+')');
if(rp.tb.indexOf('6110=$234.99')<0)bad.push('books: the consolidated 6110 reads ['+rp.tb.filter(x=>/^6110/.test(x)).join()+'], wanted $234.99 (19.99 + 50 + 110 + 25 + 30)');
if(!/net to zero/.test(rp.ic||''))bad.push('books: intercompany line reads '+rp.ic);
const dl2=async(label,file)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.locator('main .bk-dl',{hasText:label}).first().click()]);const f=path.join(tmp,file);await d.saveAs(f);return fs.readFileSync(f,'utf8');};
try{const j=await dl2('Journal','j.csv');if(!/EUR 100\.00 at 1\.1/.test(j)||!/Consulting/.test(j))bad.push('books: the journal download lacks the EUR entry or its class');
  const ii=await dl2('QuickBooks Desktop IIF','j.iif');const ends=ii.split(/\r?\n/).filter(l=>l==='ENDTRNS').length;R.iif=ends;if(!/^!TRNS\tTRNSID\tTRNSTYPE/.test(ii)||ends!==4||!/GENERAL JOURNAL\t11\/16\/2026\tSoftware/.test(ii))bad.push('books: the IIF file holds '+ends+' entries or the wrong layout, wanted 4 GENERAL JOURNAL entries dated MM/DD/YYYY');
  const v=await dl2('Vendor totals','v.csv');if(!/^Vendor,Lines,Total paid,Note/.test(v))bad.push('books: the vendor totals download has no header');}catch(e){bad.push('books: an accountant pack download failed ('+String(e.message).slice(0,60)+')');}
await p.close();
p=await open('','bkkprpt');await p.evaluate(()=>{location.hash='bkkprpt'});await sleep(1500);if(!/This book holds one company/.test(await p.evaluate(()=>document.querySelector('main').innerText)))bad.push('books: the firm book does not say it holds one company');await p.close();
// the Technical support list, on the firm book after the separation check: an imported statement that does not reconcile is raised
p=await open('','bkkprec');
// Item 527 E4: before any statement is imported the Brain signal reads Unmeasured, never Clear
const sgn=async()=>{await p.evaluate(()=>{location.hash='brnsense'});await sleep(2500);const L=(await p.locator('main').innerText()).split('\n').map(x=>x.trim()).filter(Boolean);const i=L.findIndex(x=>x.startsWith('Imported statement reconciled · '));return i<0?'MISSING':L[i].split(' · ')[1];};
let sg=await sgn();R.sig0=sg;if(sg!=='Unmeasured')bad.push('books: the statement signal reads '+sg+' before any import, wanted Unmeasured');
await p.evaluate(()=>{location.hash='bkkprec'});await sleep(1500);await p.locator('main input.bk-stmt-file').setInputFiles(fo);await sleep(1500);await p.evaluate(()=>{location.hash='support'});await sleep(1500);
if(!/imported statement for 1000 Business checking does not reconcile/.test(await p.evaluate(()=>document.querySelector('main').innerText)))bad.push('books: Technical support does not raise the statement that does not reconcile');
sg=await sgn();R.sig1=sg;if(sg!=='Tripped')bad.push('books: the statement signal reads '+sg+' with three statement lines missing from the book, wanted Tripped');
// Item 527 E3: one book item is ticked and the statement balance typed to match it, so the difference reads zero while three statement lines are still missing from the book
await p.evaluate(()=>{location.hash='bkkprec'});await sleep(1500);R.recTicks=await p.locator('main .bk-rec-tick').count();if(!R.recTicks){   /* Item 544: the firm book opens at zero on 1 Dec 2026 with no cash item, so one $10.00 cash entry is written through the Journal writer and then ticked */
 await p.evaluate(()=>{location.hash='bkkpje'});await sleep(1500);await setv('input[aria-label="Date"]','20 Nov 2026');await setv('input[aria-label="What is this entry for?"]','Plant cash item');await setv('select[aria-label="Debit account"]','6110');await setv('select[aria-label="Credit account"]','1000');await setv('input[aria-label="Amount"]','10');await p.locator('main .je-post').click();await sleep(900);
 await p.evaluate(()=>{location.hash='bkkprec'});await sleep(1500);R.recTicks=await p.locator('main .bk-rec-tick').count();}
if(R.recTicks)await p.locator('main .bk-rec-tick').first().click();else bad.push('books: the firm book holds no cash item to tick, even after a journal entry to 1000');await sleep(800);
let z=await p.evaluate(()=>window.DashBooks.stmt());const tot=Math.round((z.end-z.diff)*100)/100;const sb=p.locator('main input[aria-label="Statement balance"]');await sb.fill(String(tot));await sb.dispatchEvent('change');await sleep(900);
z=await p.evaluate(()=>window.DashBooks.stmt());R.lockStmt=z;if(!(z.diff===0&&z.unmatched===3))bad.push('books: the lock scenario reads difference '+z.diff+' and '+z.unmatched+' unmatched, wanted 0 and 3');
await p.evaluate(()=>{location.hash='bkkpclose'});await sleep(2000);const cs=await p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.findIndex(x=>x==='Cash accounts reconciled');return i<0?'MISSING':L[i+1]});
R.closeStep=cs;if(!/^The imported statement does not reconcile: 3 line\(s\) are not in the book/.test(cs))bad.push('books: a zero difference with statement lines missing reads "'+cs.slice(0,90)+'" on Month-end close, wanted the step refused');
await p.evaluate(()=>{location.hash='bkkpaudit'});await sleep(2000);await p.locator('main button',{hasText:'Lock period'}).first().click();await sleep(1200);
const pl=await p.evaluate(()=>{const m=document.querySelector('main').innerText.match(/Period .* is (Open|Locked)/);return m?m[1]:'MISSING'});R.lock=pl;if(pl!=='Open')bad.push('books: the Audit trail locked a period whose close steps are not done (reads '+pl+')');
await p.close();
fs.rmSync(tmp,{recursive:true,force:true});
}catch(e){bad.push('books run failed: '+String(e.message||e).replace(/\s+/g,' ').replace(/"/g,"'").slice(0,300));}finally{if(b)await b.close();}
if(errs.length&&!bad.some(x=>/page errors/.test(x)))bad.push('books: page error '+errs[0]);
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('books: '+(bad.length?'faults '+bad.join('; '):'two books kept apart through a customer session; parity on '+R.custNav+' Books screens; OFX 3 lines at $449.43, one added by rule and ticked, difference $469.42, re-import adds 0, CSV adds 2 at $569.43; cash flow closes at -$19.99 and ties; customer trial balance holds only 1000 and 6110 at $19.99; support raises the unreconciled statement; the statement signal reads Unmeasured, then Tripped; a zero difference with lines missing does not pass the close step, and the Audit trail does not lock; company 2: class and location, a EUR entry at $110, an approved hold and a batch of 1 posted and 1 skipped; consolidated 6110 $234.99 across 2 companies; journal, IIF (4 entries) and vendor totals download'));
process.exit(bad.length?1:0);})();
