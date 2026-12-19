// Item 576 · Dash Publishing, the standalone with its own sign-in. Known answers on the sample house and on a stand-in for the sign-in
// library (the real access rules are proved in dash-api supabase/test_006.sh against Postgres).
//   node sweep/publishing.js <base-url-ending-in-slash>
// Prints one line per fault, each starting "publishing: ", then "publishing: N fault(s)". Exit 1 on any fault.
// Sample known answers (Item 634): royalties on file $412.80 + $326.40 + $98.10 + $81.30 (page reads) + $60.00 = $978.60; costs $450 + $600 + $295 = $1,345.00;
// profit is after the authors' share, so it reads Blind (the second author's novel has no rate). Book One: $918.60 less 50% ($459.30) less $1,050.00: $590.70 to earn out. Author A's share is 50% of
// $918.60 = $459.30. Author B's only title has no share on file, so their figure reads Blind, never $0.00.
const {chromium}=require('playwright');
const BASE=process.argv[2];const F=[];const bad=s=>F.push('publishing: '+s);
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
const ON={ok:true,accounts:{enabled:true,supabaseUrl:'https://x.supabase.co',supabaseAnonKey:'anon'},billing:{enabled:false},products:{}};
const FAKE=`window.__calls=[];window.supabase={createClient:function(){var DB={pub_operators:[],pub_houses:[{id:'h1',name:'Dash Publishing LLC',imprint:'Dash Publishing',active:true,ein_on_file:false}],pub_people:[{id:'p1',house_id:'h1',user_id:'u1',email:'owner@pub.test',name:'Olive Owner',role:'owner',active:true}],pub_items:[{id:'t1',house_id:'h1',kind:'title',title_id:null,author_id:'p1',entered_by:'p1',version:1,data:{title:'Real Book',status:'Live',split:50}}],pub_log:[]};
function q(t){var rows=DB[t]||[],op='select';var b={select:function(){return b},eq:function(){return b},order:function(){return b},limit:function(){return b},insert:function(x){op='insert';window.__calls.push(['insert',t,x]);return b},update:function(x){op='update';window.__calls.push(['update',t,x]);return b},delete:function(){op='delete';return b},then:function(r,j){return Promise.resolve({data:op==='select'?rows:(op==='update'||op==='delete'?[{id:'x'}]:null),error:null}).then(r,j)}};return b}
return {auth:{getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'owner@pub.test'}}}})},signOut:function(){return Promise.resolve()},signInWithOtp:function(){return Promise.resolve({})}},from:q,rpc:function(n,a){window.__calls.push(['rpc',n,a]);return Promise.resolve({data:n==='pub_claim'?0:true,error:null})}}}};`;
const FAKE_OUT=FAKE.replace("getSession:function(){return Promise.resolve({data:{session:{user:{id:'u1',email:'owner@pub.test'}}}})}","getSession:function(){return Promise.resolve({data:{session:null}})}").replace("signInWithOtp:function(){return Promise.resolve({})}","signInWithOtp:function(a){window.__calls.push(['otp',a]);return Promise.resolve({})},signUp:function(a){window.__calls.push(['otp',a]);return Promise.resolve({data:{user:{identities:[{}]}}})}");
(async()=>{const b=await chromium.launch();
 async function page(cfg,lib,o){o=o||{};const ctx=await b.newContext({viewport:{width:1200,height:900}});if(o.store!=null)await ctx.addInitScript(v=>{try{localStorage.setItem('dash-publishing-place',v)}catch(e){}},o.store);
  await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:cfg,headers:{'access-control-allow-origin':'*'}}));
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:lib||FAKE,contentType:'application/javascript'}));
  const p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  p.on('download',d=>{p.__dl=(p.__dl||0)+1});
  await p.goto(BASE+'app-publishing.html'+(o.hash||''),{waitUntil:'load'});await p.waitForTimeout(700);return p}
 const main=p=>p.innerText('main');const nav=async(p,n)=>{await p.click('nav button:text-is("'+n+'")');await p.waitForTimeout(120)};
 const navs=p=>p.$$eval('nav button',e=>e.map(x=>x.textContent));
 const as=async(p,id)=>{await p.selectOption('select[aria-label="View the sample as"]',id);await p.waitForTimeout(150)};
 const tileVal=(p,l)=>p.evaluate(l=>{const t=document.querySelector('[data-tile="'+l+'"] .stat');return t?t.textContent:''},l);
 try{
  // 1 · accounts off: the page says so and offers the sample
  let p=await page(OFF);
  if(!(await main(p)).includes('Sign-in is not switched on yet'))bad('with accounts off the page does not say sign-in is off');
  await p.click('button:has-text("Open the sample house")');await p.waitForTimeout(250);
  // 1b · the Standalone Standard (Item 577): the kit is loaded, Needs you opens the screen that clears it, Jump to opens a title's page
  const kit=await p.evaluate(()=>!!window.DashShell&&document.body.classList.contains('dk')&&!!document.querySelector('.dk-rail'));if(!kit)bad('the page does not carry the DashRite standalone kit (dash-theme.css, dash-shell.js, the rail)');
  if(!(await main(p)).includes('1 launch task is overdue'))bad('Needs you does not list the overdue launch task');
  else{await p.click('.needs button:has-text("1 launch task is overdue")');await p.waitForTimeout(150);if(!(await p.innerText('#pageTitle')).includes('Launches'))bad('the Needs you line does not open Launches')}
  await p.keyboard.press('Control+k');await p.waitForTimeout(150);await p.fill('.dk-pal input','Book One');await p.keyboard.press('Enter');await p.waitForTimeout(200);
  if(!(await p.innerText('#pageTitle')).includes('The Sample Guide, Book One'))bad('Jump to does not open the title page');
  else{const tp=await main(p);if(!tp.includes('$590.70 to earn out'))bad('the title page does not read $590.70 to earn out');if(!tp.includes('Send')&&!tp.includes('Empty: no launch task'))bad('the title page has no launch task card')}
  await nav(p,'Today');
  // 2 · the owner: profit to date and earn-out, worked from the lines
  if((await tileVal(p,'Profit to date'))!=='Blind')bad('the owner\'s profit to date reads '+(await tileVal(p,'Profit to date'))+', wanted Blind (the second author\'s novel has no rate on file)');
  await nav(p,'Costs & profit');if(!(await main(p)).includes('$590.70 to earn out'))bad('Book One does not read $590.70 to earn out ($918.60 less the author\'s $459.30 against $1,050.00)');
  // 3 · staff: no money anywhere, readers yes
  await as(p,'p2');let n=await navs(p);
  if(n.includes('Royalties')||n.includes('Costs & profit'))bad('staff see a money section: '+n.join(', '));
  if(!n.includes('Readers'))bad('staff have no Readers section');
  for(const x of n){await nav(p,x);const t=await main(p);if(/\$\d/.test(t)&&x!=='Titles')bad('staff read a dollar figure on '+x)}
  await nav(p,'Titles');if(/Royalties to date/.test(await main(p)))bad('staff read royalties on Titles');
  // 4 · author A: only their own titles and their share; author B: Blind, never $0.00
  await as(p,'p3');n=await navs(p);
  if(n.includes('Readers')||n.includes('Costs & profit')||n.includes('People'))bad('an author sees a section that is not theirs: '+n.join(', '));
  if((await tileVal(p,'My royalties to date'))!=='$459.30')bad('author A\'s royalties read '+(await tileVal(p,'My royalties to date'))+', wanted $459.30 (50% of $918.60, page reads included)');
  await nav(p,'Titles');if((await main(p)).includes('A Second Author'))bad('author A reads author B\'s title');
  await nav(p,'Royalties');if((await main(p)).includes('$60.00'))bad('author A reads author B\'s royalty line');
  await as(p,'p4');if((await tileVal(p,'My royalties to date'))!=='Blind')bad('author B\'s royalties with no share on file read '+(await tileVal(p,'My royalties to date'))+', wanted Blind');
  // 5 · the same rules the database applies (dash-api supabase/test_006.sh)
  const rules=await p.evaluate(()=>{const c=window.__pubCanRead,t={kind:'title',id:'t',author_id:'a1'},m={t:t};return [c('staff','s',{kind:'sale',title_id:'t'},m),c('staff','s',{kind:'cost'},m),c('author','a2',{kind:'sale',title_id:'t'},m),c('author','a1',{kind:'sale',title_id:'t'},m),c('author','a1',{kind:'cost',title_id:'t'},m),c('author','a1',{kind:'reader'},m),c('staff','s',{kind:'reader'},m)]});
  const want=[false,false,false,true,false,false,true];if(JSON.stringify(rules)!==JSON.stringify(want))bad('the reading rules read '+JSON.stringify(rules)+', wanted '+JSON.stringify(want)+' (staff no royalty, staff no cost, another author no royalty, own royalty yes, author no cost, author no readers, staff readers yes)');
  // 6 · an author may add a launch task on their own title, never a royalty; the owner's royalty line needs numbers
  await as(p,'p3');await nav(p,'Launches');await p.fill('input[aria-label="Task"]','Plant launch task');await p.click('button:has-text("Add the task")');await p.waitForTimeout(150);
  if(!(await main(p)).includes('Plant launch task'))bad('an author cannot add a launch task on their own title');
  await as(p,'p1');await nav(p,'Royalties');await p.fill('input[aria-label="Units"]','3');await p.fill('input[aria-label="Royalty received ($)"]','lots');await p.click('button:has-text("Add the line")');await p.waitForTimeout(150);
  if(!(await main(p)).includes('as numbers'))bad('a royalty line with a word for its amount is not refused');
  await p.fill('input[aria-label="Units"]','10');await p.fill('input[aria-label="Royalty received ($)"]','100');await p.click('button:has-text("Add the line")');await p.waitForTimeout(150);
  await nav(p,'Costs & profit');if(!(await main(p)).includes('$540.70 to earn out'))bad('after a $100.00 line on Book One it does not read $540.70 to earn out (half the $100 goes to the author)');
  // 7 · the owner's guards: the last owner, the export
  await nav(p,'People');await p.selectOption('select[aria-label="Role of Sample owner"]','staff');await p.waitForTimeout(150);if(!(await main(p)).includes('at least one owner'))bad('the last owner can be demoted');
  await nav(p,'Settings & export');await p.click('button:has-text("Download the six files")');await p.waitForTimeout(600);if((p.__dl||0)<6)bad('the export gave '+(p.__dl||0)+' files, wanted 6');
  const d0=p.__dl||0;await p.click('button:has-text("Launch calendar")');await p.waitForTimeout(300);if((p.__dl||0)!==d0+1)bad('the launch calendar file did not download');
  await nav(p,'Data & privacy');if(!(await main(p)).includes('Never the number'))bad('Data & privacy does not say the EIN number is never kept');await p.click('button:has-text("Download my records")');await p.waitForTimeout(300);if((p.__dl||0)!==d0+2)bad('Download my records gave no file');
  // 7c · Item 576e: Refresh stays put; the title page edits its details and refuses a link that is not https; remove takes two clicks; the skip link leaves the address alone
  await nav(p,'Launches');await p.click('button:text-is("Refresh")');await p.waitForTimeout(250);if(!(await p.innerText('#pageTitle')).includes('Launches'))bad('Refresh does not stay on the screen it was pressed on');
  await nav(p,'Titles');await p.click('main button:has-text("The Sample Guide, Book One")');await p.waitForTimeout(150);
  if(!(await p.$('button:has-text("All titles")')))bad('the title page has no way back to all titles');
  await p.click('summary:has-text("Edit the details")');await p.waitForTimeout(80);
  await p.fill('input[aria-label="Store page link"]','javascript:alert(1)');await p.click('button:has-text("Save the details")');await p.waitForTimeout(150);
  if(!(await main(p)).includes('must start with https://'))bad('the title page saves a link that is not https');
  await p.fill('input[aria-label="Store page link"]','https://example.com/book-one');await p.fill('input[aria-label="Pages"]','33');await p.fill('textarea[aria-label="Notes"]','Plant note');await p.click('button:has-text("Save the details")');await p.waitForTimeout(200);
  { const tp=await main(p);if(!tp.includes('Plant note'))bad('the title page does not show the notes it saved');
    const href=await p.evaluate(`(document.querySelector('main a[href^="https://example.com"]')||{}).href||''`);if(href!=='https://example.com/book-one')bad('the store link is not shown as a link: '+href); }
  await p.click('button:has-text("All titles")');await p.waitForTimeout(150);if(!(await p.innerText('#pageTitle')).includes('Titles'))bad('the way back does not open Titles');
  await nav(p,'Launches');{ const n0=(await p.$$('main .check')).length;const rm=(await p.$$('main .check .rm'))[0];await rm.click();await p.waitForTimeout(80);
    const armed=(await rm.innerText().catch(()=>''))==='Confirm remove';
    if(!armed)bad('remove does not ask for a second click');else{await rm.click();await p.waitForTimeout(200);const n1=(await p.$$('main .check')).length;if(n1!==n0-1)bad('the second click did not remove the task ('+n0+' then '+n1+')');} }
  { const h0=await p.evaluate('location.hash');await p.focus('a.sr');await p.keyboard.press('Enter');await p.waitForTimeout(80);if((await p.evaluate('location.hash'))!==h0)bad('the skip link changes the address'); }
  for(const x of await navs(p)){await nav(p,x)}
  await p.setViewportSize({width:390,height:800});await p.waitForTimeout(150);const sw=await p.evaluate('document.documentElement.scrollWidth');if(sw>392)bad('scrolls sideways at 390 px ('+sw+')');
  const unl=await p.evaluate(`[...document.querySelectorAll('input,select,textarea')].filter(e=>!e.getAttribute('aria-label')&&!(e.id&&document.querySelector('label[for="'+e.id+'"]'))).length`);if(unl)bad(unl+' controls carry no label');
  if(p.__errs.length)bad('page errors on the sample: '+p.__errs.slice(0,3).join(' | '));
  // 7b · invite-only sign-up (Item 577 part 10): the sign-in link marks its sign-up as Dash Publishing's
  p=await page(ON,FAKE_OUT);await p.click('button:has-text("Create your password")');await p.waitForTimeout(100);await p.fill('input[aria-label="Email"]','someone@pub.test');await p.fill('input[aria-label="Choose a password"]','plant-password-1');await p.fill('input[aria-label="Type it again"]','plant-password-1');await p.click('button:has-text("Create my password")');await p.waitForTimeout(250);
  const oc=(await p.evaluate('window.__calls')).filter(c=>c[0]==='otp').pop();if(!oc||!oc[1].options||!oc[1].options.data||oc[1].options.data.app!=='publishing')bad('the sign-in link does not mark its sign-up as Dash Publishing (options.data.app)');
  // 8 · accounts on (stand-in library): the sign-in is linked, the owner's house opens, a title is written as the signed-in person
  p=await page(ON);const t=await p.innerText('body');
  if(!t.includes('Signed in as owner@pub.test'))bad('signed in: the header does not name the signed-in email');
  if(!t.includes('Costs & profit'))bad('signed in: the owner has no Costs & profit');
  await nav(p,'Titles');if(await p.$('summary:has-text("Add a title")'))await p.click('summary:has-text("Add a title")');await p.fill('input[aria-label="Title"]','Plant title');await p.click('button:has-text("Add the title")');await p.waitForTimeout(250);
  const calls=await p.evaluate('window.__calls');if(!calls.some(c=>c[0]==='rpc'&&c[1]==='pub_claim'))bad('signed in: the sign-in is never linked (pub_claim not called)');
  const ins=calls.filter(c=>c[0]==='insert'&&c[1]==='pub_items').pop();if(!ins||ins[2].entered_by!=='p1'||ins[2].kind!=='title'||ins[2].house_id!=='h1')bad('signed in: the title is not written as the signed-in person in their house');
  if(p.__errs.length)bad('page errors signed in: '+p.__errs.slice(0,3).join(' | '));
  // 8b · Item 576e: where you were is kept. The address wins, then this browser's last place; the worst stored value falls back to Today
  { await nav(p,'Titles');await nav(p,'Launches');await p.goBack().catch(()=>{});await p.waitForTimeout(400);const bt=await p.evaluate("(document.getElementById('pageTitle')||{}).innerText||location.href").catch(()=>'left the page');if(!String(bt).includes('Titles'))bad('Back does not return to the previous screen (it shows '+String(bt).slice(0,60)+')'); }
  { const q=await page(ON,FAKE,{hash:'#launches'});if(!(await q.innerText('#pageTitle')).includes('Launches'))bad('a reload on #launches does not reopen Launches');
    const q2=await page(ON,FAKE,{hash:'#title/t1'});if(!(await q2.innerText('#pageTitle')).includes('Real Book'))bad('a reload on a title page does not reopen that title'); }
  { const q=await page(ON,FAKE,{store:JSON.stringify({house:'h1',view:'rights',title:null})});if(!(await q.innerText('#pageTitle')).includes('Rights'))bad('opening again does not resume where you left off (stored Rights)'); }
  for(const w of ['not json at all','{"house":"h1","view":"<img src=x onerror=alert(1)>","title":"../../x"}','{"house":"h1","view":"title","title":"gone"}','{"house":"h1","view":"people","title":null,"__proto__":{"x":1}}','{"house":"other","view":"costs"}','[]','null']){
    const q=await page(ON,FAKE,{store:w});const tt=await q.innerText('#pageTitle');
    if(!/Today|Titles|People/.test(tt))bad('with the stored place '+w.slice(0,40)+' the page opens '+tt);
    if(q.__errs.length)bad('with the stored place '+w.slice(0,40)+' the page errors: '+q.__errs[0]); }
 }catch(e){bad('the run stopped: '+String(e.message||e).slice(0,200))}
 await b.close();F.forEach(x=>console.log(x));console.log('publishing: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
