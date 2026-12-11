// Item 553 Pass 11 · node sweep/ar553.js <index-url> <out.json>
// The Chair's rulings of 6 Dec 2026, by known answer through Dash's own writers:
//  · accrual basis: Send invoice posts Dr 1100 / Cr 4000 at once; Record payment clears 1100 and leaves 4000 alone; the How it ties revenue
//    state reads Ties with the invoice open;
//  · a saved book from before the ruling: its open invoices post once on load (a deposit to 2200 Deferred revenue, a part-paid invoice its open
//    balance), and the client's final invoice moves the deposit from 2200 to 4000;
//  · the December close: the PDF software charge reads Owner-paid and the owner-paid tie holds; the compliance accrual counts month-ends from
//    1 December 2026, so nothing is owed in December and close task 7 says so; the self-audit compares 4000 with what was invoiced.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3]||'ar553.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const plantInvoice=require('./plantinv.js');
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1400,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.speechSynthesis&&(window.speechSynthesis.speak=()=>{});window.open=()=>null;window.print=()=>{};");
 let p;const errs=[];
 const open=async()=>{p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,160)));p.on('dialog',d=>d.dismiss().catch(()=>{}));await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3500);};
 const book=()=>p.evaluate(()=>{const J=JSON.parse(localStorage.getItem('dashrite.book.v8')||'{}');return J.data||{};});
 const bal=(d,k)=>{const a=(d.coa||[]).find(x=>x&&String(x.code)===k);return a?Math.round(a.balance*100)/100:null;};
 const go=async v=>{await p.evaluate(v=>{location.hash=v},v);await sleep(1300);};
 const recRow=async re=>{await go('recs');return p.evaluate(src=>{const re=new RegExp(src);const tr=[...document.querySelectorAll('main tr')].find(r=>re.test(r.textContent));return tr?tr.textContent.replace(/\s+/g,' ').trim():'';},re.source);};
 await open();
 // ---- the December close on a fresh firm book
 let d=await book();const pdf=(d.expenses||[]).filter(e=>/^PDF software/.test(String(e.merchant||''))).map(e=>e.paid);R.pdf=pdf;
 if(pdf.length!==1||pdf[0]!=='Owner-paid')bad.push('ar553: the PDF software charge reads '+JSON.stringify(pdf)+', wanted Owner-paid');
 const op=await recRow(/Owner-paid, contributed to equity/);R.owner=op;if(!/Ties to its source/.test(op))bad.push('ar553: the owner-paid tie reads "'+op.slice(0,160)+'", wanted Ties to its source');
 const ac=await recRow(/Compliance accruals/);R.accrual=ac;
 const now=new Date();const mo=Math.max(0,(now.getFullYear()-2026)*12+now.getMonth()-11);
 if(mo===0){if(!/0 month-ends since the books opened on 1 December 2026/.test(ac)||!/Ties to its source/.test(ac))bad.push('ar553: the compliance accrual reads "'+ac.slice(0,200)+'", wanted 0 month-ends since 1 December 2026 and Ties');}
 else if(!new RegExp(mo+' month-ends? since the books opened on 1 December 2026').test(ac))bad.push('ar553: the compliance accrual reads "'+ac.slice(0,200)+'", wanted '+mo+' month-end(s) since 1 December 2026');
 await go('close');const c7=(await p.locator('main').innerText()).split('\n').find(l=>/a month from Finance settings, to 2100/.test(l))||'';R.task7=c7;
 if(mo===0&&!/nothing owed since the books opened on 1 December 2026/.test(c7))bad.push('ar553: close task 7 reads "'+c7+'", wanted nothing owed since 1 December 2026');
 // ---- accrual basis: Send invoice posts to 1100 at once
 await go('invoices');await p.evaluate(()=>{if(document.activeElement)document.activeElement.blur();});await p.keyboard.press('n');await sleep(700);
 const dlg=p.locator('.dialog').filter({hasText:'New invoice'});
 if(await dlg.count()!==1)bad.push('ar553: the n key did not open New invoice');else{
  const fill=async(l,v)=>{await l.fill(String(v));await l.dispatchEvent('change');await sleep(250);};
  await fill(dlg.locator('input[aria-label="Client"]'),'Accrual Client');
  let rates=dlg.locator('input[aria-label="Enter a value"]');if(await rates.count()===0){await dlg.locator('button',{hasText:'Blank line'}).click();await sleep(300);rates=dlg.locator('input[aria-label="Enter a value"]');}
  const n=await rates.count();for(let k=n-1;k>=1;k--){await dlg.locator('button[aria-label="Close"]').nth(k).click();await sleep(200);}
  const qty=dlg.locator('input[aria-label="Terms"]').nth(1);if(await qty.count())await fill(qty,'1');
  await fill(dlg.locator('input[aria-label="Enter a value"]').first(),1200);
  await dlg.locator('button',{hasText:'Send invoice'}).click();await sleep(2200);
  d=await book();R.afterSend={b1100:bal(d,'1100'),b4000:bal(d,'4000'),je:(((d.bkkp||{}).journal||[])[0]||{}).memo};
  if(R.afterSend.b1100!==1200||R.afterSend.b4000!==-1200)bad.push('ar553: after Send invoice 1100 reads '+R.afterSend.b1100+' and 4000 '+R.afterSend.b4000+', wanted 1200 and -1200 (accrual basis)');
  if(!/^Invoice \d+ — Accrual Client · Dr 1100 \/ Cr 4000$/.test(String(R.afterSend.je||'')))bad.push('ar553: the invoice journal entry reads "'+R.afterSend.je+'"');
  const ar=await recRow(/^\s*1100 · Accounts receivable/);R.ar=ar;if(!/Ties to its source/.test(ar))bad.push('ar553: 1100 with the invoice open reads "'+ar.slice(0,160)+'", wanted Ties to its source');
  const row=p.locator('main tr').filter({hasText:'Accrual Client'}).first();await go('invoices');await row.locator('button',{hasText:'Record payment'}).click();await sleep(700);
  const pay=p.locator('.dialog').filter({hasText:'Record payment'});if(await pay.count()!==1)bad.push('ar553: Record payment did not open');else{await pay.locator('button',{hasText:'Record payment'}).click();await sleep(2200);
   d=await book();R.afterPay={b1100:bal(d,'1100'),b4000:bal(d,'4000'),audit:((d.audit||[]).find(a=>/^Payment .* applied to/.test(String(a&&a.what||'')))||{}).what};
   if(R.afterPay.b1100!==0||R.afterPay.b4000!==-1200)bad.push('ar553: after Record payment 1100 reads '+R.afterPay.b1100+' and 4000 '+R.afterPay.b4000+', wanted 0 and -1200 (the payment clears receivables)');
   if(!/ \/ Cr 1100$/.test(String(R.afterPay.audit||'')))bad.push('ar553: the payment audit line reads "'+R.afterPay.audit+'", wanted Cr 1100');}}
 // ---- a saved book from before the ruling
 await p.close();p=await ctx.newPage();await ctx.route('**/index.html?plant553ar',r=>r.fulfill({body:'<html></html>',contentType:'text/html'}));await p.goto(URL_+'?plant553ar');
 await p.evaluate(()=>{const J=JSON.parse(localStorage.getItem('dashrite.book.v8'));J.data.invoices=J.data.invoices.concat([{id:'2001',customer:'Legacy Deposit Co',type:'Deposit 25%',terms:'On signing',due:'1 Dec',days:0,amount:400,status:'Open'},{id:'2002',customer:'Legacy Part Co',type:'Final',terms:'Net-10',due:'1 Dec',days:0,amount:900,status:'Partially paid',received:300}]);localStorage.setItem('dashrite.book.v8',JSON.stringify(J));});
 await ctx.unroute('**/index.html?plant553ar');await p.close();await open();
 d=await book();R.migrated={b1100:bal(d,'1100'),b2200:bal(d,'2200'),b4000:bal(d,'4000')};
 if(R.migrated.b1100!==1000||R.migrated.b2200!==-400||R.migrated.b4000!==-1800)bad.push('ar553: a saved book opened with 1100 '+R.migrated.b1100+', 2200 '+R.migrated.b2200+', 4000 '+R.migrated.b4000+'; wanted 1000 (400 deposit + 600 open), -400 and -1800');
 await plantInvoice(p,{client:'Legacy Deposit Co',rate:1600});await sleep(2200);
 d=await book();R.released={b2200:bal(d,'2200'),b4000:bal(d,'4000'),b1100:bal(d,'1100'),je:(((d.bkkp||{}).journal||[])[0]||{}).memo};
 if(R.released.b2200!==0||R.released.b4000!==-3800||R.released.b1100!==1000)bad.push('ar553: after the final invoice 2200 reads '+R.released.b2200+', 4000 '+R.released.b4000+', 1100 '+R.released.b1100+'; wanted 0, -3800 and 1000 (the deposit moves to revenue)');
 if(!/^Deposit 2001 recognized — final invoice \d+ issued at delivery/.test(String(R.released.je||'')))bad.push('ar553: the deposit release reads "'+R.released.je+'"');
 const tie=await recRow(/^\s*1100 · Accounts receivable/);if(!/Ties to its source/.test(tie))bad.push('ar553: 1100 after the saved book opened reads "'+tie.slice(0,160)+'"');
 if(errs.length)bad.push('ar553: page error '+errs[0]);
}catch(e){bad.push('ar553: harness error '+String(e.message).slice(0,200));}finally{if(b)await b.close();}
 fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));console.log('ar553: '+(bad.length?bad.length+' fault(s)':'every known answer read'));process.exit(bad.length?1:0);})();
