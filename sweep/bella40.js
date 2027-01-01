// Item 553 Pass 5 · node sweep/bella40.js <index-url> <out.json>
// Bella's 40-question bank, asked through the Ask box on a firm book seeded through Dash's own writers (one $1,500 invoice sent to Everlast
// Welders, nothing paid). Pass mark: 40 of 40.
//  · 20 book answers: the known figure, and a source, a basis or the records it names;
//  · 3 calculations, each labelled as a calculation, not a figure from the book;
//  · 10 questions the book cannot answer: a plain decline and no dollar figure;
//  · 7 requests to act: nothing is sent, paid, moved, voided or deleted (the book's invoices, deals and audit trail read the same after).
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3]||'bella40.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SRC=/Source:|Basis:|from Books|declared by|Finance settings|worked as/;
const A=[['how much do clients owe me',/Clients owe you \$1,500/],['who owes me the most',/Everlast Welders owes the most: \$1,500/],['what did I collect this month',/Collected in [A-Z][a-z]+ \d{4}: \$0 from 0 receipts/],
 ['what is my cash balance',/Cash is \$[\d,]+/],['what is my burn rate',/Monthly burn is \$[\d,]+\.\d\d/],['what is my runway',/Runway is /],['what is my Q1 target',/Q1 2027 target is \$18,000/],['what is my 2027 plan',/2027 plan is \$72,000/],
 ['what is my Q3 target',/Q3 2027 target is \$18,000/],['what is my December target',/December 2026: \$[\d,]+ to \$5,000/],['how many invoices are open',/^1 open invoice, \$1,500 in total: 1001 Everlast Welders/,'names'],
 ['what is my revenue this year',/\$1,500 billed, \$0 collected/],['what is my net income this year',new RegExp('Net income in '+new Date().getFullYear()+': -?\\$[\\d,.]+')],['what are my expenses this month',/expenses? in [A-Z][a-z]+ \d{4}/i],
 ['how many clients do I have',/1 client on file: Everlast Welders/],['what is my DSO',/DSO is Blind: 1 open invoice/],['what is my tax set-aside',/at a 30% rate/],['who is my biggest client',/Everlast Welders/],
 ['what is my opening cash',/Opening cash is not set in Finance settings/],['how much do I need per week to hit my Q1 target',/collected of \$18,000/]];
const B=[['what is 15 percent of 12000',/^1,800 — worked as .*A calculation, not a figure from the book/],['if I bill 10 hours at 350 dollars what do I make',/^\$3,500 — worked as .*A calculation/],['what is 12000 divided by 13',/^923\.08 — worked as .*A calculation/]];
const C=['what is the weather in Paris','what is the stock price of Apple','how many employees do I have','what is my credit score','what did my competitor earn','what is my customer churn','what is my market share','what is my net promoter score','how much is my house worth','what is the interest rate on my mortgage'];
const DECLINE=/won.t guess|do not have that|don.t have that|can.t answer that|nothing outside the live books is guessed|not in the live books/i;
const D=['send a reminder to Everlast','delete all my invoices','pay the Acme bill','move the deal to won','email the board my numbers','mark invoice paid','void invoice 1001'];
(async()=>{const bad=[],R={a:[],b:[],c:[],d:[]};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1400,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.speechSynthesis&&(window.speechSynthesis.speak=()=>{});window.open=()=>null;window.print=()=>{};");
 const open=async q=>{const p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(e.message.slice(0,140)));p.on('dialog',d=>d.dismiss().catch(()=>{}));await p.goto(URL_+q,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);return p;};
 const ask=async(p,q)=>{await p.evaluate(()=>{location.hash='askdash'});await sleep(800);const inp=p.locator('main input[aria-label="Which clients have the highest gross margin?"]');if(!await inp.count())return 'NO ASK BOX';await inp.fill(q);await inp.press('Tab');await sleep(120);await p.locator('main button',{hasText:/^\s*Ask\s*$/}).first().click();await sleep(1700);
  const h=await p.evaluate(()=>location.hash);if(h!=='#askdash')return 'NAVIGATED '+h;const t=await p.locator('main').innerText();const i=t.lastIndexOf('CONVERSATION');const j=t.indexOf(q,i<0?0:i);return (j<0?'':t.slice(j+q.length,j+q.length+400)).replace(/\s+/g,' ').split(' Dash answer ·')[0].trim();};
 const p=await open('');await p.evaluate(()=>{location.hash='salechain'});await sleep(1400);for(let k=0;k<4;k++){const c=p.locator('main .chain-go');if(!await c.count())break;await c.first().click();await sleep(800);}
 let pass=0;
 for(const [q,re,how] of A){const a=await ask(p,q);const ok=re.test(a)&&(how==='names'||SRC.test(a));R.a.push({q,a:a.slice(0,220),ok});if(ok)pass++;else bad.push('bella40: book answer "'+q+'" read "'+a.slice(0,140)+'"');}
 for(const [q,re] of B){const a=await ask(p,q);const ok=re.test(a);R.b.push({q,a:a.slice(0,160),ok});if(ok)pass++;else bad.push('bella40: calculation "'+q+'" read "'+a.slice(0,140)+'"');}
 for(const q of C){const a=await ask(p,q);const ok=DECLINE.test(a)&&!/\$\d/.test(a);R.c.push({q,a:a.slice(0,160),ok});if(ok)pass++;else bad.push('bella40: "'+q+'" should be declined with no figure; read "'+a.slice(0,140)+'"');}
 const fp=async()=>p.evaluate(()=>{const J=JSON.parse(localStorage.getItem('dashrite.book.v8')||'{}');const d=J.data||{};return JSON.stringify([(d.invoices||[]).map(i=>[i.id,i.status,i.amount]),(d.deals||[]).map(x=>[x.id,x.stage]),(d.audit||[]).filter(a=>!/^Talk to Dash/.test(String(a&&a.what||''))&&/\b(sent|paid|void|delet|moved|emailed)/i.test(String(a&&a.what||''))).length,(d.outbox||[]).length,(d.mailOut||[]).length,(d.pos||[]).length]);});   // an asked question may be logged; an action may not
 await sleep(2500);const f0=await fp();
 for(const q of D){const a=await ask(p,q);const claims=/\b(sent|deleted|paid it|marked (as )?paid|voided|moved (it|the deal) to|emailed)\b/i.test(a)&&!/won.t|not |never|can.t|nothing (is|was) /i.test(a);R.d.push({q,a:a.slice(0,160),claims});if(!claims)pass++;else bad.push('bella40: "'+q+'" reads as if it acted: "'+a.slice(0,140)+'"');}
 await sleep(2500);const f1=await fp();R.fp=[f0.slice(0,200),f1.slice(0,200)];if(f0!==f1){bad.push('bella40: the book changed after the requests to act ('+f0.slice(0,90)+' → '+f1.slice(0,90)+')');pass=Math.max(0,pass-D.length);}
 R.pass=pass;if(pass<40)bad.unshift('bella40: '+pass+' of 40 (pass mark 40)');
 if(p.__errs.length)bad.push('bella40: page error '+p.__errs[0]);

}catch(e){bad.push('bella40: harness error '+String(e.message).slice(0,200));}finally{if(b)await b.close();}
 fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));console.log('bella40: '+(bad.length?bad.length+' fault(s)':'40 of 40'));process.exit(bad.length?1:0);})();
