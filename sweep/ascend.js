// Item 574 · Dash Ascend, the standalone with its own sign-in. Known answers on the sample company and on a stand-in for the sign-in
// library (the real access rules are proved in dash-api supabase/test_004.sh against Postgres).
//   node sweep/ascend.js <base-url-ending-in-slash>
// Prints one line per fault, each starting "ascend: ", then "ascend: N fault(s)". Exit 1 on any fault.
const {chromium}=require('playwright');
const BASE=process.argv[2];const F=[];const bad=s=>F.push('ascend: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
const ON={ok:true,accounts:{enabled:true,supabaseUrl:'https://x.supabase.co',supabaseAnonKey:'anon'},billing:{enabled:false},products:{}};
const FAKE=`window.__calls=[];window.supabase={createClient:function(){var DB={ascend_operators:[],ascend_companies:[{id:'c1',name:'Acme Staffing',package:'full',active:true,support_access:false}],ascend_people:[{id:'p1',company_id:'c1',user_id:'u1',email:'admin@acme.test',name:'Ann Admin',access:'admin',active:true,manager_id:null},{id:'p2',company_id:'c1',user_id:null,email:'e@acme.test',name:'Eve',access:'employee',active:true,manager_id:'p1'}],ascend_items:[],ascend_log:[]};
function q(t){var rows=DB[t]||[],op='select';var b={select:function(){return b},eq:function(){return b},order:function(){return b},limit:function(){return b},insert:function(x){op='insert';window.__calls.push(['insert',t,x]);return b},update:function(x){op='update';window.__calls.push(['update',t,x]);return b},then:function(r,j){return Promise.resolve({data:op==='select'?rows:(op==='update'?[{id:'x'}]:null),error:null}).then(r,j)}};return b}
return {auth:{getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'admin@acme.test'}}}})},signOut:function(){return Promise.resolve()},signInWithOtp:function(){return Promise.resolve({})}},from:q,rpc:function(n,a){window.__calls.push(['rpc',n,a]);return Promise.resolve({data:n==='ascend_claim'?0:n==='ascend_survey_results'?[{answers:2,invited:2,held:true}]:true,error:null})}}}};`;
(async()=>{const b=await chromium.launch();
 async function page(cfg){const ctx=await b.newContext({viewport:{width:1200,height:900},acceptDownloads:true});
  await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:cfg,headers:{'access-control-allow-origin':'*'}}));
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:FAKE,contentType:'application/javascript'}));
  const p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  await p.goto(BASE+'app-ascend.html',{waitUntil:'load'});await p.waitForTimeout(700);return p}
 const main=p=>p.innerText('main');const nav=async(p,n)=>{await p.click('nav button:text-is("'+n+'")');await p.waitForTimeout(120)};
 const as=async(p,id)=>{await p.selectOption('select[aria-label="View the sample as"]',id);await p.waitForTimeout(150)};
 try{
  // 1 · accounts off: the page says so and offers the sample
  let p=await page(OFF);
  if(!(await main(p)).includes('Sign-in is not switched on yet'))bad('with accounts off the page does not say sign-in is off');if((await p.textContent('#pageTitle')).trim()!=='Sign in')bad('the sign-in page is not titled Sign in');
  await p.click('text=Open the sample company');await p.waitForTimeout(250);
  // 2 · who reads the unshared manager review of employee B (sample p4): the admin yes, employee B no, employee A no
  for(const [id,who,want] of [['p1','the admin',true],['p4','employee B',false],['p3','employee A',false]]){await as(p,id);await nav(p,'Reviews & plans');
   const has=(await main(p)).includes('Rated 3 of 5');if(has!==want)bad(who+(want?' cannot read':' reads')+' the unshared manager review of employee B')}
  // 3 · each role's sections
  await as(p,'p3');let navs=await p.$$eval('nav button',e=>e.map(x=>x.textContent));if(navs.includes('People & settings'))bad('an employee sees People & settings');
  await as(p,'p2');navs=await p.$$eval('nav button',e=>e.map(x=>x.textContent));if(!navs.includes('My team'))bad('a manager has no My team');
  for(const n of navs){await nav(p,n)}
  // 4 · the manager marks a one-on-one held, writes a review, shares it; employee A then reads it
  await nav(p,'Pulse check-ins');const mh=p.locator('button:has-text("Mark held with Sample employee A")');
  if(await mh.count()!==1)bad('the manager has no Mark held button for employee A');else{await mh.click();await p.waitForTimeout(150);if(!(await main(p)).includes('Marked as held.'))bad('Mark held did not save')}
  await nav(p,'Reviews & plans');await p.selectOption('select[aria-label="Person"] >> nth=0','p3');await p.selectOption('select[aria-label="Overall rating"]','4');
  await p.fill('textarea[aria-label="Evidence"]','Thirty submittals six weeks running');await p.click('button:has-text("Save manager review")');await p.waitForTimeout(150);
  await p.click('button:has-text("Share with Sample employee A")');await p.waitForTimeout(150);
  await as(p,'p3');await nav(p,'Reviews & plans');if(!(await main(p)).includes('Rated 4 of 5'))bad('employee A cannot read the review once shared');
  // 5 · one survey answer a round; results held under five
  await nav(p,'Team survey');await p.click('button:has-text("Send my answers")');await p.waitForTimeout(150);await p.click('button:has-text("Send my answers")');await p.waitForTimeout(150);
  if(!(await main(p)).includes('already answered'))bad('a second survey answer in the same round is not refused');
  // 6 · admin guards: a loop and the last admin
  await as(p,'p1');await nav(p,'People & settings');await p.selectOption('select[aria-label="Manager for Sample admin"]','p3');await p.waitForTimeout(150);
  if(!(await main(p)).includes('loop'))bad('a reporting line that loops is not refused');
  await p.selectOption('select[aria-label="Access for Sample admin"]','employee');await p.waitForTimeout(150);
  if(!(await main(p)).includes('at least one admin'))bad('the last admin can be demoted');
  // Item 575 · readiness stays between managers and the admin; profile, goal status, many people at once, the company name guard
  await as(p,'p3');for(const n of await p.$$eval('nav button',e=>e.map(x=>x.textContent))){await nav(p,n);if((await main(p)).includes('Could lead the weekend desk'))bad('employee A reads the readiness call about them on '+n)}
  await as(p,'p2');await nav(p,'Talent & readiness');if(!(await main(p)).includes('Ready soon'))bad('the manager cannot read the readiness they set');
  await nav(p,'My profile');await p.fill('input[aria-label="Your title"]','Branch Director');await p.click('button:has-text("Save my profile")');await p.waitForTimeout(150);
  if(!(await p.innerText('header')).includes('Sample manager')||!(await main(p)).includes('Profile saved.'))bad('a profile edit did not save');
  await nav(p,'Goals');await p.selectOption('select[aria-label="Status for Fort Lauderdale branch: 12 new client accounts"]','Off track');await p.click('button:has-text("Save Fort Lauderdale branch: 12 new client accounts")');await p.waitForTimeout(150);
  if(!(await main(p)).includes('Off track'))bad('a goal status did not save');
  await as(p,'p1');await nav(p,'People & settings');await p.fill('textarea[aria-label="People to add"]','Pat Lee, pat@sample.test, Recruiter, Tampa, manager@sample.test, employee\nnot a person');await p.click('button:has-text("Add these people")');await p.waitForTimeout(400);
  const im=await main(p);if(!im.includes('1 added')||!im.includes('lines 2 skipped'))bad('adding many people did not report 1 added and line 2 skipped');
  await nav(p,'My team');if(!/Pat Lee[\s\S]*Sample manager/.test(await main(p)))bad('an imported person did not take the manager named on their line');
  await nav(p,'Scorecard');const sc=await main(p);if(!sc.includes('By location')||!sc.includes('Tampa'))bad('the scorecard has no location view');if(!/Manager Effectiveness Score[\s\S]*Blind/.test(sc))bad('the Manager Effectiveness Score does not read Blind without its four inputs');
  // Item 577 · the model standalone: the kit, the Manager Effectiveness Score by known answer (Item 567: 1 of 2 held, eNPS +50, 1 leaver on 10, upward 4 reads 71), retention, Jump to, org chart, person pages, upward reviews, the survey bank, Assist, Needs you, the calendar
  if(await p.evaluate('window.DashShell&&window.DashShell.version')!=='648')bad('the DashRite kit (dash-shell.js) is not loaded');
  const m71=await p.evaluate('window.DashAscend.mes({oneOnOnes:{held:1,of:2},enps:50,retention:{leavers:1,headcount:10},upward:4})');if(m71.score!==71)bad('the Manager Effectiveness Score does not read 71 on the Item 567 known answer ('+m71.score+')');
  const mb=await p.evaluate('window.DashAscend.mes({oneOnOnes:{held:1,of:2},enps:null,retention:{leavers:1,headcount:10},upward:4})');if(mb.score!==null||!mb.missing.join().includes('team eNPS'))bad('the score is not Blind, naming team eNPS, when the survey is held');
  if(!/Sample manager[\s\S]*\(1 left of \d\)/.test(await main(p)))bad('the scorecard does not read the sample manager\'s leaver into retention');
  if(await p.evaluate('document.documentElement.dataset.theme')!=='dark')bad('Dash Ascend does not open in DashRite dark');await p.click('#dkTheme');if(await p.evaluate('document.documentElement.dataset.theme')!=='light')bad('the theme switch does not turn on light mode');await p.click('#dkTheme');
  await p.keyboard.press('Control+k');await p.waitForTimeout(100);await p.fill('.dk-pal input','Org chart');await p.keyboard.press('Enter');await p.waitForTimeout(150);
  if((await p.innerText('#pageTitle'))!=='Org chart')bad('Jump to does not open the org chart');
  if(await p.locator('.org ul ul').count()<1)bad('the org chart does not nest reports under their manager');
  await p.click('.org button.person:text-is("Sample manager")');await p.waitForTimeout(150);if((await p.innerText('#pageTitle'))!=='Sample manager'||!(await main(p)).includes('Direct reports'))bad('a name on the org chart does not open that person\'s page');
  await as(p,'p3');await nav(p,'Upward review');await p.click('button:has-text("Send my upward review")');await p.waitForTimeout(150);if(!(await main(p)).includes('without your name'))bad('an upward review did not save');
  await as(p,'p2');await nav(p,'Upward review');if(!(await main(p)).includes('Held: fewer than three'))bad('one upward answer is not held');
  await nav(p,'Reviews & plans');if(await p.locator('button:has-text("Draft evidence with Assist")').count())bad('Assist shows before the admin switches it on');
  await as(p,'p1');await nav(p,'People & settings');await p.check('input[aria-label="Survey question: I see a path to grow here"]');await p.check('input[aria-label="Ascend Assist"]');await p.click('button:has-text("Save settings")');await p.waitForTimeout(200);
  if(!(await main(p)).includes('Settings saved.'))bad('the survey bank and Assist switch did not save');
  await as(p,'p4');await nav(p,'Team survey');if(!(await main(p)).includes('I see a path to grow here'))bad('a bank question chosen by the admin is not on the survey');
  await as(p,'p2');await nav(p,'One-to-ones');await p.selectOption('select[aria-label="Whose one-to-one"]','p3');await p.click('button:has-text("Open the one-to-one")');await p.waitForTimeout(150);await p.click('summary:has-text("Close it") >> nth=0');await p.fill('textarea[aria-label^="Notes from"] >> nth=0','Paired with Sample employee B on the Miami order');await p.click('button:has-text("Close the one-to-one") >> nth=0');await p.waitForTimeout(150);if(!(await main(p)).includes('One-to-one closed'))bad('a one-to-one with notes does not close');
  await nav(p,'Reviews & plans');await p.selectOption('select[aria-label="Person"] >> nth=0','p3');await p.click('button:has-text("Draft evidence with Assist")');await p.waitForTimeout(200);
  const ev=await p.inputValue('textarea[aria-label="Evidence"]');if(!ev.includes('Sample draft'))bad('Assist did not fill the evidence with a draft');if(/Sample (employee|manager|admin)/.test(ev))bad('Assist notes carry a person\'s name');
  await p.click('button:has-text("Save manager review")');await p.waitForTimeout(150);if(!(await main(p)).includes('Drafted with Assist, reviewed by Sample manager'))bad('a review drafted with Assist does not say so and who reviewed it');
  await as(p,'p4');if(!(await main(p)).includes('Write this week’s check-in'))bad('Needs you does not list a missing check-in');
  await nav(p,'Data & privacy');if(!(await main(p)).includes('Upward review results show only at three answers'))bad('Data & privacy does not state the upward-review hold');
  await nav(p,'My week');const [dl]=await Promise.all([p.waitForEvent('download'),p.click('button:has-text("Add the rhythm to my calendar")')]);const ics=require('fs').readFileSync(await dl.path(),'utf8');if(!ics.includes('RRULE:FREQ=WEEKLY;BYDAY=FR')||!ics.includes('BEGIN:VCALENDAR'))bad('the rhythm calendar file is not a weekly calendar');
  {const c=await p.content();if(!(c.includes("pwSignIn(left, client, 'ascend'")&&c.includes("data: { app: appKey }")))bad('a sign-up from this page is not marked for the invite-only hook');}
  // Item 578 · private feedback, requests, the admin's review cycle, the one-on-one agenda, goal notes, reminders
  await as(p,'p3');await nav(p,'Feedback');await p.selectOption('select[aria-label="Give feedback to"]','p4');await p.click('main summary:has-text("Write it in your own words")');await p.fill('textarea[aria-label="Your feedback"]','Great handover notes on the Miami order');await p.click('button:has-text("Send feedback")');await p.waitForTimeout(150);
  await as(p,'p4');await nav(p,'Feedback');if(!(await main(p)).includes('Great handover notes'))bad('the person cannot read feedback given to them');
  await as(p,'p5');await nav(p,'Feedback');if((await main(p)).includes('Great handover notes'))bad('a colleague who is not their manager reads private feedback');
  await as(p,'p2');await nav(p,'Feedback');if(!/Feedback about my team[\s\S]*Great handover notes/.test(await main(p)))bad('the manager does not see feedback about their team');
  await as(p,'p4');await nav(p,'Feedback');await p.selectOption('select[aria-label="Ask for feedback from"]','p5');await p.fill('input[aria-label="Feedback on what"]','My Tuesday client call');await p.click('button:has-text("Ask for feedback")');await p.waitForTimeout(150);
  await as(p,'p5');if(!(await main(p)).includes('asked for your feedback'))bad('a feedback request does not reach Needs you');
  await nav(p,'Feedback');await p.fill('textarea[aria-label="Feedback for Sample employee B"]','Clear agenda, strong close');await p.click('button:has-text("Send to Sample employee B")');await p.waitForTimeout(150);if(!(await main(p)).includes('Answered.'))bad('an answered request is not marked Answered');
  await as(p,'p1');await nav(p,'People & settings');await p.fill('input[aria-label="Review cycle name"]','H1 2027');await p.fill('input[aria-label="Review cycle due date"]','2027-06-30');await p.check('input[aria-label="Email reminders"]');await p.click('button:has-text("Save settings")');await p.waitForTimeout(200);
  if(!(await main(p)).includes('Settings saved.'))bad('the review cycle and email switch did not save');
  await nav(p,'My week');if(!(await main(p)).includes('Write your self review for H1 2027'))bad('Needs you does not follow the admin\'s review cycle');
  await nav(p,'Reviews & plans');if((await p.inputValue('input >> nth=0'))!=='H1 2027'&&!(await p.content()).includes('value="H1 2027"'))bad('the review form does not start on the admin\'s cycle');
  await as(p,'p3');await nav(p,'Pulse check-ins');await p.fill('textarea[aria-label="For my next one-on-one"]','Weekend shift plan');await p.click('button:has-text("Save check-in")');await p.waitForTimeout(150);
  await as(p,'p2');await nav(p,'Pulse check-ins');if(!/For the one-on-one:\s*Weekend shift plan/.test(await main(p)))bad('the manager does not see the one-on-one agenda');
  await nav(p,'Goals');await p.fill('input[aria-label="What changed for Fort Lauderdale branch: 12 new client accounts"]','Two new accounts signed');await p.click('button:has-text("Save Fort Lauderdale branch: 12 new client accounts")');await p.waitForTimeout(150);if(!(await main(p)).includes('Two new accounts signed'))bad('a goal update note is not kept');
  await nav(p,'My profile');await p.uncheck('input[aria-label="Email me reminders"]');await p.waitForTimeout(150);if(!(await main(p)).includes('Reminders are off'))bad('a person cannot turn their reminders off');
  // Item 579 · a new starter's setup, work details, the team channel, Microsoft sign-in
  await as(p,'p1');await nav(p,'People & settings');const td=new Date();const ds=td.getFullYear()+'-'+String(td.getMonth()+1).padStart(2,'0')+'-'+String(td.getDate()).padStart(2,'0');
  if(await p.locator('input[aria-label*="birth" i], input[aria-label*="pay" i], input[aria-label*="rate" i]').count())bad('the add-person form asks for pay or a birth date');
  await p.fill('input[aria-label="Name"]','Sample Starter');await p.fill('input[aria-label="Work email"]','starter@sample.test');await p.fill('input[aria-label="Title"]','Business Development Manager');await p.fill('input[aria-label="Location"]','Highland Park, IL');await p.selectOption('select[aria-label="Reports to"]','p1');
  await p.selectOption('select[aria-label="Worker type"]','contractor');await p.selectOption('select[aria-label="Schedule"]','full-time');await p.selectOption('select[aria-label="Work mode"]','remote');await p.fill('input[aria-label="Start date"]',ds);await p.click('button:has-text("Add person")');await p.waitForTimeout(200);
  if(!(await main(p)).includes('Nothing is emailed until you send the invite'))bad('adding a person does not say no email went out');
  await nav(p,'My week');if(!(await main(p)).includes('Welcome Sample Starter: hold a first one-on-one'))bad('the manager\'s Needs you does not welcome the new starter');
  await nav(p,'My team');if(!/Sample Starter[\s\S]*New starter|New starter[\s\S]*Sample Starter/.test(await main(p))||!(await main(p)).includes('Contractor (1099)'))bad('My team does not mark the new contractor');
  await nav(p,'Org chart');await p.click('.org button.person:text-is("Sample Starter")');await p.waitForTimeout(150);if(!(await main(p)).includes('Contractor (1099)')||!(await main(p)).includes('Remote'))bad('the person page does not show the work details');
  await p.selectOption('select[aria-label="View the sample as"]',{label:'Sample Starter (employee)'});await p.waitForTimeout(150);if(!(await main(p)).includes('Your first 30 days'))bad('a new starter has no first-30-days checklist');
  // Item 580 · a new starter is settling in: no review asked this cycle; the guide step ticks once read.
  // The cycle set above closes 30 Jun 2027, months after a start today, so first close it 30 days out: then today's starter is settling in.
  {const d30=new Date(Date.now()+30*86400000);const due=d30.getFullYear()+'-'+String(d30.getMonth()+1).padStart(2,'0')+'-'+String(d30.getDate()).padStart(2,'0');
   await as(p,'p1');await nav(p,'People & settings');await p.fill('input[aria-label="Review cycle due date"]',due);await p.click('button:has-text("Save settings")');await p.waitForTimeout(150);
   await p.selectOption('select[aria-label="View the sample as"]',{label:'Sample Starter (employee)'});await p.waitForTimeout(150);}
  {const mw=await main(p);if(mw.includes('Write your self review'))bad('a new starter is asked for a self review in their settling-in cycle');if(mw.includes('Review your manager'))bad('a new starter is asked to review their manager in their settling-in cycle');
   const n0=+((mw.match(/Your first 30 days · (\d) of 6/)||[])[1]||-1);await nav(p,'How it works');await nav(p,'My week');const n1=+(((await main(p)).match(/Your first 30 days · (\d) of 6/)||[])[1]||-1);if(n1!==n0+1)bad('reading How it works does not tick the first-30-days step ('+n0+' then '+n1+')');}
  await nav(p,'Reviews & plans');if(!(await main(p)).includes('settling-in cycle'))bad('the reviews screen does not tell a new starter no review is due');
  await as(p,'p1');await nav(p,'My week');if(!/Write manager reviews[^\n]*\n?[^\n]*1 settling in/.test(await main(p)))bad('the manager review count does not set the settling-in starter aside');
  await nav(p,'Reviews & plans');if(!(await p.$$eval('select[aria-label="Person"] option',o=>o.map(x=>x.textContent))).some(t=>t.includes('Sample Starter (settling in: no review due)')))bad('the manager review picker does not mark the settling-in starter');
  await nav(p,'Org chart');if((await main(p)).includes('Co..'))bad('a company name ending in a full stop prints two');
  await nav(p,'People & settings');{const [d]=await Promise.all([p.waitForEvent('download'),p.click('button:has-text("Export people")')]);const txt=require('fs').readFileSync(await d.path(),'utf8');if(!txt.includes('Worker type')||!txt.includes('Contractor (1099)'))bad('the people export does not carry the work details');}
  for(const lab of ['Export one-on-ones','Export recognition and feedback']){const d=await Promise.all([p.waitForEvent('download',{timeout:3000}).catch(()=>null),p.click('button:has-text("'+lab+'")')]).then(r=>r[0]);if(!d)bad('"'+lab+'" downloads nothing')}
  await as(p,'p1');await nav(p,'People & settings');await p.fill('input[aria-label="Teams workflow address"]','https://evil.example/hook');await p.click('button:has-text("Save Teams")');await p.waitForTimeout(150);if(!(await main(p)).includes('not a Teams workflow'))bad('a channel address that is not Teams is accepted');
  await p.fill('input[aria-label="Teams workflow address"]','https://prod-1.westus.logic.azure.com/workflows/abc');await p.click('button:has-text("Save Teams")');await p.waitForTimeout(150);if(!(await main(p)).includes('Teams connected'))bad('a Teams channel does not connect');
  if(!(await p.content()).includes("provider: 'azure'"))bad('the sign-in screen has no Microsoft sign-in');
  {const src=await p.content();if(!src.includes("if(location.hostname==='196969.github.io')location.replace('https://ascend.dashriteadvisory.com/'+location.search+location.hash)"))bad('the old GitHub address does not forward to ascend.dashriteadvisory.com with the sign-in token');if(!p.url().startsWith(BASE))bad('the forward fired off the GitHub address');}
  await p.setViewportSize({width:390,height:800});await p.waitForTimeout(150);const sw=await p.evaluate('document.documentElement.scrollWidth');if(sw>392)bad('scrolls sideways at 390 px ('+sw+')');
  const unl=await p.evaluate(`[...document.querySelectorAll('input,select,textarea')].filter(e=>!e.getAttribute('aria-label')&&!(e.id&&document.querySelector('label[for="'+e.id+'"]'))).length`);if(unl)bad(unl+' controls carry no label');
  // Item 581 · phone notifications: the sample says it sends nothing
  await as(p,'p3');await nav(p,'My profile');if(!(await main(p)).includes('Phone notifications')||!(await main(p)).includes('The sample company sends nothing'))bad('the sample has no phone-notifications card saying it sends nothing');
  // Item 592 · HR in Ascend: who sees each HR screen, the manager decides time off, a signature, the safety log's privacy case and the 300A
  {const want={p1:'One-to-ones,Time off,Policies,Offboarding,HR calendar,Safety log',p2:'One-to-ones,Time off,Policies,Offboarding',p3:'One-to-ones,Time off,Policies'};
   for(const id of Object.keys(want)){await as(p,id);const got=(await p.$$eval('nav button',e=>e.map(x=>x.textContent))).filter(x=>['One-to-ones','Time off','Policies','Offboarding','HR calendar','Safety log'].includes(x)).join(',');if(got!==want[id])bad(id+' HR screens read "'+got+'", not "'+want[id]+'"')}
   await as(p,'p3');await nav(p,'Time off');if(await p.$('button:text-is("Approve")'))bad('an employee can approve time off');
   await as(p,'p2');await nav(p,'Time off');const ap=await p.$('button:text-is("Approve")');if(!ap)bad('the manager has no Approve on a report\'s request');else{await ap.click();await p.waitForTimeout(200);if(!(await main(p)).includes('Status: approved'))bad('the manager\'s approval did not hold')}
   await as(p,'p1');await nav(p,'Safety log');const sm=await main(p);if(!sm.includes('Privacy case')||!sm.includes('days-away cases 1')||!sm.includes('Days away 3'))bad('the safety log or its 300A summary does not read its known answer');
   await as(p,'p3');await nav(p,'Policies');await p.click('button:text-is("I have read it and I sign") >> nth=0');await p.waitForTimeout(200);if(!(await main(p)).includes('Signed'))bad('a policy signature did not record')}
  if(p.__errs.length)bad('page errors on the sample: '+p.__errs.slice(0,3).join(' | '));
  // 7 · accounts on (stand-in library): the sign-in is linked, the admin's sections show, a check-in is written as the signed-in person
  p=await page(ON);const t=await p.innerText('body');
  if(!t.includes('Signed in as admin@acme.test'))bad('signed in: the header does not name the signed-in email');
  if(!t.includes('People & settings'))bad('signed in: the admin has no People & settings');
  if(t.includes('Answer this month’s team survey'))bad('a company under five people is asked for a survey whose results can never show');
  await nav(p,'Team survey');if(!(await main(p)).includes('results stay held until five people answer'))bad('the survey does not say results are held in a company under five');
  await nav(p,'Pulse check-ins');await p.fill('textarea[aria-label="Wins this week"]','x');await p.click('button:has-text("Save check-in")');await p.waitForTimeout(250);
  const [inv]=await Promise.all([p.waitForRequest(r=>r.url().includes('/api/notify')&&r.method()==='POST').catch(()=>null),nav(p,'People & settings').then(()=>p.click('button:has-text("Email invite to Eve")'))]);if(!inv||!(inv.postData()||'').includes('ascend-invite')||!/^Bearer/.test(inv.headers()['authorization']||''))bad('signed in: the admin\'s invite does not reach the Dash server with the sign-in');
  const calls=await p.evaluate('window.__calls');if(!calls.some(c=>c[0]==='rpc'&&c[1]==='ascend_claim'))bad('signed in: the sign-in is never linked (ascend_claim not called)');
  const ins=calls.filter(c=>c[0]==='insert'&&c[1]==='ascend_items').pop();if(!ins||ins[2].author_id!=='p1'||ins[2].person_id!=='p1')bad('signed in: the check-in is not written as the signed-in person');
  // Item 581 · signed in: the card offers to turn notifications on; with no key from the server it says so plainly
  await p.context().addInitScript(()=>{try{Object.defineProperty(Notification,'permission',{get:()=>'granted'});Notification.requestPermission=()=>Promise.resolve('granted');}catch(e){}});await p.reload();await p.waitForTimeout(900);await nav(p,'My profile');
  {const on=p.locator('button:has-text("Turn on notifications on this device")');if(await on.count()!==1)bad('signed in: no button to turn on phone notifications');
   else{await on.click();await p.waitForTimeout(1200);if(!/Notifications did not turn on: phone notifications are not switched on at DashRite yet/.test(await main(p)))bad('signed in: turning on notifications with no server key does not say why');}}
  // Item 630 (replaces Item 582's code entry): sign-in is email and password, which works inside the iPhone Home Screen app with no email step
  {const a=require('fs').readFileSync(require('path').join(__dirname,'..','app-ascend.html'),'utf8');if(!a.includes('client.auth.signInWithPassword(')||!a.includes("autocomplete: ac || 'current-password'")||a.includes('signInWithOtp'))bad('the sign-in screen does not sign in with email and password');}
  {const sw=require('fs').readFileSync(require('path').join(__dirname,'..','sw.js'),'utf8');if(!/addEventListener\('push'[\s\S]*showNotification/.test(sw)||!/addEventListener\('notificationclick'[\s\S]*openWindow/.test(sw))bad('sw.js does not show pushed notifications or open Dash Ascend from one');}
  if(p.__errs.length)bad('page errors signed in: '+p.__errs.slice(0,3).join(' | '));
 }catch(e){bad('the run stopped: '+String(e.message||e).slice(0,200))}
 await b.close();F.forEach(x=>console.log(x));console.log('ascend: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
