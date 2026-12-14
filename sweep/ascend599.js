// Item 599 · Dash Ascend's people screens on the sample company, by known answer: the admin sees all twelve new screens; Skill-will reads
// Excite for high skill and low will and the employee sees their own placement on My development; an exit interview is hidden from the
// manager; a dry promotion with no pay-revisit date is flagged; scorecards add to 20 of 25; People reports read the headcount; an
// employee cannot open the manager screens; nothing runs off the edge at 390 px.
//   node sweep/ascend599.js <base-url-ending-in-slash>
const {chromium}=require('playwright');const BASE=process.argv[2];const F=[];const bad=s=>F.push('ascend599: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
const NEW=['Onboarding','Manager’s 30-60-90','Annual reviews','Improvement plans','Skill-will','Stay interviews','Promotions','Exit interviews','Applicant scorecards','People reports','Leader library','My development'];
(async()=>{const b=await chromium.launch();try{
 const ctx=await b.newContext({viewport:{width:1200,height:900}});await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+'app-ascend.html',{waitUntil:'load'});await p.waitForTimeout(800);await p.click('text=Open the sample company');await p.waitForTimeout(300);await p.selectOption('select[aria-label="View the sample as"]','p1');await p.waitForTimeout(300);
 const main=()=>p.innerText('main');const nav=async n=>{await p.click('nav button:text-is("'+n+'")');await p.waitForTimeout(200)};
 const navs=await p.$$eval('nav button',x=>x.map(e=>e.textContent.trim()));for(const n of NEW)if(navs.indexOf(n)<0)bad('the admin has no '+n+' screen');
 for(const n of NEW){errs.length=0;await nav(n);if(errs.length)bad(n+' page error '+errs[0]);}
 await nav('Skill-will');await p.selectOption('main select[aria-label="Person"]','p3');await p.selectOption('main select[aria-label="Skill"]','High');await p.selectOption('main select[aria-label="Will"]','Low');await p.fill('main input[aria-label="Your approach"]','Plant approach');await p.click('main button:text-is("Place the person")');await p.waitForTimeout(300);
 let t=await main();if(!/Placements: Excite 1/.test(t))bad('high skill and low will do not read Excite');if(!/Not yet shown to the person/.test(t))bad('an unshared placement is not flagged');
 await nav('Exit interviews');await p.selectOption('main select[aria-label="Person"]','p4');await p.fill('main input[aria-label="Held on"]','2026-12-10');await p.selectOption('main select[aria-label="Main reason for leaving"]','Manager');await p.click('main button:text-is("Log the interview")');await p.waitForTimeout(300);
 if(!/Reasons for leaving \(totals\): Manager 1/.test(await main()))bad('an exit interview does not read in the totals');
 await nav('Promotions');await p.selectOption('main select[aria-label="Person"]','p3');await p.selectOption('main select[aria-label="Type"]','Dry');await p.fill('main input[aria-label="To role"]','Plant Lead');await p.click('main button:text-is("Record the promotion")');await p.waitForTimeout(300);
 if(!/No pay revisit date/.test(await main()))bad('a dry promotion with no pay revisit date is not flagged');
 await nav('Applicant scorecards');await p.selectOption('main select[aria-label="Role"]',{index:1});await p.fill('main input[aria-label="Applicant"]','Plant Applicant');for(const l of ['Skills and qualifications','Experience','Competencies','Team fit, by described behaviors','Growth potential'])await p.selectOption('main select[aria-label="'+l+'"]','4');await p.click('main button:text-is("Score the applicant")');await p.waitForTimeout(300);
 if(!/score 20 of 25/.test(await main()))bad('a 4-4-4-4-4 scorecard does not read 20 of 25');
 await nav('People reports');if(!/Headcount · \d+ active people/.test(await main()))bad('People reports do not read the headcount');
 await p.selectOption('select[aria-label="View the sample as"]','p2');await p.waitForTimeout(300);await nav('Exit interviews').catch(()=>{});const n2=await p.$$eval('nav button',x=>x.map(e=>e.textContent.trim()));if(n2.indexOf('Exit interviews')>=0)bad('a manager sees Exit interviews');
 await p.selectOption('select[aria-label="View the sample as"]','p3');await p.waitForTimeout(300);const n3=await p.$$eval('nav button',x=>x.map(e=>e.textContent.trim()));
 for(const n of ['Skill-will','Improvement plans','Promotions','Exit interviews','People reports'])if(n3.indexOf(n)>=0)bad('an employee sees '+n);
 await nav('My development');if(!/My skill-will placement[\s\S]*Excite/.test(await main()))bad('the employee does not see their own skill-will placement');
 await p.setViewportSize({width:390,height:844});await p.selectOption('select[aria-label="View the sample as"]','p1');await p.waitForTimeout(200);
 for(const n of NEW){await p.evaluate(()=>{const m=document.querySelector('nav');if(m)m.style.display='block'});await nav(n).catch(()=>{});const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>400)bad(n+' runs off the edge at 390 px ('+w+')');}
 if(errs.length)bad('page error: '+errs[0]);
}catch(e){bad(String(e.message||e).slice(0,200));}finally{await b.close();}
F.forEach(x=>console.log(x));console.log('ascend599: '+F.length+' fault(s)');process.exit(F.length?1:0);})();
