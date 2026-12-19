// Item 632 · RACI and Succession in Dash Ascend: node sweep/i632.js <base-url>. Known answers on the sample company.
const {chromium}=require('playwright');const BASE=process.argv[2];const F=[];const bad=s=>F.push('i632: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
(async()=>{const b=await chromium.launch();
 for(const w of [1200,390]){
 const ctx=await b.newContext({viewport:{width:w,height:900}});await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+'app-ascend.html',{waitUntil:'load'});await p.waitForTimeout(600);await p.click('text=Open the sample company');await p.waitForTimeout(250);
 const main=()=>p.innerText('main');const as=async id=>{await p.selectOption('select[aria-label="View the sample as"]',id);await p.waitForTimeout(150)};
 const go=async n=>{const bt=p.locator('nav button:text-is("'+n+'")');if(!(await bt.isVisible())){const m=p.locator('button:has-text("Menu")');if(await m.count())await m.first().click();await p.waitForTimeout(100)}await bt.click();await p.waitForTimeout(200)};
 try{
  await as('p1');await go('Project roles (RACI)');let t=await main();
  if(!t.includes('Plan the move day: no one is Accountable'))bad(w+': a line with no Accountable is not named');
  await p.selectOption('select[aria-label="Plan the move day: Sample admin"]','A');await p.click('button:has-text("Save the roles")');await p.waitForTimeout(250);t=await main();
  if(!t.includes('every line has one A and at least one R'))bad(w+': fixing the line does not clear the check');
  await p.selectOption('select[aria-label="Plan the move day: Sample employee A"]','A');await p.click('button:has-text("Save the roles")');await p.waitForTimeout(250);t=await main();
  if(!t.includes('2 people are Accountable'))bad(w+': two Accountable on one line is not named');
  await go('My week');t=await main();if(!t.includes('Finish the roles on Spring office move'))bad(w+': Needs you does not name the RACI gap');
  await go('Succession');t=await main();
  for(const k of ['Stalled readiness: Sample employee A: Ready in 1 to 2 years two rounds running','Interest not confirmed: Sample employee A','No outside candidate','Thin evidence: Sample employee A: no second view','stated depth 1, realistic 0'])if(!t.includes(k))bad(w+': succession does not read "'+k+'"');
  await p.click('summary:has-text("Add or update a candidate")');await p.fill('input[aria-label="Or a name from outside"]','Pat Outside');await p.selectOption('select[aria-label="Readiness"]','Ready now');await p.click('button:has-text("Save the candidate")');await p.waitForTimeout(200);
  if(!(await main()).includes('Ready now needs evidence beyond the nomination'))bad(w+': Ready now with no evidence is accepted');if(!(await p.isVisible('input[aria-label="Evidence beyond the nomination"]'))){await p.click('summary:has-text("Add or update a candidate")');await p.waitForTimeout(80)}
  await p.fill('input[aria-label="Evidence beyond the nomination"]','Led a regional branch for two years');await p.selectOption('select[aria-label="Second view from"]','p1');await p.selectOption('select[aria-label="Interest"]','Confirmed');await p.click('button:has-text("Save the candidate")');await p.waitForTimeout(250);t=await main();
  if(t.includes('No outside candidate: No outside or less-obvious'))bad(w+': an outside candidate does not clear the outside test');
  if(!t.includes('stated depth 2, realistic 1'))bad(w+': depth after the outside candidate is wrong');
  if(w===390){const sw=await p.evaluate('document.documentElement.scrollWidth');if(sw>392)bad('scrolls sideways at 390 ('+sw+')')}
  await as('p3');const nv=await p.$$eval('nav button',e=>e.map(x=>x.textContent));if(nv.includes('Succession')||nv.includes('Project roles (RACI)'))bad(w+': an employee sees Succession or RACI');
 }catch(e){bad(w+': run stopped: '+String(e.message).slice(0,200))}
 if(errs.length)bad(w+': page errors '+errs.slice(0,3).join(' | '));await ctx.close()}
 await b.close();F.forEach(x=>console.log(x));console.log('i632: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
