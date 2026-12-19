// Item 633 · Dash Ascend market gaps: node sweep/i633.js <base-url>. Known answers on the sample company.
const {chromium}=require('playwright');const BASE=process.argv[2];const F=[];const bad=s=>F.push('i633: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
(async()=>{const b=await chromium.launch();
 for(const w of [1200,390]){
 const ctx=await b.newContext({viewport:{width:w,height:900}});await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+'app-ascend.html',{waitUntil:'load'});await p.waitForTimeout(600);await p.click('text=Open the sample company');await p.waitForTimeout(250);
 const main=()=>p.innerText('main');const as=async id=>{await p.selectOption('select[aria-label="View the sample as"]',id);await p.waitForTimeout(150)};
 const go=async n=>{const bt=p.locator('nav button:text-is("'+n+'")');if(!(await bt.isVisible())){const m=p.locator('button:has-text("Menu")');if(await m.count())await m.first().click();await p.waitForTimeout(100)}await bt.click();await p.waitForTimeout(200)};
 const sw=async tag=>{if(w===390){const x=await p.evaluate('document.documentElement.scrollWidth');if(x>392)bad('390: sideways scroll on '+tag+' ('+x+')')}};
 try{
  await as('p1');await go('Talent & readiness');let t=await main();if(!t.includes('Performance and potential')||!t.includes('Future leader'))bad(w+': no performance-and-potential grid');await sw('talent');
  await go('Role ladders');t=await main();for(const k of ['Starter','Skilled','Advanced','Leading'])if(!t.includes(k))bad(w+': role ladders lack '+k);await sw('ladders');
  await go('Team survey');await p.waitForTimeout(300);t=await main();if(!t.includes('Heat map by team'))bad(w+': no survey heat map');await sw('survey');
  await go('Stay interviews');await p.selectOption('select[aria-label="Person"]','p3');await p.fill('input[aria-label="Held on"]','2026-12-10');await p.selectOption('select[aria-label="Main reason they stay"]','Manager');await p.selectOption('select[aria-label="Flight risk"]','Low');await p.click('main button:has-text("Log the interview")');await p.waitForTimeout(250);
  await p.click('summary:has-text("Edit this line")');await p.selectOption('select[aria-label="Edit Flight risk"]','High');await p.click('button:has-text("Save the change")');await p.waitForTimeout(250);t=await main();if(!t.includes('risk High'))bad(w+': editing a saved line does not change it');
  await as('p2');await go('Reviews & plans');await p.selectOption('select[aria-label="Review input about"]','p3');await p.selectOption('select[aria-label="Peer 1"]','p4');await p.click('button:has-text("Ask for input")');await p.waitForTimeout(250);t=await main();
  if(!t.includes('Asked 1 peer for input on Sample employee A'))bad(w+': peer input request not sent');if(!t.includes('0 of 1'))bad(w+': the tracker does not show 0 of 1 peer input');
  await as('p4');await go('Feedback');await p.fill('textarea[aria-label="Feedback for Sample manager"]','Calm under pressure; could delegate more');await p.click('button:has-text("Send to Sample manager")');await p.waitForTimeout(200);
  await as('p2');await go('Reviews & plans');t=await main();if(!t.includes('Peer input received')||!t.includes('Calm under pressure'))bad(w+': peer answer not shown to the manager');if(!t.includes('1 of 1'))bad(w+': tracker does not read 1 of 1');
  await p.selectOption('select[aria-label="Person"] >> nth=0','p3').catch(()=>{});await p.selectOption('select[aria-label="Overall rating"]','4');await p.fill('textarea[aria-label="Evidence"]','Ran the weekend desk');await p.selectOption('select[aria-label="Level now"]','Skilled');await p.selectOption('select[aria-label="Level next"]','Advanced');await p.click('button:has-text("Save manager review")');await p.waitForTimeout(250);
  const sh=p.locator('button:has-text("Share with Sample employee A")');if(await sh.count()){await sh.first().click();await p.waitForTimeout(250)}else bad(w+': no share button for the new review');
  await as('p3');await go('My week');t=await main();if(!t.includes('Sign your review'))bad(w+': Needs you does not ask to sign');
  await go('Reviews & plans');await p.click('button:has-text("Sign: I have read it")');await p.waitForTimeout(250);t=await main();if(!t.includes('Signed '))bad(w+': signing does not record');
  await go('Role ladders');t=await main();if(!t.includes('Level now: Skilled'))bad(w+': the person does not see their level');
 }catch(e){bad(w+': run stopped: '+String(e.message).slice(0,220))}
 if(errs.length)bad(w+': page errors '+errs.slice(0,3).join(' | '));await ctx.close()}
 await b.close();F.forEach(x=>console.log(x));console.log('i633: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
