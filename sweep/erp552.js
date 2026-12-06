// Item 552 · node sweep/erp552.js <index-url> <out.json>
// Known answers through Dash's own writers, on a fresh firm book:
//  · Pass 1: EST-1044 ($1,500) converts to a proposal, a contract, an engagement and an invoice, each naming its source; a $2,000 credit
//    against the $1,500 invoice is refused; a $500 credit is issued with a reversing entry, and the invoice then owes $1,000 on Sales to cash
//    and on Invoices; Deal detail with no deal reads Empty and shows no bare percent sign;
//  · Pass 2: two deals made from engagement templates; the column total reads face and weighted; a drag to Proposal out and the Back button
//    are each written to the deal's stage history;
//  · Pass 3: three POs — one inside the 2% tolerance, one billed above its PO, one billed before receipt — read 1 matched, 2 mismatched,
//    and the flag shows on Today and on Payables;
//  · Pass 4: two POs ticked and set to Approved together; the export holds exactly the two ticked lines; Ctrl+K finds a PO and an invoice by
//    record; both deals ticked and moved together; the Everlast timeline lists the invoice and the credit note;
//  · Pass 5: the four touched screens hold at 390 px.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900},acceptDownloads:true});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1400);};
 const main=async()=>p.locator('main').innerText();
 const read=async name=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(n);return i<0?'MISSING':L[i+1];},name);
 const flash=async()=>p.evaluate(()=>{const m=document.body.innerText.match(/Not (issued|converted|invoiced|moved)[^\n]*/);return m?m[0]:'';});
 // ---- Pass 1
 await go('dealdetail');R.dd=(await main());if(!/Empty — no deal is on file/.test(R.dd))bad.push('erp552: Deal detail with no deal does not read Empty');if(/^\s*%\s*$/m.test(R.dd))bad.push('erp552: Deal detail with no deal shows a bare percent sign');
 await go('salechain');
 for(let k=0;k<4;k++){const c=p.locator('main .chain-go');if(!await c.count()){bad.push('erp552: the chain stops after '+(k+1)+' step(s); no Convert button');break;}await c.first().click();await sleep(800);}
 R.steps=await p.locator('main .chain-step').allInnerTexts();const S=R.steps.map(x=>x.replace(/\n/g,' '));
 const want=[/^Estimate · EST-1044 \$1,500\.00 · Start/,/^Proposal · PRP-001 \$1,500\.00 · from EST-1044/,/^Contract · \d+ \$1,500\.00 · from PRP-001/,/^Engagement · ENG-001 \$1,500\.00 · from contract \d+/,/^Invoice · \d+ \$1,500\.00 · from ENG-001/];
 if(S.length!==5||!want.every((re,i)=>re.test(S[i]||'')))bad.push('erp552: the chain reads "'+S.join(' | ').slice(0,300)+'", wanted estimate → proposal → contract → engagement → invoice, each from the one before');
 const invId=((S[4]||'').match(/^Invoice · (\d+)/)||[])[1]||'';R.invId=invId;
 await p.locator('main [aria-label="Credit against invoice"]').selectOption(invId);await sleep(300);
 await p.locator('main [aria-label="Credit amount"]').fill('2000');await p.locator('main [aria-label="Reason for the credit"]').fill('Scope cut');await sleep(200);
 await p.locator('main button',{hasText:'Issue the credit note'}).click();await sleep(700);R.over=await flash();
 if(!/more than the \$1,500\.00 still open/.test(R.over))bad.push('erp552: a credit above the open balance was not refused ("'+R.over+'")');
 await p.locator('main [aria-label="Credit amount"]').fill('500');await sleep(200);await p.locator('main button',{hasText:'Issue the credit note'}).click();await sleep(900);
 R.owed=await read('Still owed on invoices');R.credit=(await p.locator('main .credit-row').allInnerTexts()).join(' | ');
 if(!/^\$1,000\.00 across 1 open/.test(R.owed))bad.push('erp552: after the credit, Sales to cash reads still owed "'+R.owed+'", wanted $1,000.00 across 1 open');
 if(!/CN-001/.test(R.credit)||!/reversing entry je-\d+/.test(R.credit))bad.push('erp552: the credit note line reads "'+R.credit.slice(0,200)+'", wanted CN-001 with its reversing entry');
 await go('invoices');R.invScreen=await main();if(!/Open AR\s*\n\s*\$1,000\.00/.test(R.invScreen))bad.push('erp552: after the credit, Invoices does not read Open AR $1,000.00');
 // ---- Pass 2
 for(const n of [0,1]){await go('engtemplates');await p.locator('main button',{hasText:'Use this template'}).nth(n).click();await sleep(800);}
 await go('pipeline');
 const cols=async()=>p.evaluate(()=>[...document.querySelectorAll('main .pipe-col')].map(c=>({h:c.children[0].innerText.replace(/\n/g,' '),n:c.querySelectorAll('.pipe-card').length})));
 R.cols0=await cols();if(R.cols0[0].n!==2)bad.push('erp552: two template deals did not land in Lead ('+JSON.stringify(R.cols0)+')');
 const lead=R.cols0[0].h;const m=lead.match(/\$([\d,]+) · \$([\d,]+) weighted/);
 if(!m||Math.abs(Number(m[2].replace(/,/g,''))-Number(m[1].replace(/,/g,''))*0.1)>1)bad.push('erp552: the column total reads "'+lead+'", wanted the face value and 10% of it weighted');
 await p.locator('main .pipe-col[data-stage="0"] .pipe-card').first().dragTo(p.locator('main .pipe-col[data-stage="3"]'));await sleep(900);
 R.cols1=await cols();if(R.cols1[3].n!==1)bad.push('erp552: a deal dragged to Proposal out did not land there ('+JSON.stringify(R.cols1)+')');
 await p.locator('main .pipe-col[data-stage="3"] .pipe-card button[aria-label="Back"]').first().click();await sleep(800);
 R.hist=(await p.locator('main .pipe-col[data-stage="2"] .deal-hist').allInnerTexts()).join(' | ');
 if(!/Lead → Proposal out \(\d+ \w+\) · Proposal out → Free evaluation/.test(R.hist))bad.push('erp552: the stage history reads "'+R.hist+'", wanted the drag and the Back move');
 // ---- Pass 4 (board): tick both deals and move them together
 await p.locator('main .pipe-bulk input[aria-label="Select every deal"]').check();await sleep(400);
 await p.locator('main [aria-label="Move the ticked deals"]').selectOption('1');await sleep(900);
 R.cols2=await cols();if(R.cols2[1].n!==2)bad.push('erp552: two ticked deals moved together did not both land in Conversation ('+JSON.stringify(R.cols2)+')');
 // ---- Pass 3
 await go('erppo');
 const fill=async(l,v)=>{await p.locator('main [aria-label="'+l+'"]').first().fill(v);await sleep(150);};
 for(const [n,v,a] of [['PO-0001','Acme Steel','1000'],['PO-0002','Bolt Co','500'],['PO-0003','Cut Ltd','200']]){await fill('PO number',n);await fill('Vendor',v);await fill('Amount',a);await p.locator('main button',{hasText:'Raise the PO'}).click();await sleep(600);}
 const ed=async(id,l,v)=>{const e=p.locator('main input[aria-label="'+l+' · '+id+'"]');await e.fill(v);await e.press('Tab');await sleep(500);};
 await ed('PO-001','Received value','1000');await ed('PO-001','Bill amount','1015');await ed('PO-002','Received value','500');await ed('PO-002','Bill amount','560');await ed('PO-003','Bill amount','200');
 R.match=await read('Three-way match');if(!/^1 matched · 2 mismatched · 0 waiting$/.test(R.match))bad.push('erp552: the three-way match reads "'+R.match+'", wanted 1 matched · 2 mismatched · 0 waiting');
 R.flags=(await p.locator('main .x473-flag').allInnerTexts()).join(' | ');if(!/billed \$200\.00 before anything was received/.test(R.flags)||!/\$560\.00/.test(R.flags))bad.push('erp552: the mismatch flags read "'+R.flags+'"');
 // ---- Pass 4 (registers): bulk status and export
 await p.locator('main input[aria-label="Select PO-001"]').check();await p.locator('main input[aria-label="Select PO-003"]').check();await sleep(400);
 await p.locator('main [aria-label="Set the status of the ticked lines"]').selectOption('Approved');await sleep(700);
 R.status=await p.evaluate(()=>{const t=document.querySelector('main').innerText;return ['PO-001','PO-002','PO-003'].map(id=>{const i=t.indexOf(id+' · ');const s=t.slice(i).split('\n')[1]||'';return id+':'+s.split(' · ')[0];}).join(' ');});
 if(R.status!=='PO-001:Approved PO-002:Raised PO-003:Approved')bad.push('erp552: bulk status reads "'+R.status+'", wanted PO-001 and PO-003 Approved and PO-002 Raised');
 try{const [dl]=await Promise.all([p.waitForEvent('download',{timeout:10000}),p.locator('main .x473-bulk .bulk-export').click()]);R.csv=fs.readFileSync(await dl.path(),'utf8');const rows=R.csv.trim().split('\n');if(rows.length!==3||!/^PO-003,/.test(rows[1])||!/^PO-001,/.test(rows[2]))bad.push('erp552: the export holds "'+R.csv.slice(0,200)+'", wanted the header and the two ticked lines');}catch(e){bad.push('erp552: the export gave no file ('+String(e.message||e).slice(0,80)+')');}
 // ---- Pass 3 flags on Today and Payables
 await go('dash');R.today=await p.locator('main .dash-pomatch').innerText().catch(()=>'');if(!/2 purchase orders do not match/.test(R.today))bad.push('erp552: Today shows no purchase-order flag ("'+R.today.slice(0,120)+'")');
 await go('payables');if(!await p.locator('main .dash-pomatch').count())bad.push('erp552: Payables shows no purchase-order flag');
 // ---- Pass 4: Ctrl+K and the client timeline
 await p.keyboard.press('Control+k');await sleep(700);await p.keyboard.type('Bolt');await sleep(700);
 R.palPo=await p.evaluate(()=>(document.body.innerText.match(/Purchase order PO-0002 · Bolt Co/)||[''])[0]);await p.keyboard.press('Escape');await sleep(300);
 await p.keyboard.press('Control+k');await sleep(700);await p.keyboard.type('Invoice '+invId);await sleep(700);
 R.palInv=await p.evaluate(id=>(document.body.innerText.match(new RegExp('Invoice '+id+' · Everlast Welders · \\$1,000\\.00 open'))||[''])[0],invId);await p.keyboard.press('Escape');await sleep(300);
 if(!R.palPo||!R.palInv)bad.push('erp552: Ctrl+K does not find the records (PO "'+R.palPo+'", invoice "'+R.palInv+'")');
 await go('contacts');await p.locator('main [aria-label="Timeline for client"]').selectOption('Everlast Welders');await sleep(700);
 R.tl=await p.locator('main .client-tl').innerText();if(!new RegExp('Invoice '+invId).test(R.tl)||!/Credit note · CN-001/.test(R.tl))bad.push('erp552: the Everlast timeline does not list the invoice and the credit note ("'+R.tl.slice(0,200)+'")');
 // ---- Pass 5: the four touched screens at 390 px
 for(const h of ['salechain','pipeline','erppo','contacts']){const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push(e.message.slice(0,140)));await q.goto(URL_.replace(/#.*$/,''),{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(h=>{location.hash=h},h);await sleep(1500);
  const o=await q.evaluate(()=>{const W=document.documentElement.clientWidth;let worst=null;const clip=e=>{let x=e.parentElement;while(x&&x!==document.body){const o=getComputedStyle(x).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return true;x=x.parentElement}return false};document.querySelectorAll('main *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+2&&!clip(e)&&(!worst||r.right>worst.r))worst={r:Math.round(r.right),t:(typeof e.className==='string'?e.className:e.tagName).slice(0,40)}});return {sw:document.documentElement.scrollWidth,W,worst};});R['phone_'+h]=o;
  if(o.sw>o.W+1||o.worst)bad.push('erp552: at 390 px '+h+' runs off the edge ('+(o.worst?o.worst.t+' to '+o.worst.r+' px':'page '+o.sw+' px')+')');await q.close();}
 if(errs.length)bad.push('erp552: page error: '+errs[0]);
}catch(e){bad.push('erp552: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));bad.forEach(x=>console.log(x));
console.log(bad.length?'erp552: faults '+bad.length+' (each named above)':'erp552: the sales-to-cash chain, the credit note, the board, the three-way match, bulk actions, Ctrl+K records and the client timeline read their known answers, and the touched screens hold at 390 px');
process.exit(bad.length?1:0);})();
