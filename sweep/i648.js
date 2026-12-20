// Item 648 · Files and text alerts in Dash Ascend and Dash Publishing (the Chair's ruling, 20 Dec 2026). Signed in on a stand-in for the
// sign-in library: the Files card lists the record's own folder, Text alerts reads and saves the number through dash_sms_get and dash_sms_set,
// and the sample keeps neither. The access rules themselves are proved in dash-api supabase/test_036.sh against Postgres.
//   node sweep/i648.js <base-url-ending-in-slash> [--plant]
const {chromium}=require('playwright');const AXE=require('fs').readFileSync(require.resolve('axe-core/axe.min.js',{paths:[__dirname+'/..']}),'utf8');
const BASE=process.argv[2];const PLANT=process.argv.includes('--plant');const F=[];const bad=s=>F.push('i648: '+s);
const ON={ok:true,accounts:{enabled:true,supabaseUrl:'https://x.supabase.co',supabaseAnonKey:'anon'},billing:{enabled:false},products:{}};
const STORE=`storage:{from:function(bk){return{list:function(path){window.__calls.push(['list',bk,path]);return Promise.resolve({data:[],error:null})},upload:function(path){window.__calls.push(['upload',bk,path]);return Promise.resolve({data:{},error:null})},remove:function(p){return Promise.resolve({data:[],error:null})},createSignedUrl:function(){return Promise.resolve({data:{signedUrl:'about:blank'},error:null})}}}},`;
const RPC=`function(n,a){window.__calls.push(['rpc',n,a]);if(n==='dash_sms_get')return Promise.resolve({data:[{sms_to:'+17869721252',sms_on:true}],error:null});if(n==='dash_sms_set')return Promise.resolve({data:'+17869721252',error:null});return Promise.resolve({data:/claim/.test(n)?0:true,error:null})}`;
const lib=(db,email)=>`window.__calls=[];window.supabase={createClient:function(){var DB=${JSON.stringify(db)};
function q(t){var rows=DB[t]||[],op='select';var b={select:function(){return b},eq:function(){return b},in:function(){return b},order:function(){return b},limit:function(){return b},insert:function(x){op='insert';return b},update:function(x){op='update';return b},delete:function(){op='delete';return b},then:function(r,j){return Promise.resolve({data:op==='select'?rows:[{id:'x'}],error:null}).then(r,j)}};return b}
return {${STORE}auth:{getSession:function(){return Promise.resolve({data:{session:{access_token:'t',user:{id:'u1',email:'${email}'}}}})},onAuthStateChange:function(){return{data:{subscription:{unsubscribe:function(){}}}}},signOut:function(){return Promise.resolve()}},from:q,rpc:${RPC}}}};`;
const PUB={pub_operators:[],pub_houses:[{id:'h1',name:'Dash Publishing LLC',imprint:'Dash Publishing',active:true,ein_on_file:false}],pub_people:[{id:'p1',house_id:'h1',user_id:'u1',email:'owner@pub.test',name:'Olive Owner',role:'owner',active:true}],pub_items:[{id:'t1',house_id:'h1',kind:'title',title_id:null,author_id:'p1',entered_by:'p1',version:1,data:{title:'Real Book',status:'Live',split:50}}],pub_log:[]};
const ASC={ascend_operators:[],ascend_companies:[{id:'c1',name:'Acme Staffing',package:'full',active:true,support_access:false,settings:{}}],ascend_people:[{id:'p1',company_id:'c1',user_id:'u1',email:'admin@acme.test',name:'Ann Admin',access:'admin',active:true,manager_id:null},{id:'p2',company_id:'c1',user_id:null,email:'e@acme.test',name:'Eve Example',access:'employee',active:true,manager_id:'p1'}],ascend_items:[],ascend_log:[]};
(async()=>{const b=await chromium.launch();
 async function page(file,libtxt,hash){const ctx=await b.newContext({viewport:{width:1200,height:900}});
  await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:/notify/.test(r.request().url())?{ok:false,error:'not_configured'}:ON,headers:{'access-control-allow-origin':'*'}}));
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:libtxt,contentType:'application/javascript'}));
  const p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(e.message));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  await p.goto(BASE+file+(hash||''),{waitUntil:'load'});await p.waitForTimeout(1500);return p}
 const ax=async(p,where)=>{await p.evaluate(AXE);const r=await p.evaluate(()=>axe.run(document.querySelector('main')||document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa']}}).then(x=>x.violations.filter(v=>v.impact==='critical'||v.impact==='serious').map(v=>v.id+' '+v.nodes.length)));if(r.length)bad(where+': accessibility '+r.join(', '))};
 const main=p=>p.innerText('main');const calls=p=>p.evaluate(()=>window.__calls||[]);
 const click=async(p,t)=>{const ok=await p.evaluate(t=>{const x=[...document.querySelectorAll('nav button, main button, main a')].find(e=>e.textContent.trim()===t);if(x){x.click();return true}return false},t);await p.waitForTimeout(600);return ok};
 try{
  // Dash Publishing: a title's files and the house's text alerts
  let p=await page('app-publishing.html',lib(PUB,'owner@pub.test'),'#title/t1');
  let t=await main(p);
  if(!/Files[\s\S]*No files yet/.test(t))bad('Publishing: the title page has no Files card');
  let c=await calls(p);const want=PLANT?'h1/publishing/title/WRONG':'h1/publishing/title/t1';
  if(!c.some(x=>x[0]==='list'&&x[1]==='dash-files'&&x[2]===want))bad('Publishing: the Files card does not read '+want+' (read '+JSON.stringify(c.filter(x=>x[0]==='list'))+')');
  await ax(p,'Publishing title page');
  if(!await click(p,'Settings & export'))bad('Publishing: no Settings & export');
  t=await main(p);if(!/Text alerts[\s\S]*launch task is overdue/.test(t))bad('Publishing: Settings & export has no Text alerts card');
  if(await p.inputValue('input[aria-label="Text this number"]').catch(()=>'')!=='+17869721252')bad('Publishing: the saved number is not shown');
  await ax(p,'Publishing Settings & export');
  await click(p,'Save text alerts');c=await calls(p);
  if(!c.some(x=>x[0]==='rpc'&&x[1]==='dash_sms_set'&&x[2].p_product==='publishing'&&x[2].p_company==='h1'))bad('Publishing: Save text alerts does not call dash_sms_set for the house');
  await click(p,'Send me a test text');if(!/Twilio step/.test(await main(p)))bad('Publishing: a test text before the Twilio upgrade does not say so');
  if(p.__errs.length)bad('Publishing: page error '+p.__errs[0].slice(0,100));
  // Dash Ascend: a person's files, my files and the company's text alerts
  p=await page('app-ascend.html',lib(ASC,'admin@acme.test'));
  if(!await click(p,'People & settings'))bad('Ascend: no People & settings');
  t=await main(p);if(!/Text alerts[\s\S]*HR date is overdue/.test(t))bad('Ascend: People & settings has no Text alerts card');
  await ax(p,'Ascend People & settings');
  c=await calls(p);if(!c.some(x=>x[0]==='rpc'&&x[1]==='dash_sms_get'&&x[2].p_product==='ascend'&&x[2].p_company==='c1'))bad('Ascend: Text alerts does not read the company number');
  await click(p,'My team');
  const toEve=await p.evaluate(()=>{const x=[...document.querySelectorAll('main button.person')].find(e=>e.textContent.includes('Eve Example'));if(x){x.click();return true}return false});await p.waitForTimeout(600);
  if(!toEve)bad('Ascend: Eve Example has no person link on My team');
  else{await ax(p,'Ascend person page');t=await main(p);if(!/Files[\s\S]*No files yet/.test(t))bad('Ascend: the person page has no Files card');c=await calls(p);if(!c.some(x=>x[0]==='list'&&x[2]==='c1/ascend/person/p2'))bad('Ascend: the person Files card does not read c1/ascend/person/p2')}
  if(!await click(p,'My profile'))bad('Ascend: no My profile');else{c=await calls(p);if(!c.some(x=>x[0]==='list'&&x[2]==='c1/ascend/person/p1'))bad('Ascend: My profile does not show my files')}
  if(p.__errs.length)bad('Ascend: page error '+p.__errs[0].slice(0,100));
 }catch(e){bad('run failed: '+String(e.message).slice(0,160))}
 await b.close();F.forEach(x=>console.log(x));console.log('i648: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
