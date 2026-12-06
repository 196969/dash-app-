// Item 553 Pass 9 · node sweep/demo.js <index-url> <out.json>
// The demo book, by known answer. From a customer book's set-up card, "Try the demo book" opens Harbor Lane Supply (demo), a company that
// does not exist, in its own store. Its twelve sample entries post through Dash's own journal writer, so the known answer is exact:
// cash $45,615 (25,000 opening + 25,000 fees − 4,385 costs), net $20,615, and the trial balance ties. It survives a reload, says on screen
// that it is a demo, and leaves the firm book and every customer company's store untouched.
const {chromium}=require('playwright');const fs=require('fs');
const URL_=process.argv[2];const OUT=process.argv[3]||'demo.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:900}});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
const base=URL_.replace(/#.*$/,'');await p.goto(base+'?book=customer#qbxhome',{timeout:120000});await sleep(5000);
const before=await p.evaluate(()=>({cust:localStorage.getItem('dashbooks.customer.v1'),firm:localStorage.getItem('dashrite.book.v8')}));
if(!await p.locator('button.cust-demo').count())throw new Error('no "Try the demo book" on the customer set-up card');
await p.locator('button.cust-demo').click();await sleep(6000);R.url=await p.evaluate(()=>location.search);
const read=async()=>{const t=await p.locator('main').innerText();const m=t.match(/Cash \$([\d,]+) · net \$([\d,]+) · trial balance \$([\d,.]+) (ties|is out[^\n]*)/);return {co:/Harbor Lane Supply \(demo\)/.test(t),line:m?m[0]:null,cash:m&&m[1],net:m&&m[2],tie:m&&m[4]};};
R.first=await read();const ok=r=>r.co&&r.cash==='45,615'&&r.net==='20,615'&&r.tie==='ties';
if(!ok(R.first))bad.push('demo: the demo book reads '+JSON.stringify(R.first)+', wanted Harbor Lane Supply, cash 45,615, net 20,615, trial balance ties');
R.ribbon=await p.locator('#dash-demo').innerText().catch(()=>'');if(!/Demo book/.test(R.ribbon)||!/does not exist/.test(R.ribbon))bad.push('demo: the demo book does not say on screen that it is a demo');
R.stores=await p.evaluate(()=>({demo:!!localStorage.getItem('dashbooks.demo.v1'),cust:localStorage.getItem('dashbooks.customer.v1'),firm:localStorage.getItem('dashrite.book.v8')}));
if(!R.stores.demo)bad.push('demo: the demo book is not in its own store');
if(R.stores.cust!==before.cust||R.stores.firm!==before.firm||/Harbor Lane/.test(String(R.stores.cust)+String(R.stores.firm)))bad.push('demo: opening the demo changed another book\'s store');
await p.reload();await sleep(5000);R.reload=await read();if(!ok(R.reload))bad.push('demo: after a reload the demo book reads '+JSON.stringify(R.reload));
R.journal=await p.evaluate(()=>{try{const j=JSON.parse(localStorage.getItem('dashbooks.demo.v1'));const d=j.data||j;return ((d.bkkp||{}).journal||[]).filter(e=>e.src==='demo').length;}catch(e){return -1;}});
if(R.journal!==12)bad.push('demo: '+R.journal+' demo entries in the journal, wanted 12');
if(errs.length)bad.push('demo: page errors '+JSON.stringify(errs.slice(0,2)));
}catch(e){bad.push('demo: run failed '+String(e.message||e).split('\n')[0].slice(0,200));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));bad.forEach(x=>console.log(x));
console.log('demo: '+(bad.length?bad.length+' fault(s)':'the demo book opens in its own store, reads cash $45,615, net $20,615 and a tied trial balance through Dash\'s own journal, survives a reload, says it is a demo, and leaves every other book untouched'));process.exit(bad.length?1:0);})();
