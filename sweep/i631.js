// Item 631 · One-to-ones in Dash Ascend: node sweep/i631.js <base-url>. Known answers on the sample company.
const {chromium}=require('playwright');const BASE=process.argv[2];const F=[];const bad=s=>F.push('i631: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
(async()=>{const b=await chromium.launch();
 for(const w of [1200,390]){
 const ctx=await b.newContext({viewport:{width:w,height:900}});await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(BASE+'app-ascend.html',{waitUntil:'load'});await p.waitForTimeout(600);await p.click('text=Open the sample company');await p.waitForTimeout(250);
 const main=()=>p.innerText('main');const as=async id=>{await p.selectOption('select[aria-label="View the sample as"]',id);await p.waitForTimeout(150)};
 const NM={oneones:'One-to-ones',home:'My week',pulse:'Pulse check-ins'};const go=async v=>{const b=p.locator('nav button:text-is("'+NM[v]+'")');if(!(await b.isVisible())){const m=p.locator('button:has-text("Menu")');if(await m.count())await m.first().click();await p.waitForTimeout(100)}await b.click();await p.waitForTimeout(200)};
 try{
  await as('p2');await go('oneones');let t=await main();
  if((await p.textContent('#pageTitle')).trim()!=='One-to-ones')bad(w+': no One-to-ones screen');
  if(!t.includes('Open actions carried in')||!t.includes('Ask the admin for a second weekend opener'))bad(w+': the open action is not carried into the next one-to-one');
  if(!t.includes('8 of 10'))bad(w+': the earlier score is not shown');
  await p.click('summary:has-text("Question bank")');await p.click('button:has-text("What is a recent win I may have missed?")');
  const ag=await p.inputValue('textarea[aria-label="Agenda items, one a line"]');if(!ag.includes('recent win'))bad(w+': a bank question does not reach the agenda');
  await p.click('button:has-text("Open the one-to-one")');await p.waitForTimeout(250);t=await main();
  if(!t.includes('Last time\u2019s actions: Ask the admin'))bad(w+': the opened one-to-one does not start with last time\u2019s actions');
  const det=await p.$$('summary:has-text("Close it")');await det[0].click();
  await p.click('button:has-text("Close the one-to-one")');await p.waitForTimeout(150);if(!(await main()).includes('Add notes or at least one action'))bad(w+': closing with nothing is not refused');
  await p.fill('input[aria-label="Action"]','Send the rota to the team');await p.click('button:has-text("Add the action")');await p.waitForTimeout(80);
  if(!(await main()).includes('needs words and a due date'))bad(w+': an action with no date is accepted');
  await p.fill('input[aria-label="Action due date"]','2030-01-10');await p.click('button:has-text("Add the action")');await p.waitForTimeout(80);
  for(let k=0;k<3;k++)await p.locator('main input[type=checkbox]').nth(k).check();
  t=await main();if(!t.includes('3 of 10. Book the next one now'))bad(w+': the live score or its band is wrong');
  await p.selectOption('select[aria-label="Their share of the talking"]','Under half');
  await p.click('button:has-text("Close the one-to-one")');await p.waitForTimeout(300);t=await main();
  if(!t.includes('One-to-one closed: 3 of 10'))bad(w+': closing does not report the score');
  if(!t.includes('Send the rota to the team'))bad(w+': the new action is not listed');
  await go('home');t=await main();if(!t.includes('Book the next one-to-one with'))bad(w+': Needs you does not ask for the next date');
  await go('pulse');t=await main();if(!t.includes('Open One-to-ones'))bad(w+': Pulse does not point to One-to-ones');
  await as('p3');await go('oneones');t=await main();if(!t.includes('Your manager closes it'))bad(w+': the employee is offered the close form');
  if(w===390){const sw=await p.evaluate('document.documentElement.scrollWidth');if(sw>392)bad('scrolls sideways at 390 ('+sw+')')}
 }catch(e){bad(w+': run stopped: '+String(e.message).slice(0,200))}
 if(errs.length)bad(w+': page errors '+errs.slice(0,3).join(' | '));await ctx.close()}
 await b.close();F.forEach(x=>console.log(x));console.log('i631: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
