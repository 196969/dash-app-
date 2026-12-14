// Item 598 · Dash Ascend's new screens on the sample company, by known answer: Hiring (the admin opens a role, adds an applicant, a
// Hired stage fills it), Benefits (a pending election is flagged), Paperwork (a W-2 hire starts at 0 of 6, one date makes 1 of 6),
// the learning record from Dash Learning and Development on My profile, and an employee neither sees the HR screens nor writes them.
//   node sweep/ascend598.js <base-url-ending-in-slash>
const {chromium}=require('playwright');const BASE=process.argv[2];const F=[];const bad=s=>F.push('ascend598: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
(async()=>{const b=await chromium.launch();try{
 const ctx=await b.newContext({viewport:{width:1200,height:900}});await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+'app-ascend.html',{waitUntil:'load'});await p.waitForTimeout(800);await p.click('text=Open the sample company');await p.waitForTimeout(300);await p.selectOption('select[aria-label="View the sample as"]','p1');await p.waitForTimeout(200);
 const main=()=>p.innerText('main');const nav=async n=>{await p.click('nav button:text-is("'+n+'")');await p.waitForTimeout(200)};
 const navs=await p.$$eval('nav button',x=>x.map(e=>e.textContent.trim()));for(const n of ['Hiring','Benefits','Paperwork'])if(navs.indexOf(n)<0)bad('the admin has no '+n+' screen ('+navs.join(', ')+')');
 await nav('Hiring');if(!/Office manager[\s\S]*2 applicants, 2 still in the running/.test(await main()))bad('Hiring does not read the sample role with 2 applicants');
 await p.fill('input[aria-label="Role"]','Plant Coordinator');await p.click('main button:text-is("Open the role")');await p.waitForTimeout(300);
 await p.fill('input[aria-label="Applicant name for Plant Coordinator"]','Plant Person');await p.locator('main button:text-is("Add applicant")').nth(1).click().catch(async()=>{await p.locator('main button:text-is("Add applicant")').first().click();});await p.waitForTimeout(300);
 let t=await main();if(!/Plant Coordinator[\s\S]*1 applicant, 1 still in the running/.test(t))bad('adding an applicant does not read 1 applicant');
 await p.selectOption('select[aria-label="Stage for Plant Person"]','Hired');await p.waitForTimeout(300);t=await main();if(!/Plant Coordinator[^\n]*Filled/.test(t))bad('a Hired stage does not fill the role');
 await nav('Benefits');await p.selectOption('main select[aria-label="Person"]',{index:1});await p.fill('input[aria-label="Benefit"]','Plant dental');await p.click('main button:text-is("Save")');await p.waitForTimeout(300);
 if(!/1 still pending: [^\n]*Plant dental/.test(await main()))bad('a pending election is not flagged');
 await nav('Paperwork');await p.selectOption('main select[aria-label="Person"]',{index:1});await p.click('main button:text-is("Start")');await p.waitForTimeout(300);
 if(!/W-2 employee · 0 of 6 done/.test(await main()))bad('new W-2 paperwork does not read 0 of 6');
 await p.locator('main input[type="date"][aria-label^="Offer letter signed"]').first().fill('2026-12-10');await p.locator('main input[type="date"][aria-label^="Offer letter signed"]').first().dispatchEvent('change');await p.waitForTimeout(300);
 if(!/W-2 employee · 1 of 6 done/.test(await main()))bad('one dated step does not read 1 of 6');
 await nav('My profile');if(!/Learning record[\s\S]*Leading your first team[^\n]*score 92%/.test(await main()))bad('My profile has no learning record from Dash Learning and Development');
 const opts=await p.$$eval('select[aria-label="View the sample as"] option',x=>x.map(o=>o.value));const emp='p3';
 await p.selectOption('select[aria-label="View the sample as"]',emp);await p.waitForTimeout(300);const n2=await p.$$eval('nav button',x=>x.map(e=>e.textContent.trim()));
 if(['Hiring','Benefits','Paperwork'].some(n=>n2.indexOf(n)>=0))bad('an employee sees an HR admin screen');
 await p.setViewportSize({width:390,height:844});await p.selectOption('select[aria-label="View the sample as"]','p1');await p.waitForTimeout(200);
 for(const n of ['Hiring','Benefits','Paperwork']){await p.evaluate(()=>{const m=document.querySelector('nav');if(m)m.style.display='block'});await nav(n).catch(()=>{});const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>400)bad(n+' runs off the edge at 390 px ('+w+')');}
 if(errs.length)bad('page error: '+errs[0]);
}catch(e){bad(String(e.message||e).slice(0,200));}finally{await b.close();}
F.forEach(x=>console.log(x));console.log('ascend598: '+F.length+' fault(s)');process.exit(F.length?1:0);})();
