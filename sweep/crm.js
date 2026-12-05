// Item 539 Passes 3, 4 and 6 · node sweep/crm.js <index-url> <label-screens.json> <out.json> [--survey <all-screens.json>]
// Known answers, each read off the screen:
//  · labels: no control on a screen that carries a named route reads only Open, Go or View, and no named route is blank.
//  · lead score: every HOT Leads row carries a score, and the score agrees with its own parts and with the row it sits on
//    (tier, verified, named decision maker, email, phone); the client book's rows carry one too.
//  · rules: a rule only proposes. The Approval queue lists proposals and nothing is decided until Approve is pressed; one press
//    decides exactly that proposal and writes it to the Decided list.
//  · tickets: a ticket opened at High priority is due by the next day, shows its owner, and closes when set to Closed.
//  · Company performance: the Cash target is the reserve target from Finance settings, and the revenue target reads Blind before 2027.
const {chromium}=require('playwright');const fs=require('fs');
const [URL_,LIST,OUT]=process.argv.slice(2);const SURVEY=process.argv.indexOf('--survey')>0?process.argv[process.argv.indexOf('--survey')+1]:null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const base=URL_.replace(/#.*$/,'');
const INIT="try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;";
(async()=>{const bad=[];const R={};const errs=[];let b;try{b=await chromium.launch();
const fresh=async(h)=>{const ctx=await b.newContext({viewport:{width:1400,height:950}});await ctx.addInitScript(INIT);const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,140)));await p.goto(base+'#'+h,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await p.evaluate(x=>{location.hash=x},h);await sleep(1800);return {ctx,p}};
const go=async(p,h,ms)=>{await p.evaluate(x=>{location.hash=x},h);await sleep(ms||1200)};
const readLabels=p=>p.evaluate(()=>{const m=document.querySelector('main');if(!m)return {vague:[],blank:0,named:0};const vis=e=>!!e.offsetParent;const vague=[...m.querySelectorAll('button,a,[role=button]')].filter(e=>vis(e)&&!e.closest('#drArea')).map(e=>(e.innerText||'').replace(/\s+/g,' ').trim()).filter(t=>/^(Open|Go|View|Go to)( [→›])?$/i.test(t));const to=[...m.querySelectorAll('.drn-to')].filter(e=>vis(e.parentElement));return {vague,blank:to.filter(e=>!e.textContent.trim()).length,named:to.length}});
// ---- labels (Pass 3)
{const {ctx,p}=await fresh('dash');
 if(SURVEY){const all=JSON.parse(fs.readFileSync(SURVEY,'utf8'));const host=[];for(const v of all){await go(p,v,700);const r=await readLabels(p);if(r.named)host.push(v);}fs.writeFileSync(LIST,JSON.stringify(host));console.log('crm: survey wrote '+host.length+' screens');await b.close();return;}
 const list=JSON.parse(fs.readFileSync(LIST,'utf8'));let named=0;
 for(const v of list){await go(p,v,1200);const r=await readLabels(p);named+=r.named;if(r.vague.length)bad.push('crm: a control reads only "'+r.vague[0]+'" on '+v+' ('+r.vague.length+' such)');if(r.blank)bad.push('crm: a control on '+v+' names no target ('+r.blank+' blank)');}
 R.labelScreens=list.length;R.named=named;if(list.length<10||named<30)bad.push('crm: the label survey read '+list.length+' screens and '+named+' named controls, too few to prove anything');
 await ctx.close();}
// ---- lead score (Pass 4)
{const {ctx,p}=await fresh('salxhotleads');
 const L=await p.evaluate(()=>{const tb=[...document.querySelectorAll('main table, main sc-raw-table')].find(t=>/Decision maker/.test(t.textContent)&&/Score/.test(t.textContent));if(!tb)return null;const H=[...tb.querySelectorAll('th, sc-raw-th')].map(x=>x.textContent.trim());const ix=k=>H.indexOf(k);
  return [...tb.querySelectorAll('tbody tr, sc-raw-tbody sc-raw-tr')].map(tr=>{const td=[...tr.children];const sc=tr.querySelector('.lead-score');const cell=k=>td[ix(k)]||{textContent:'',querySelector:()=>null};
   return {tier:cell('Tier').textContent.trim(),status:cell('Status').textContent.trim(),dm:cell('Decision maker').querySelector('div')?cell('Decision maker').querySelector('div').textContent.trim():'',email:[...cell('Email').querySelectorAll('a[href^="mailto:"]')].some(a=>/@/.test(a.getAttribute('href'))),phone:(cell('Phone').textContent||'').replace(/\D/g,'').length>=7,score:sc?sc.getAttribute('data-score'):null,why:sc?sc.title:''}})});
 if(!L)bad.push('crm: the HOT Leads table carries no Score column');else{R.leads=L.length;let ok=0;const seen=new Set();
  for(const r of L){if(r.score===null){bad.push('crm: a HOT Leads row carries no lead score');break;}
   const m=r.why.match(/^Fit (\d+) of 70 \(tier (\d+), verified (\d+), named (\d+), email (\d+), phone (\d+)\) · Engagement (\d+) of 30/);
   if(!m){bad.push('crm: a lead score does not state its parts ("'+r.why.slice(0,60)+'")');break;}
   const [F,t,v,n,e,ph,E]=m.slice(1).map(Number);const want={tier:{A:25,B:15,C:8}[r.tier]||0,ver:/^Verified/.test(r.status)?15:/^Verify first/.test(r.status)?8:/^Pending/.test(r.status)?3:0,named:r.dm&&r.dm!=='—'?10:0,email:r.email?12:0,phone:r.phone?8:0};
   if(F!==t+v+n+e+ph||Number(r.score)!==F+E||t!==want.tier||v!==want.ver||n!==want.named||e!==want.email||ph!==want.phone){bad.push('crm: a lead score does not agree with its parts (row reads '+r.score+', parts '+[t,v,n,e,ph,E].join('+')+', the row itself gives '+[want.tier,want.ver,want.named,want.email,want.phone].join('+')+')');break;}
   ok++;seen.add(r.score);}
  R.leadsOk=ok;if(L.length<150)bad.push('crm: the HOT Leads table shows '+L.length+' rows, fewer than the 150 the check needs');if(seen.size<3)bad.push('crm: the lead scores take '+seen.size+' value(s), so they cannot be worked out per lead');}
 await go(p,'salxcontacts',1500);const c=await p.evaluate(()=>[...document.querySelectorAll('main .lead-score')].map(e=>e.getAttribute('data-score')));R.clientScores=c.length;if(!c.length||c.some(x=>!/^\d+$/.test(String(x))))bad.push('crm: a row on Clients & prospects carries no lead score');
 await ctx.close();}
// ---- rules (Pass 4)
{const {ctx,p}=await fresh('approvals');await sleep(2500);
 const r0=await p.evaluate(()=>({props:[...document.querySelectorAll('main .rule-prop')].map(e=>e.dataset.key),done:document.querySelectorAll('main .rule-done').length,rules:document.querySelectorAll('main .dash-rules > div button').length}));R.rules=r0;
 if(!r0.rules)bad.push('crm: the Approval queue shows no rules');
 if(r0.done)bad.push('crm: a rule acted before anyone approved it ('+r0.done+' decided on a fresh book)');
 if(!r0.props.length)bad.push('crm: no rule proposes a step on the seed book, so approval cannot be proved');
 else{await p.locator('main .rule-prop').first().locator('.rule-approve').click();await sleep(1500);
  const r1=await p.evaluate(()=>({props:[...document.querySelectorAll('main .rule-prop')].map(e=>e.dataset.key),done:[...document.querySelectorAll('main .rule-done')].map(e=>e.textContent)}));
  if(r1.props.indexOf(r0.props[0])>=0)bad.push('crm: an approved proposal is still waiting');
  if(r1.done.length!==1||!/Approved/.test(r1.done[0]))bad.push('crm: one approval wrote '+r1.done.length+' decided line(s), wanted one');}
 await ctx.close();}
// ---- tickets (Pass 4)
{const {ctx,p}=await fresh('cpxportal');
 if(await p.locator('main .sa-fold-btn').count()&&!(await p.locator('main .tk-subject').isVisible())){await p.locator('main .sa-fold-btn').first().click();await sleep(600);}   // the portal home is folded beneath its result card until the fold is pressed
 if(!await p.locator('main .dash-tickets').count())bad.push('crm: the Client Portal carries no ticket queue');
 else{await p.locator('main .tk-subject').fill('Sweep ticket');await p.locator('main .tk-subject').dispatchEvent('change');await sleep(300);
  await p.locator('main .tk-priority').selectOption('High');await sleep(300);await p.locator('main .tk-owner').selectOption('Bookkeeper');await sleep(300);
  await p.locator('main .tk-add').click();await sleep(1200);
  const t=await p.evaluate(()=>{const r=[...document.querySelectorAll('main .tk-row')].find(x=>/Sweep ticket/.test(x.textContent));if(!r)return null;const d=new Date();d.setDate(d.getDate()+1);const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return {due:r.dataset.due,want:iso,owner:r.querySelector('.tk-rowowner').value,status:r.querySelector('.tk-status').value,late:r.querySelector('.tk-late').textContent.trim()}});R.ticket=t;
  if(!t)bad.push('crm: a ticket opened in the Client Portal did not appear in the queue');
  else{if(t.due!==t.want)bad.push('crm: a new High ticket is due by '+t.due+', wanted '+t.want+' (one day from today)');if(t.owner!=='Bookkeeper')bad.push('crm: a new ticket shows owner '+t.owner+', wanted the owner chosen (Bookkeeper)');if(t.status!=='Open')bad.push('crm: a new ticket opens as '+t.status);if(t.late)bad.push('crm: a ticket due tomorrow reads '+t.late);
   /* Item 549: Today's Tickets box reads the same queue. Its open count is the queue's own, and the new High ticket is listed with its owner */
   const qOpen=await p.evaluate(()=>[...document.querySelectorAll('main .tk-row .tk-status')].filter(x=>x.value!=='Closed').length);
   const readTk=async()=>{await p.evaluate(()=>{location.hash='dash'});await sleep(1800);return p.evaluate(()=>{const c=document.querySelector('main .dash-todaytk');return c?{line:c.querySelector('.ttk-line').textContent.trim(),rows:[...c.querySelectorAll('.ttk-row')].map(x=>x.textContent.replace(/\s+/g,' ').trim())}:null})};
   const back=async()=>{await p.evaluate(()=>{location.hash='cpxportal'});await sleep(1500);if(await p.locator('main .sa-fold-btn').count()&&!(await p.locator('main .tk-subject').isVisible())){await p.locator('main .sa-fold-btn').first().click();await sleep(600);}};
   const tk=await readTk();R.todayTk=tk;
   if(!tk)bad.push('crm: Today carries no Tickets box');
   else{if(tk.line.indexOf(qOpen+' open \u00b7 ')!==0)bad.push('crm: the Tickets box on Today reads "'+tk.line+'", wanted '+qOpen+' open, as the Client Portal queue holds');
    if(qOpen<=3&&!tk.rows.some(x=>/Sweep ticket/.test(x)&&/High priority/.test(x)&&/Bookkeeper/.test(x)))bad.push('crm: the Tickets box on Today does not list the new High ticket with its owner');}
   await back();
   await p.locator('main .tk-row',{hasText:'Sweep ticket'}).locator('.tk-status').selectOption('Closed');await sleep(1000);
   const st=await p.evaluate(()=>{const r=[...document.querySelectorAll('main .tk-row')].find(x=>/Sweep ticket/.test(x.textContent));return r?r.querySelector('.tk-status').value:null});if(st!=='Closed')bad.push('crm: a ticket set to Closed reads '+st);
   const tk2=await readTk();R.todayTk2=tk2;if(tk2&&tk2.rows.some(x=>/Sweep ticket/.test(x)))bad.push('crm: the Tickets box on Today still lists a closed ticket');}}
 await ctx.close();}
// ---- Company performance targets (Pass 6)
{const {ctx,p}=await fresh('coreport');
 const c=await p.evaluate(()=>{const fin=window.DashFin?window.DashFin.read():null;const tb=[...document.querySelectorAll('main table, main sc-raw-table')].find(t=>/Target · Finance settings/.test(t.textContent));if(!tb||!fin)return null;const rows=[...tb.querySelectorAll('tbody tr, sc-raw-tbody sc-raw-tr')].map(tr=>[...tr.children].map(x=>x.textContent.trim()));return {reserve:fin.reserveTarget,cash:(rows.find(r=>/^Cash/.test(r[0]))||[])[2],rev:(rows.find(r=>/^Revenue/.test(r[0]))||[])[2],year:new Date().getFullYear()}});R.cop=c;
 if(!c)bad.push('crm: Company performance shows no Finance settings target column');
 else{const n=Number(String(c.cash||'').replace(/[^0-9.\-]/g,''));if(!(Math.abs(n-Math.round(Number(c.reserve)))<=1))bad.push('crm: the Cash target on Company performance reads '+c.cash+', Finance settings hold a reserve target of $'+Math.round(c.reserve));
  if(c.year<2027&&c.rev!=='Blind')bad.push('crm: the revenue target on Company performance reads '+c.rev+' before the 2027 plan starts, wanted Blind');}
 await ctx.close();}
}catch(e){bad.push('crm: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
const real=errs.filter(e=>!/fetch|Failed to load|CORS|network/i.test(e));if(real.length)bad.push('crm: page error: '+real[0]);
fs.writeFileSync(OUT,JSON.stringify({bad,R},null,1));
if(bad.length){console.log(bad.join(' | '));process.exit(1);}
console.log('crm: '+R.labelScreens+' screens, '+R.named+' named controls, none reads only Open, Go or View; '+R.leadsOk+' lead scores agree with their parts; a rule waits for approval; a High ticket is due tomorrow and shows on the Today Tickets box until it closes; Cash target reads Finance settings');})();
