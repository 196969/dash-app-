// Item 634 · Dash Publishing market gaps: node sweep/i634.js <base-url>. Known answers on the sample house.
const {chromium}=require('playwright');const fs=require('fs');const BASE=process.argv[2];const F=[];const bad=s=>F.push('i634: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
(async()=>{const b=await chromium.launch();
 for(const w of [1280,390]){
 const ctx=await b.newContext({viewport:{width:w,height:900},acceptDownloads:true});await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+'app-publishing.html',{waitUntil:'load'});await p.waitForTimeout(600);await p.click('text=Open the sample house');await p.waitForTimeout(300);
 const main=()=>p.innerText('main');
 const go=async n=>{const bt=p.locator('nav button:text-is("'+n+'")');if(!(await bt.isVisible())){const m=p.locator('button:has-text("Menu")');if(await m.count())await m.first().click();await p.waitForTimeout(100)}await bt.click();await p.waitForTimeout(250)};
 const sw=async tag=>{if(w===390){const x=await p.evaluate('document.documentElement.scrollWidth');if(x>392)bad('390: sideways scroll on '+tag+' ('+x+')')}};
 try{
  await go('Royalties');let t=await main();if(!t.includes('Import a sales report'))bad(w+': no import card');if(!t.includes('Series read-through'))bad(w+': no read-through');await sw('royalties');
  // a line in pounds
  await p.selectOption('select[aria-label="Currency"]','GBP');await p.fill('main input[aria-label="Units"]','10');await p.fill('main input[aria-label="Royalty received ($)"]','100');await p.click('button:has-text("Add the line")');await p.waitForTimeout(200);
  if(!(await main()).includes('Give the exchange rate'))bad(w+': a pound line with no rate is accepted');
  await p.selectOption('select[aria-label="Currency"]','GBP');await p.fill('main input[aria-label="Units"]','10');await p.fill('main input[aria-label="Royalty received ($)"]','100');await p.fill('input[aria-label="US dollars per 1 unit of the currency"]','1.25');await p.click('button:has-text("Add the line")');await p.waitForTimeout(250);
  if(!(await main()).includes('$125.00 in US dollars'))bad(w+': the pound line is not turned into $125.00');
  // import a CSV
  fs.writeFileSync('/tmp/kdp-i634.csv','Royalty Date,Title,ASIN/ISBN,Marketplace,Net Units Sold,Royalty,Currency\n2026-11-03,"The Sample Guide, Book One",,Amazon.com,4,10.50,USD\n2026-11-09,"The Sample Guide, Book One",,Amazon.co.uk,2,5.00,GBP\n2026-11-10,Unknown Book,,Amazon.com,1,2.00,USD\n');
  await p.setInputFiles('input[aria-label="Report file"]','/tmp/kdp-i634.csv');await p.waitForTimeout(300);await p.click('button:has-text("Preview")');await p.waitForTimeout(250);t=await main();
  if(!t.includes('1 row did not match'))bad(w+': the unmatched row is not counted');
  await p.click('button:has-text("Add 2 lines")');await p.waitForTimeout(250);if(!(await main()).includes('Give the exchange rate for GBP'))bad(w+': import without the GBP rate is accepted');
  await p.fill('input[aria-label="US dollars per 1 GBP"]','1.3');await p.click('button:has-text("Add 2 lines")');await p.waitForTimeout(300);if(!(await main()).includes('2 royalty lines added from the report'))bad(w+': the import does not add 2 lines');
  // rates by format on the title
  await go('Titles');await p.click('main a:has-text("The Sample Guide, Book One"), main button:has-text("The Sample Guide, Book One")');await p.waitForTimeout(300);t=await main();
  for(const k of ['Formats and editions','Author’s rates by format','Store listing (metadata)','Budget and break-even','Author copies in stock'])if(!t.includes(k))bad(w+': title page lacks '+k);await sw('title');
  await p.fill('input[aria-label="Page reads rate (%)"]','40');await p.click('button:has-text("Save the rates")');await p.waitForTimeout(250);
  // statement: advance 500, reserve 10%
  await go('Author statements');t=await main();for(const k of ['Balance brought forward','Applied to the advance','Reserve held (10%)','Balance due to the author'])if(!t.includes(k))bad(w+': statement lacks '+k);await sw('statements');
  await go('Author payments');t=await main();if(!t.includes('Not on file')&&!t.includes('Asked'))bad(w+': W-9 status missing');if(!t.includes('1099-MISC, box 2'))bad(w+': the 1099 flag is missing for $50 paid');
  await go('Contracts');t=await main();if(!t.includes('World English'))bad(w+': the contract is not listed');
  await go('Today');t=await main();if(!t.includes('Get a W-9 from Sample author A'))bad(w+': Today does not ask for the W-9');
  await go('Costs & profit');t=await main();if(t.includes('Author royalties paid'))bad(w+': an author payment shows as a cost');
  await go('Settings & export');const [dl]=await Promise.all([p.waitForEvent('download'),p.click('button:has-text("Download the monthly summary")')]);const csv=fs.readFileSync(await dl.path(),'utf8');if(!csv.includes('Royalty income')||!csv.includes('Author royalties paid'))bad(w+': the accountant summary lacks income or payments');
 }catch(e){bad(w+': run stopped: '+String(e.message).slice(0,220))}
 if(errs.length)bad(w+': page errors '+errs.slice(0,3).join(' | '));await ctx.close()}
 await b.close();F.forEach(x=>console.log(x));console.log('i634: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
