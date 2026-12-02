// Item 530 Pass 4 · no decision without a first action: node decide.js <index-url> <out.json>
// Known answers: a decision with a reason but no first action is refused; one with a first action and no valid date is refused;
// one with both is recorded and its row shows the first action and the date.
const {chromium}=require('playwright');const fs=require('fs');const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[];const R={};const errs=[];let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,120)));
// Pass 2: Today opens with one result, one number and three actions, read from Finance settings, the receipts and the Brain
{const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,120)));await q.goto(URL_.replace(/#.*$/,'')+'#dash',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
 const f=await q.evaluate(()=>{const c=document.querySelector('main .dash-focus');if(!c)return null;const cards=[...document.querySelectorAll('main .card')].filter(x=>x.offsetParent);const fin=window.DashFin?window.DashFin.read():null;return {first:cards[0]===c,result:c.querySelector('.focus-result').textContent,number:c.querySelector('.focus-number').textContent,acts:[...c.querySelectorAll('.focus-act')].map(x=>x.textContent.trim()),q1:fin&&fin.q?fin.q[0]:null}});R.focus=f;
 if(!f)bad.push('decide: Today has no one-result card');else{if(!f.first)bad.push('decide: the one-result card is not the first card on Today');const want='$'+Number(f.q1||0).toLocaleString('en-US');if(f.result.indexOf(want)<0)bad.push('decide: the focus result reads "'+f.result+'", wanted the Finance settings target '+want);if(!/^\$[\d,]+$/.test(f.number.trim()))bad.push('decide: the focus number reads '+f.number);if(f.acts.length>3)bad.push('decide: the card lists '+f.acts.length+' actions, wanted at most three');}
 await q.close();}
await p.goto(URL_.replace(/#.*$/,'')+'#decisions',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await p.evaluate(()=>{location.hash='decisions'});await sleep(1500);
// Pass 6: the Outcome lane lists the wins the book proves: a referral on file reads first, and third only at three
{const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,120)));await q.goto(URL_.replace(/#.*$/,'')+'#brnattend',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='brnattend'});await sleep(2500);
 const w=await q.evaluate(()=>[...document.querySelectorAll('main .pf-lane[data-lane="outcome"] .pf-win')].map(e=>e.textContent.trim()));R.wins=w;
 if(!w.some(x=>/^First invoice paid/.test(x)))bad.push('decide: the Outcome lane does not list the first invoice paid ('+w.length+' wins)');
 if(!w.some(x=>/^First referral/.test(x)))bad.push('decide: the Outcome lane does not list the first referral');
 if(w.some(x=>/^Third referral/.test(x)))bad.push('decide: the Outcome lane lists a third referral with fewer than three on file');
 await q.close();}
// Pass 5: the Success Model library: the CRM and the eleven standalones, each graded from the book, with three known answers read from the stored book
{const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,120)));await q.goto(URL_.replace(/#.*$/,'')+'#fndxmindset',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='fndxmindset'});await sleep(2500);
 let bk=null;for(let i=0;i<20&&!bk;i++){bk=await q.evaluate(()=>{try{const r=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');return r&&r.data?{setAside:Number(r.data.setAside)||0,sec:(r.data.ctoSec||[]).map(x=>!!x.done),deals:(r.data.deals||[]).length}:null}catch(e){return null}});if(!bk)await sleep(500);}
 const L=await q.evaluate(()=>({line:(document.querySelector('main .success-line')||{}).textContent||'',m:[...document.querySelectorAll('main .smodel')].map(m=>({id:m.dataset.model,grade:m.querySelector('.smodel-grade').textContent.trim(),acts:m.querySelectorAll('.smodel-act').length,c:[...m.querySelectorAll('.smodel-check')].map(c=>({s:c.dataset.state,t:c.textContent.trim()}))}))}));R.models=L.line;
 const want=['crm','command','books','growth','projects','people','learn','portal','legal','acquisitions','connectors','mentorship'];const ids=L.m.map(x=>x.id);
 if(want.some(w=>ids.indexOf(w)<0)||ids.length!==12)bad.push('decide: the Success Model library shows '+ids.length+' models ('+ids.join(',')+'), wanted the CRM and the eleven standalones');
 L.m.forEach(x=>{if(x.acts<3||x.acts>5)bad.push('decide: model '+x.id+' lists '+x.acts+' critical activities, wanted 3 to 5');const a=x.c.filter(c=>c.s==='met').length,b=x.c.filter(c=>c.s!=='notrun').length;const g=b?new RegExp('^'+a+' of '+b+' met'):/^Not run/;if(!g.test(x.grade))bad.push('decide: model '+x.id+' grades "'+x.grade+'" but its rows read '+a+' of '+b+' met');});
 const row=(id,re)=>{const x=L.m.find(m=>m.id===id);return x?x.c.find(c=>re.test(c.t)):null};
 if(!bk)bad.push('decide: the stored book could not be read for the Success Model known answers');else{
  const sa=row('books',/tax set-aside/);const ws=bk.setAside>0?'met':'open';if(!sa||sa.s!==ws)bad.push('decide: the Books model reads the tax set-aside as '+(sa?sa.s:'missing')+', the book holds $'+bk.setAside+' (wanted '+ws+')');
  const sc=row('connectors',/security control/);const wc=bk.sec.length?(bk.sec.every(Boolean)?'met':'open'):'notrun';if(!sc||sc.s!==wc)bad.push('decide: the Systems model reads the security controls as '+(sc?sc.s:'missing')+', wanted '+wc);
  const dl=row('acquisitions',/stage/);const wd=bk.deals?'met|open':'notrun';if(!dl||!new RegExp('^('+wd+')$').test(dl.s))bad.push('decide: the Deals model reads '+(dl?dl.s:'missing')+' with '+bk.deals+' deals on the book');}
 if(/R\x6fbbins|T\x6fny|“|”/.test(JSON.stringify(L)))bad.push('decide: the Success Model library names a person or carries a quote');
 await q.close();}
// Pass 2b: each of the eleven standalone homes leads with one result, one number and three actions, read from its Success Model; a customer book shows none
{const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,120)));await q.goto(URL_.replace(/#.*$/,'')+'#fndxmindset',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='fndxmindset'});await sleep(2500);
 const lib=await q.evaluate(()=>[...document.querySelectorAll('main .smodel')].map(m=>({id:m.dataset.model,grade:m.querySelector('.smodel-grade').textContent.trim(),txt:m.textContent})));
 const HOME={cmdxcommand:'command',qbxhome:'books',salxcontacts:'growth',prjxeng:'projects',hrxpeople:'people',lrnhub:'learn',cpxportal:'portal',cmpxentity:'legal',acqhub:'acquisitions',connxhub:'connectors',mentxdash:'mentorship'};let okH=0,okF=0;
 for(const [v,id] of Object.entries(HOME)){await q.evaluate(h=>{location.hash=h},v);await sleep(1600);
  const r=await q.evaluate(()=>{const c=document.querySelector('main .sa-focus');if(!c)return null;const top=c.getBoundingClientRect().top;const above=[...document.querySelectorAll('main .m-scroll .card')].filter(x=>x!==c&&!c.contains(x)&&x.getBoundingClientRect().height>0&&x.getBoundingClientRect().top<top-1).length;return {model:c.dataset.model,result:c.querySelector('.sa-focus-result').textContent.trim(),number:c.querySelector('.sa-focus-number').textContent.trim(),acts:c.querySelectorAll('.sa-focus-act').length,above}});
  // Pass 2c: the home is folded beneath its card until the fold is pressed
  if(r){const f0=await q.evaluate(()=>{const sc=document.querySelector('main .m-scroll');return [...sc.children].filter(x=>!x.matches('.sa-focus')&&!x.querySelector('.sa-focus')&&x.getBoundingClientRect().height>0).length});await q.locator('main .sa-fold-btn').click();await sleep(450);const f1=await q.evaluate(()=>{const sc=document.querySelector('main .m-scroll');return [...sc.children].filter(x=>!x.matches('.sa-focus')&&!x.querySelector('.sa-focus')&&x.getBoundingClientRect().height>0).length});
   if(f0!==0)bad.push('decide: a standalone home does not fold beneath its result card ('+v+' shows '+f0+' block(s))');else if(!(f1>0))bad.push('decide: a standalone home does not open when its fold is pressed ('+v+')');else okF++;}
  const L=lib.find(x=>x.id===id);
  if(!r){bad.push('decide: a standalone home shows no result card ('+v+')');continue;}
  if(r.model!==id)bad.push('decide: a standalone home shows the wrong model ('+v+' reads '+r.model+', wanted '+id+')');
  else if(r.acts!==3)bad.push('decide: a standalone home shows '+r.acts+' actions, wanted three ('+v+')');
  else if(r.above)bad.push('decide: a standalone home shows '+r.above+' card(s) above its result card ('+v+')');
  else if(!L||!L.txt.includes(r.result))bad.push('decide: a standalone home shows a result its model does not hold ('+v+')');
  else if(!(L.grade.startsWith(r.number+' met')||(r.number==='Not run'&&/^Not run/.test(L.grade))))bad.push('decide: a standalone home shows the number '+r.number+' where its model grades '+L.grade+' ('+v+')');
  else okH++;}
 R.homes=okH;R.folds=okF;await q.close();
 const cx=await b.newContext({viewport:{width:1400,height:950}});await cx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");const c=await cx.newPage();await c.goto(URL_.replace(/#.*$/,'')+'?book=customer#qbxhome',{timeout:120000});await c.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 if(await c.evaluate(()=>!!document.querySelector('main .sa-focus')))bad.push('decide: a standalone home card shows in a customer book');await cx.close();}
// Pass 7: the seven forces, each with its home, and the loyalty reading the Client interest first seat reads; known answers from the stored book
{const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,120)));await q.goto(URL_.replace(/#.*$/,'')+'#fndxmindset',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='fndxmindset'});await sleep(2500);
 let bk=null;for(let i=0;i<20&&!bk;i++){bk=await q.evaluate(()=>{try{const r=JSON.parse(localStorage.getItem('dashrite.book.v8')||'null');if(!r||!r.data)return null;const d=r.data;const paid={};(d.invoices||[]).filter(i=>i&&!i.example&&/paid/i.test(String(i.status))).forEach(i=>{const c=String(i.customer||'').trim();if(c)paid[c]=(paid[c]||0)+1});const sc=(d.feedback||[]).filter(f=>f&&f.score!==null&&f.score!==undefined&&f.score!==''&&isFinite(Number(f.score))).length+(d.surveys||[]).filter(x=>x&&/client/i.test(String(x.audience))&&Number(x.replies)>0&&x.score!==null&&x.score!==undefined&&x.score!==''&&isFinite(Number(x.score))).length;return {cust:Object.keys(paid).length,rep:Object.keys(paid).filter(c=>paid[c]>=2).length,scores:sc,setAside:Number(d.setAside)||0}}catch(e){return null}});if(!bk)await sleep(500);}
 const F=await q.evaluate(()=>[...document.querySelectorAll('main .force-row')].map(r=>({s:r.dataset.state,v:r.dataset.view,t:r.textContent.trim()})));R.forces=F.map(x=>x.s).join(',');
 if(F.length!==7)bad.push('decide: the seven forces card shows '+F.length+' forces');
 F.forEach((x,i)=>{if(!/^(strong|gap|blind)$/.test(x.s)||!x.v)bad.push('decide: force '+(i+1)+' has no state or no home');});
 if(bk&&F[4]&&bk.setAside<=0&&F[4].s==='strong')bad.push('decide: financial analysis reads strong with $0 set aside');
 const c7=q.locator('main .force-row[data-view="fndxclient"] button');if(await c7.count()!==1)bad.push('decide: the seventh force has no way to the Client interest first seat');else{await c7.click();await sleep(2000);
  const L=await q.evaluate(()=>{const c=document.querySelector('main .loyalty-card');return c?{state:c.dataset.state,rows:[...c.querySelectorAll('.loyalty-row')].map(r=>({s:r.dataset.state,t:r.textContent.trim()}))}:null});R.loyalty=L&&L.state;
  if(!L)bad.push('decide: the Client interest first seat shows no loyalty reading');else if(bk){const ws=bk.scores?'(strong|gap)':'blind';if(!new RegExp('^'+ws+'$').test(L.state))bad.push('decide: the loyalty reading is '+L.state+' with '+bk.scores+' client scores on the book (wanted '+ws+')');
   const r0=L.rows[0]||{t:''};if(bk.cust&&r0.t.indexOf(bk.rep+' of '+bk.cust+' paying')<0)bad.push('decide: repeat clients read "'+r0.t.slice(0,80)+'", the invoices give '+bk.rep+' of '+bk.cust);}}
 if(!bk)bad.push('decide: the stored book could not be read for the forces known answers');
 await q.close();}
// Pass 3: every objective carries its result, purpose and action plan
{const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message.slice(0,120)));await q.goto(URL_.replace(/#.*$/,'')+'#okr',{timeout:120000});await q.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await q.evaluate(()=>{location.hash='okr'});await sleep(1500);
 const fill=async(sel,v)=>{const l=q.locator('main '+sel).first();await l.fill(v);await l.dispatchEvent('change');await sleep(300);};const note=()=>q.evaluate(()=>(document.querySelector('main .okr-rpm-note')||{}).textContent||'');
 if(await q.locator('main .okr-act').count()<3)bad.push('decide: the first objective has no three-step action plan');else{
  await fill('.okr-act','Book two discovery calls');const n1=await note();R.rpm1=n1;if(!/Incomplete/.test(n1)||!/purpose/.test(n1))bad.push('decide: an objective with an action and no purpose reads "'+n1+'", wanted incomplete');
  await fill('.okr-purpose','Revenue that does not depend on one client');const n2=await note();R.rpm2=n2;if(!/Result, purpose and plan in place/.test(n2))bad.push('decide: an objective with a purpose and an action reads "'+n2+'"');
  const ln=await q.evaluate(()=>(document.querySelector('main .okr-rpm-line')||{}).textContent||'');if(!/^1 of \d+ objective/.test(ln.trim()))bad.push('decide: the objectives line reads "'+ln.slice(0,60)+'", wanted 1 of N');}
 await q.close();}
const set=async(sel,v)=>{const l=p.locator('main '+sel).first();await l.fill(v);await l.dispatchEvent('change');await sleep(150);};
const rows=()=>p.evaluate(()=>document.querySelectorAll('main .dec-first-line').length);const rec=async()=>{await p.locator('main button',{hasText:'Record it'}).first().click();await sleep(700);};
const n0=await rows();R.before=n0;
await set('input[aria-label="One sentence"]','Plant decision: open the Tampa market');await set('input[aria-label="The reasoning you want to be held to"]','Three referrals asked for it');await rec();
await set('input.dec-first-date','2026-12-02');await rec();
const n1=await rows();if(n1!==n0)bad.push('decide: a decision with no first action was recorded ('+n0+' to '+n1+')');
await set('input.dec-first','Call the first referral');await set('input.dec-first-date','tomorrow');await rec();
const n2=await rows();if(n2!==n0)bad.push('decide: a decision whose first action has no valid date was recorded');
await set('input.dec-first-date','2026-12-02');await rec();
const n3=await rows();R.after=n3;if(n3!==n0+1)bad.push('decide: a decision with a first action and a date was not recorded ('+n0+' to '+n3+')');
const t=await p.evaluate(()=>[...document.querySelectorAll('main .dec-first-line')].map(e=>e.textContent));if(!t.some(x=>/Call the first referral/.test(x)&&/2026-12-02/.test(x)))bad.push('decide: the recorded row does not show its first action and date');
}catch(e){bad.push('decide run failed: '+String(e.message||e).replace(/\s+/g,' ').replace(/"/g,"'").slice(0,200));}finally{if(b)await b.close();}
if(errs.length)bad.push('decide: page error '+errs[0]);R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('decide: '+(bad.length?'faults '+bad.join('; '):'Success Model library: '+R.models+'; '+R.homes+' standalone homes lead with their result, number and three actions, and '+R.folds+' fold beneath it; seven forces '+R.forces+'; loyalty '+R.loyalty+'; '+(R.wins?R.wins.length:0)+' wins proved by the book; objectives need a purpose and an action; Today opens with one result ('+(R.focus&&R.focus.result)+'), one number and '+(R.focus?R.focus.acts.length:0)+' actions; no first action refused; no valid date refused; first action and date recorded and shown'));process.exit(bad.length?1:0);})();
