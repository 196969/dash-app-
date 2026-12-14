// Item 560 · node sweep/i560.js <index-url> <out.json>
// Dash House · A World-Class ERP Software Program, by known answer through Dash's own writers:
//  · the tab and the sidebar carry the product name; the sidebar runs in the Chair's order with Performance, Executive Recruiting and Books (holding money in and out, tax and payroll),
//    and no Proposals & Contracts or Marketing & Brand header;
//  · Rulebook: a three-rule seed imports as three rules, two named to a source and one Blind; Ask the Brain names T1 and its source for a
//    question about prospect email, and answers "No rule on file" for a question no rule touches;
//  · Brain Log: the same rule fixed twice reads as a repeat; the Friday check writes its line;
//  · Firm decision ballot: council 40 to 30 with 47 of the Board backing a veto reads veto out; 46 with the Chief Advisor backing reads
//    veto out; 46 with the Chief Advisor against rises to the Chair;
//  · Approval matrix: Bill $0 to $1,000 and Bill $2,000 up reads the $1,000 to $2,000 gap;
//  · Finance Calendar: the standard calendar loads 21 tasks by cadence;
//  · Section 179 & MACRS: a $10,000 MACRS 5-year asset at 100% reads $2,000 in year one;
//  · the chart kit names a chart, focuses it and opens its table with T; Escape closes it;
//  · every new screen opens with no page error, and none runs off the edge at 390 px.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PN='Dash House · A World-Class ERP Software Program';
const ORDER=['CEO','Performance','Dash Brain','Clients','Sales','Business Development','Delivery','Executive Recruiting','Books','People','Dash Ascend','Learn','Tech & continuity','Owner'];
const NEW=['rulebook','docreg','brainlog','agentreg','seattask','engws','m365imp','modelhub','chanhub','firmdec','mtgdec','credlimit','apprmatrix','writeoff','billrun','dimreg','vendcred','bankrule','closesign','interco','leases','csvmap','fincal','nexus','salestax','booktax','taxmap','sec179','cpapack','dmtax','exteam','critrole','capmatrix','exsearch','excoach','dtickets','netreg','mirrorst','mirrorcit','leaddiag','opshealth','capplan','stategate','monthrpt','pbiexp','erpimpl','svclog','svcstd','clretain','onbcheck','activate','asnine','aslevel','asscore','asroot','asrole','asmeet','newhire','garnish','wcomp','f941','ptoacc','prmirror','sellcodes','sellpl','sellful','outcohort','pfcycle','pfreview','pffeed','pftalent','pfplan','pfsucc','pfsurvey','pfcomp','pfskill','pfupdate','pfread','asone','aswarn','aspromo','asgoal','asqbr','asteam','asassist','asleader','astier','askaizen','asvcp','asint','asexit','aschange'];
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1300);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();const tag=await e.evaluate(x=>x.tagName);if(tag==='SELECT')await e.selectOption(v);else{await e.fill(v);await e.press('Tab');}await sleep(150);};
 const read=async n=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(n);return i<0?'MISSING':L[i+1];},n);
 const has=async re=>p.evaluate(s=>new RegExp(s).test(document.querySelector('main').innerText),re);
 const click=async t=>{await p.locator('main button',{hasText:t}).first().click();await sleep(700);};
 // name and order
 R.title=await p.title();if(!R.title.endsWith(PN))bad.push('i560: the tab reads "'+R.title+'", wanted the screen then the product name');
 R.side=await p.evaluate(()=>{const e=document.querySelector('aside .dash-product');return e?e.textContent.trim():''});if(R.side!==PN)bad.push('i560: the sidebar does not carry the product name');
 R.headers=await p.$$eval('aside button.nav-dd',bs=>bs.map(x=>x.dataset.dd));const top=R.headers.filter(h=>ORDER.indexOf(h)!==-1);
 if(top.join('|')!==ORDER.join('|'))bad.push('i560: the menu order reads '+top.join(', '));
 {const side=await p.evaluate(()=>document.querySelector('aside').innerText.split('\n').map(x=>x.trim()).filter(Boolean));const fi=side.indexOf('DASH FAMILY · SELLABLE'),hi=side.indexOf('DASH HOUSE · IN-HOUSE'),wi=side.indexOf('CEO');   /* Chair, 13 Dec 2026 19:21 MT: the sellable family and Dash House lead the menu */
  if(fi<0||hi<0||!(fi<hi&&(wi<0||hi<wi)))bad.push('i560: the Dash family and Dash House do not lead the menu');else if(side.slice(fi+1,hi).filter((x,i,A)=>!(A[0]==='Open the app:'&&i<8)).join('|')!=='Dash CRM|Dash Ascend|Dash Books|Dash Legal|Dash Legal · Transactions|Dash Client Portal|Dash Learning and Development|Dash Mentorship')bad.push('i560: the Dash family lists '+side.slice(fi+1,hi).join(', '));else if(side[fi+1]!=='Open the app:')bad.push('i560: the Dash family has no Open the app links');}
 if(R.headers.some(h=>h==='Proposals & Contracts'||h==='Marketing & Brand'))bad.push('i560: a folded header is still in the sidebar');
 await go('dash');R.slack=await p.evaluate(()=>document.querySelectorAll('a[href="https://dashrite-advisory.slack.com/"]').length);if(!R.slack)bad.push('i560: no Slack link on the firm\'s home or quick links');
 // Item 562 · Dash Mentorship across Dash: eleven seats on the overview, the mentor rates in the catalog, 4040 on the chart
 await go('mentxdash');R.ment=await p.evaluate(()=>{const c=document.querySelector('[aria-label="The ten seats"]');return c?{k:(c.querySelector('.card-kicker')||{}).textContent||'',n:c.querySelectorAll('span[style*="font-weight: 600"]').length}:null;});
 if(!R.ment)bad.push('i562: the Dash Mentorship overview has no ten-seat card');else if(R.ment.n!==10||!/Mentors Who Build Together/.test(R.ment.k))bad.push('i562: the Dash Mentorship overview reads '+R.ment.n+' seats ('+R.ment.k+'), wanted 10 under Mentors Who Build Together');
 await go('bkkpcoa');R.coa=await p.evaluate(()=>/4040[\s\S]{0,80}Dash Mentorship memberships/.test(document.querySelector('main').innerText));
 if(!R.coa)bad.push('i562: the chart of accounts has no 4040 Dash Mentorship memberships');
 // Item 566 · Dash People Performance, by known answer through the registers' own forms
 await go('pfsurvey');await fill('Survey','Plant S');await fill('Invited','10');await fill('Responded','8');await fill('Promoters (9 to 10)','5');await fill('Passives (7 to 8)','2');await fill('Detractors (0 to 6)','1');await click('Log the survey');
 R.enps=await read('Latest eNPS');R.rr=await read('Latest response rate');if(R.enps!=='+50 · Plant S')bad.push('i566: eNPS reads "'+R.enps+'", wanted +50 · Plant S');if(!/^80% · 8 of 10/.test(R.rr||''))bad.push('i566: response rate reads "'+R.rr+'"');
 await go('pfcomp');await fill('Person','Plant C');await fill('Band minimum','80000');await fill('Band midpoint','100000');await fill('Band maximum','120000');await fill('Current annual pay','90000');await fill('Proposed increase %','5');await fill('Budget pool for the cycle','4000');await click('Add to the cycle');
 R.pool=await read('Proposed increases against the pool');R.cr=await read('Average compa-ratio');if(R.pool!=='$4,500 of $4,000 (113%) · over the pool')bad.push('i566: the pool reads "'+R.pool+'"');if(!/^0\.90 /.test(R.cr||''))bad.push('i566: compa-ratio reads "'+R.cr+'"');
 await go('pfreview');await fill('About','Plant R');await fill('Relationship','Manager');await fill('Rating','4 · Exceeds');await click('Log the review');R.noev=await read('Ratings with no evidence');if(R.noev!=='1 · left out of calibration')bad.push('i566: a rating with no evidence reads "'+R.noev+'"');
 // Item 567 · Dash Ascend: the Manager Effectiveness Score by known answer (check-ins 50, survey 75, retention 90, upward 75 → 71), Assist off by default, its own header
 await go('asone');for(const h of ['Yes','No · missed']){await fill('Person','Plant P');await fill('Manager','Plant M');await fill('Held',h);await click('Log the one-on-one');}
 await go('pfsurvey');await fill('Survey','Plant MS');await fill('Team of (manager)','Plant M');await fill('Invited','10');await fill('Responded','8');await fill('Promoters (9 to 10)','5');await fill('Passives (7 to 8)','2');await fill('Detractors (0 to 6)','1');await click('Log the survey');
 await go('asteam');await fill('Manager','Plant M');await fill('Average headcount','10');await fill('Leavers','1');await click('Add the team period');
 await go('pfreview');await fill('About','Plant M');await fill('Relationship','Direct report (upward)');await fill('Rating','4 · Exceeds');await fill('Evidence (goal, number, document)','one-on-one log');await click('Log the review');
 await go('pfread');R.mes=await read('Manager Effectiveness · Plant M');if(!/^71 of 100/.test(R.mes||''))bad.push('i567: Manager Effectiveness for Plant M reads "'+R.mes+'", wanted 71 of 100');
 await go('asassist');R.assist=await read('Features on');if(!/^None/.test(R.assist||''))bad.push('i567: Ascend Assist reads "'+R.assist+'" before any switch, wanted None');
 R.ascHdr=R.headers.indexOf('Dash Ascend')!==-1;if(!R.ascHdr)bad.push('i567: Dash Ascend is not a header in the sidebar');
 await go('pfread');R.pread=await read('Engagement');if(!/^eNPS 50 · Plant M?S/.test(R.pread||''))bad.push('i566: the People read reads "'+R.pread+'"');
 // Item 571 · Dash Mentorship gatherings and sales tax: 6045 on the chart, the taxability matrix Texas first, the six gathering states, the eighteen classes
 await go('bkkpcoa');R.c6045=await p.evaluate(()=>/6045[\s\S]{0,80}Dash Mentorship gatherings/.test(document.querySelector('main').innerText));if(!R.c6045)bad.push('i571: the chart of accounts has no 6045 Dash Mentorship gatherings');
 await go('dmtax');R.txm=await read('Lines in the matrix');R.txo=await read('CPA to rule');if(R.txm!=='15 across 7 states')bad.push('i571: the taxability matrix reads "'+R.txm+'", wanted 15 across 7 states');if(!/^15 · first: Texas memberships/.test(R.txo||''))bad.push('i571: CPA to rule reads "'+R.txo+'", wanted 15 · first: Texas memberships');
 await go('nexus');R.nex=await read('States tracked');if(!(+R.nex>=6))bad.push('i571: the nexus register tracks "'+R.nex+'" states, wanted the six gathering states');
 await go('dimreg');R.cls=await read('Classes');if(!/^18 active/.test(R.cls||''))bad.push('i571: Classes reads "'+R.cls+'", wanted 18 active (ten seats and eight gatherings)');
 // Item 572 · the Master Comprehensive Build Brief (12 Dec 2026, 7:00 pm MT): the Executive Team seeded with nine offices and every open seat OPEN; the critical role read Blind in all six classes and a trigger waiting for its read; 300 ÷ 15 + 2 = 22 people; a 100-point scorecard at day 180 promotes; a placement with no action, a training plan for a motivation cause and an uncited statement are flagged; cutover reads no-go; the Power BI tables are ready
 await go('exteam');R.ext=await read('Offices on the current chart');R.exo=await read('Open seats');if(R.ext!=='9 · 1 standing · 8 held · 0 not built')bad.push('i572: the Executive Team reads "'+R.ext+'", wanted 9 · 1 standing · 8 held · 0 not built');if(!/^14 OPEN: Director of HR \(decides: /.test(R.exo||''))bad.push('i572: open seats read "'+R.exo+'", wanted 14 OPEN with their decisions');
 await go('critrole');R.crr=await read('Critical roles · readings');if(R.crr!=='1 roles · 6 readings · 0 high · 6 Blind')bad.push('i572: the critical-role register reads "'+R.crr+'", wanted 6 Blind and none rendered low');
 await fill('Role','Plant CR');await fill('Trigger fired','Any departure or notice');await fill('Trigger date','2026-12-01');await click('Add the role');R.crt=await read('Triggers waiting for a read');if(!/Plant CR \(Any departure or notice, within 2 business days\)/.test(R.crt||''))bad.push('i572: a departure with no read reads "'+R.crt+'"');
 await go('capplan');await fill('Workstream','Plant W');await fill('Volume expected','300');await fill('One person completes','15');await fill('Backup people','2');await click('Add the workstream');R.cpl=await read('People needed');if(!/Plant W 22\b/.test(R.cpl||''))bad.push('i572: 300 ÷ 15 + 2 reads "'+R.cpl+'", wanted 22');
 await go('asscore');await fill('Candidate','Plant E');await fill('Review','Day 180');for(const [l,v] of [['KPI performance (of 25)','25'],['Leadership behavior (of 15)','15'],['Coaching impact (of 15)','15'],['AI fluency (of 10)','10'],['Operational ownership (of 10)','10'],['Communication and presence (of 10)','10'],['Coachability (of 5)','5'],['Capstone quality (of 10)','10']])await fill(l,v);await click('Score the review');R.psc=await read('Day-180 outcomes');if(!/Plant E 100 · promote/.test(R.psc||''))bad.push('i572: a full scorecard reads "'+R.psc+'", wanted 100 · promote');
 await go('asnine');await fill('Person','Plant N');await fill('Box','Low performance · low potential');await click('Place the person');R.nbx=await read('Placements without a development action');if(R.nbx!=='Plant N')bad.push('i572: a placement with no action reads "'+R.nbx+'"');
 await go('asroot');await fill('Person','Plant RC');await fill('The gap, with the number','calls 20% under');await fill('Root cause pillar','Motivation');await fill('Improvement plan (answers the cause)','send to a training course');await click('Diagnose the gap');R.rca=await read('Training planned for a motivation or environment cause');if(R.rca!=='Plant RC')bad.push('i572: training for a motivation cause reads "'+R.rca+'"');
 await go('mirrorst');await fill('Statement','Plant statement');await fill('Citation id (MCT-###)','MCT-999');await click('Add the statement');R.mst=await read('Live statements without a filed citation');if(!/Plant statement/.test(R.mst||''))bad.push('i572: an uncited statement reads "'+R.mst+'"');
 await go('erpimpl');R.erp=await read('Cutover readiness');if(!/^Template: cutover reads no-go/.test(R.erp||''))bad.push('i572: cutover reads "'+R.erp+'", wanted no-go on the template');
 await go('stategate');R.sog=await read('Opening a state');if(!/^Not yet: /.test(R.sog||''))bad.push('i572: the state gates read "'+R.sog+'"');
 await go('pbiexp');R.pbx=await read('Tables ready');if(!/^Fact_Statements \d+ · Fact_Costs \d+ · Fact_State_Receipts \d+ · KPI_Register 3 · Risk_Register \d+ · Tax_Calendar \d+$/.test(R.pbx||''))bad.push('i572: the Power BI tables read "'+R.pbx+'"');
 await go('monthrpt');R.mrp=await read('Billed');if(!/^\$|^Blind/.test(R.mrp||''))bad.push('i572: the monthly report Billed reads "'+R.mrp+'"');
 // Rulebook and Ask the Brain
 await go('rulebook');
 const seed=[{rid:'T1',domain:'Sales and outreach',rule:'Prospect email is sent only from Outlook on the web, on the Chair’s word, to named recipients.',src:'Plant standard, T1',owner:'Chair',eff:'2026-12-01',review:'2027-06-01'},{rid:'B4',domain:'Build and delivery',rule:'Push immediately after the gate passes.',src:'Plant standard, B4'},{rid:'Z9',domain:'Preferences',rule:'Single documents come back as plain Word files.'}];
 await p.locator('main input[type=file]').first().setInputFiles({name:'seed.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(seed))});await sleep(1200);
 R.rules=await read('Rules on file');if(R.rules!=='3')bad.push('i560: the seed imports as "'+R.rules+'" rules, wanted 3');
 R.src=await read('Named to a source clause');if(R.src!=='2 of 3')bad.push('i560: source clause reads "'+R.src+'", wanted 2 of 3');
 R.pref=await read('Seat memory (Preferences)');if(!/^1 preference rule/.test(R.pref))bad.push('i560: Seat memory reads "'+R.pref+'"');
 await fill('Ask the Brain','how is prospect email sent');await sleep(600);
 R.ask=await p.evaluate(()=>{const c=document.querySelector('main .x560-tool');return c?c.innerText.replace(/\s+/g,' '):''});
 if(!/T1 · Sales and outreach/.test(R.ask)||!/Source: Plant standard, T1/.test(R.ask))bad.push('i560: Ask the Brain does not name T1 and its source ("'+R.ask.slice(0,160)+'")');
 await fill('Ask the Brain','zebra quantum aquarium');await sleep(600);
 R.ask2=await p.evaluate(()=>{const c=document.querySelector('main .x560-tool');return c?c.innerText.replace(/\s+/g,' '):''});if(!/No rule on file answers that/.test(R.ask2))bad.push('i560: an unanswerable question does not read No rule on file');
 R.asked=await read('Ask the Brain, so far');if(R.asked!=='2 asked · 1 answered from a rule on file')bad.push('i560: Brain metrics read "'+R.asked+'"');
 // Brain Log: fix once
 await go('brainlog');for(let i=0;i<2;i++){await fill('Kind','Fix');await fill('What went wrong','Plant fault '+i);await fill('Rule it broke (Rule ID)','T1');await fill('The fix','Plant fix');await click('Log it');}
 R.repeat=await read('Fix once: rules fixed more than once');if(!/^T1 ×2/.test(R.repeat))bad.push('i560: a rule fixed twice reads "'+R.repeat+'", wanted T1 ×2');
 await click('Run the Friday check now');R.friday=await has('Friday check: 2 logged this week');if(!R.friday)bad.push('i560: the Friday check did not write its line');
 // Firm decision ballot
 await go('firmdec');
 const dec=async(w,ca,cd,bv,chief)=>{await fill('Decision',w);await fill('Council weight for',String(ca));await fill('Council weight against',String(cd));await fill('Board weight backing a veto',String(bv));await fill('Chief Advisor',chief);await click('Record the decision');};
 await dec('Plant A',40,30,47,'Not voting');await dec('Plant B',40,30,46,'Backs the veto');await dec('Plant C',40,30,46,'Against the veto');
 R.dec=await p.evaluate(()=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim());const f=n=>{const i=L.findIndex(x=>x.indexOf(n)!==-1&&/·/.test(x));return i<0?'':L[i+1]||''};return {a:f('Plant A'),b:f('Plant B'),c:f('Plant C')};});
 if(!/the Board stops it \(veto out\)/.test(R.dec.a))bad.push('i560: firmdec veto out reads "'+R.dec.a.slice(0,120)+'"');
 if(!/the Board stops it \(veto out\)/.test(R.dec.b))bad.push('i560: firmdec tie with the Chief Advisor backing reads "'+R.dec.b.slice(0,120)+'"');
 if(!/rises to the Chair/.test(R.dec.c))bad.push('i560: firmdec tie with the Chief Advisor against reads "'+R.dec.c.slice(0,120)+'"');
 // Approval matrix
 await go('apprmatrix');const band=async(k,f,t,a)=>{await fill('Kind',k);await fill('From ($)',f);await fill('Up to ($)',t);await fill('Approver',a);await click('Add the band');};
 await band('Bill','0','1000','Chair');await band('Bill','2000','','Chair');R.gap=await read('Gaps and overlaps');if(R.gap!=='Bill: gap $1,000 to $2,000')bad.push('i560: the approval matrix reads "'+R.gap+'"');
 // Finance Calendar
 await go('fincal');await click('Load the standard calendar');R.cad=await read('By cadence');if(R.cad!=='Daily 2 · Weekly 3 · Monthly 6 · Quarterly 4 · Annual 6')bad.push('i560: the Finance Calendar reads "'+R.cad+'"');
 // Section 179 & MACRS
 await go('sec179');await fill('Asset','Plant laptop');await fill('Cost ($)','10000');await fill('Business use (%)','100');await fill('Method','MACRS 5-year');await click('Add the asset');
 R.dep=await read('First-year amount (half-year convention)');if(R.dep!=='$2,000')bad.push('i560: a $10,000 MACRS 5-year asset reads "'+R.dep+'" in year one, wanted $2,000');
 // every new screen opens clean; 390 px holds
 for(const id of NEW){errs.length=0;await go(id);const ok=await p.evaluate(()=>!!document.querySelector('main .x560-tool, main .card-kicker'));if(!ok)bad.push('i560: '+id+' did not render');if(errs.length)bad.push('i560: '+id+' page error '+errs[0]);}
 await p.setViewportSize({width:390,height:844});R.wide=[];for(const id of ['rulebook','modelhub','closesign','firmdec']){await go(id);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)R.wide.push(id+' '+w);}if(R.wide.length)bad.push('i560: runs off the edge at 390 px: '+R.wide.join(', '));
 await p.setViewportSize({width:1300,height:900});
 // the chart kit
 let ck=null;for(const h of ['dash','drlive','ceo','coreport','keyind']){await go(h);await sleep(1800);ck=await p.evaluate(()=>{const s=document.querySelector('svg[data-ck560]');return s?{role:s.getAttribute('role'),label:s.getAttribute('aria-label')||'',tab:s.getAttribute('tabindex')}:null});if(ck)break;}
 R.chart=ck;if(!ck||ck.role!=='img'||!ck.label||ck.tab!=='0')bad.push('i560: no chart carries the kit ('+JSON.stringify(ck)+')');
 else{await p.focus('svg[data-ck560]');await p.keyboard.press('t');await sleep(400);R.pop=await p.evaluate(()=>{const e=document.getElementById('ck560pop');return e?e.getAttribute('aria-label'):''});if(!/as a table$/.test(R.pop||''))bad.push('i560: T on a chart does not open its table');
  await p.keyboard.press('Escape');await sleep(300);if(await p.evaluate(()=>!!document.getElementById('ck560pop')))bad.push('i560: Escape does not close the chart table');}
 if(errs.length)bad.push('i560: page error '+errs[0]);
}catch(e){bad.push('i560: run failed: '+String(e.message).slice(0,200))}finally{if(b)await b.close()}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('i560: name '+((R.title||'').endsWith(PN)?'on the tab':'missing')+' · rules '+R.rules+' · ask '+(/T1/.test(R.ask||'')?'names T1':'no')+' · repeat '+R.repeat+' · gap '+R.gap+' · calendar '+R.cad+' · year one '+R.dep+' · chart '+(R.chart?'kit on':'none')+' · MES '+R.mes+' · people eNPS '+R.enps+' · pool '+R.pool+' · faults '+bad.length);
if(bad.length){bad.forEach(x=>console.log(x));process.exitCode=1}})();
