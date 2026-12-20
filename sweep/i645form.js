// Item 645: each sign-in form shows the remembered email and puts the cursor in the password. node sweep/i645form.js http://localhost:8644/
const {chromium}=require('playwright');const base=process.argv[2]||'http://localhost:8644/';const F=[];
const FAKE="window.supabase={createClient:function(){return {auth:{getSession:function(){return Promise.resolve({data:{session:null}})},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}}},signOut:function(){return Promise.resolve({})}},from:function(){var b={select:function(){return b},eq:function(){return b},order:function(){return b},limit:function(){return b},then:function(r){return Promise.resolve({data:[],error:null}).then(r)}};return b},rpc:function(){return Promise.resolve({data:[],error:null})}}}};";
(async()=>{const b=await chromium.launch();
for(const f of ['app-raptor.html','app-dashbooks.html','app-ascend.html','app-publishing.html']){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));
 await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,contentType:'application/javascript',body:FAKE}));
 await p.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ok:true,accounts:{enabled:true,supabaseUrl:'https://x.supabase.co',supabaseAnonKey:'k'},billing:{enabled:false},products:{}})}));
 await p.addInitScript(()=>{try{localStorage.setItem('dash-email','tedick@dashriteadvisory.com')}catch(e){}});
 await p.goto(base+f);await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const e=document.querySelector('input[type=email]');return {v:e&&e.value,focus:document.activeElement&&document.activeElement.type}});
 if(r.v!=='tedick@dashriteadvisory.com')F.push(f+': the email is not shown ('+r.v+')');
 if(r.focus!=='password')F.push(f+': the cursor is not in the password ('+r.focus+')');
 if(errs.length)F.push(f+': page errors '+errs.join(' | '));await p.close()}
await b.close();console.log(F.length?F.join('\n')+'\ni645form: '+F.length+' fault(s)':'i645form: 0 faults (all four forms show the email and put the cursor in the password)');process.exit(F.length?1:0)})();
