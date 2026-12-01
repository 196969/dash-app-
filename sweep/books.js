// Item 527 Batch 1 · Dash Books known answers: node books.js <index-url> <out.json>
// 1 separation: a customer session, writing through Dash's own controls, leaves the firm book byte-identical; the customer book carries no DashRite name or figures ·
// 2 parity: the Books screens in the customer sidebar are the same as the firm's Books screens, and each opens on the customer book without a page error ·
// 3 statement import: a planted OFX gives 3 lines and an ending balance of $449.43; a bank rule plus "Add to the book" matches one line, ticks it and leaves a
//   difference of $469.42; a second import of the same file adds nothing; a newest-first CSV adds 2 lines and moves the ending balance to $569.43 ·
// 4 statements: the cash flow statement closes at -$19.99 and ties to the ledger's cash; the trial balance downloads as CSV ·
// 5 a fresh customer trial balance holds only what the session wrote; the Technical support list, on the firm book, raises a statement that does not reconcile. Records stay in the browser; nothing is sent.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const os=require('os');
const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));const base=URL_.replace(/#.*$/,'');
const OFX='OFXHEADER:100\nDATA:OFXSGML\n<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>\n<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261103<TRNAMT>-19.99<FITID>P1<NAME>ADOBE CREATIVE CLOUD</STMTTRN>\n<STMTTRN><TRNTYPE>DEBIT<DTPOSTED>20261105<TRNAMT>-30.58<FITID>P2<NAME>STAPLES 0042</STMTTRN>\n<STMTTRN><TRNTYPE>CREDIT<DTPOSTED>20261110<TRNAMT>500.00<FITID>P3<NAME>CLIENT DEPOSIT</STMTTRN>\n</BANKTRANLIST><LEDGERBAL><BALAMT>449.43<DTASOF>20261130</LEDGERBAL></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>\n';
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
const firm0=await snap(p);if(!firm0[0][1])bad.push('books: the firm book was not saved under its own key');await p.close();
// the customer book
p=await open('?book=customer','bkkprules');
const cm=await p.evaluate(()=>({mode:window.DashBooks.mode,store:window.DashBooks.store,nav:window.DashBooks.nav(),aside:document.querySelector('aside').innerText}));R.custNav=cm.nav.length;
if(cm.mode!=='customer')bad.push('books: ?book=customer opened the '+cm.mode+' book');
if(cm.store===KEYS[0])bad.push('books: the customer book is stored under the firm key '+KEYS[0]);
if(!/Your company/.test(cm.aside)||/DashRite Advisory LLC/.test(cm.aside))bad.push('books: the customer sidebar does not read Your company, or still names DashRite Advisory LLC');
const onlyF=fm.nav.filter(x=>cm.nav.indexOf(x)<0),onlyC=cm.nav.filter(x=>fm.nav.indexOf(x)<0);R.parity={onlyFirm:onlyF,onlyCustomer:onlyC};
if(onlyF.length||onlyC.length)bad.push('books: parity, one-sided Books screens: firm only ['+onlyF.join(', ')+'], customer only ['+onlyC.join(', ')+']');
// a bank rule through the Rules tab
await p.locator('main input[aria-label="Match text / vendor"]').fill('ADOBE');await p.locator('main input[aria-label="Match text / vendor"]').dispatchEvent('change');
await p.locator('main select[aria-label="Assign to account"]').selectOption('6110');await sleep(300);await p.locator('main button',{hasText:'Add rule'}).first().click();await sleep(800);
// the statement, through Reconcile
await p.evaluate(()=>{location.hash='bkkprec'});await sleep(1500);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'books-'));const fo=path.join(tmp,'plant.ofx');fs.writeFileSync(fo,OFX);const fc=path.join(tmp,'plant.csv');fs.writeFileSync(fc,CSV);
const inp=p.locator('main input.bk-stmt-file');if(await inp.count()!==1)throw new Error('the statement import input is not on Reconcile');
await inp.setInputFiles(fo);await sleep(1500);
const rd=()=>p.evaluate(()=>({rows:document.querySelectorAll('main .bk-stmt-row').length,bal:(document.querySelector('main input[aria-label="Statement balance"]')||{}).value,note:(document.querySelector('main .bk-stmt-note')||{}).textContent||'',st:window.DashBooks.stmt()}));
let r=await rd();R.ofx=r;if(r.rows!==3)bad.push('books: the planted OFX lists '+r.rows+' lines not in the book, wanted 3');if(r.bal!=='449.43')bad.push('books: the statement balance reads '+r.bal+' after the OFX, wanted 449.43');
const adobe=p.locator('main .bk-stmt-row',{hasText:'ADOBE'}).locator('.bk-stmt-act');if(await adobe.count()!==1)bad.push('books: the ADOBE line has no action');else{const t=(await adobe.innerText()).trim();if(t!=='Add to the book')bad.push('books: the ruled ADOBE line offers '+t+', wanted Add to the book');await adobe.click();await sleep(1200);}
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
// the Technical support list, on the firm book after the separation check: an imported statement that does not reconcile is raised
p=await open('','bkkprec');await p.evaluate(()=>{location.hash='bkkprec'});await sleep(1500);await p.locator('main input.bk-stmt-file').setInputFiles(fo);await sleep(1500);await p.evaluate(()=>{location.hash='support'});await sleep(1500);
if(!/imported statement for 1000 Business checking does not reconcile/.test(await p.evaluate(()=>document.querySelector('main').innerText)))bad.push('books: Technical support does not raise the statement that does not reconcile');await p.close();
fs.rmSync(tmp,{recursive:true,force:true});
}catch(e){bad.push('books run failed: '+String(e.message||e).replace(/\s+/g,' ').slice(0,180));}finally{if(b)await b.close();}
if(errs.length&&!bad.some(x=>/page errors/.test(x)))bad.push('books: page error '+errs[0]);
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('books: '+(bad.length?'faults '+bad.join('; '):'two books kept apart through a customer session; parity on '+R.custNav+' Books screens; OFX 3 lines at $449.43, one added by rule and ticked, difference $469.42, re-import adds 0, CSV adds 2 at $569.43; cash flow closes at -$19.99 and ties; customer trial balance holds only 1000 and 6110 at $19.99; support raises the unreconciled statement'));
process.exit(bad.length?1:0);})();
