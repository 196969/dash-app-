// Item 666 · one title in every Dash app (the Chair's order, 1 Jan 2027): the owner's seat reads Owner, and in Dash Ascend it holds every screen an admin holds.
//   node sweep/i666.js <base-url-ending-in-slash>      PLANT=1 puts the old label back and must be caught
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const BASE=process.argv[2].replace(/\/+$/,'/');const ROOT=path.join(__dirname,'..');const F=[];const bad=s=>F.push(s);
(async()=>{const b=await chromium.launch();try{
 for(const f of ['app-learn','app-mentorship','app-growth','app-legal']){let t=fs.readFileSync(path.join(ROOT,f+'.html'),'utf8');if(process.env.PLANT&&f==='app-mentorship')t=t.replace("ROLES = [['owner', 'Owner'","ROLES = [['owner', 'The Chair'");if(!/ROLES = \[\['owner', 'Owner', /.test(t))bad(f+': the top seat does not read Owner')}
 for(const f of ['app-raptor','app-dashbooks']){const t=fs.readFileSync(path.join(ROOT,f+'.html'),'utf8');if(!/' · ' \+ role\(\)\.charAt\(0\)\.toUpperCase\(\)/.test(t)||!/\['owner', 'Owner'\]/.test(t))bad(f+': the seat is not written as Owner')}
 if(!/owner: 'Owner'/.test(fs.readFileSync(path.join(ROOT,'app-publishing.html'),'utf8')))bad('app-publishing: the seat is not written as Owner');
 const seen={};for(const lvl of ['admin','owner']){const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:{ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}},headers:{'access-control-allow-origin':'*'}}));
  await ctx.route('**/app-ascend.html',async r=>{const x=await r.fetch();let h=await x.text();if(lvl==='owner'){const a="manager_id: null, access: 'admin'";if(!h.includes(a))bad('app-ascend: sample seat not found');h=h.replace(a,"manager_id: null, access: 'owner'")}await r.fulfill({response:x,body:h})});
  const p=await ctx.newPage();p.on('pageerror',e=>bad('app-ascend as '+lvl+': '+e.message));await p.goto(BASE+'app-ascend.html',{waitUntil:'load'});await p.waitForTimeout(700);await p.click('text=Open the sample company');await p.waitForTimeout(300);
  const navs=await p.$$eval('nav button',e=>e.map(x=>x.textContent));seen[lvl]=navs;for(const n of navs){await p.click('nav button:text-is("'+n+'")');await p.waitForTimeout(40);if((await p.innerText('main')).trim().length<40)bad('app-ascend as '+lvl+': '+n+' is empty')}
  const head=await p.innerText('body');if(lvl==='owner'&&!/· Owner/.test(head))bad('app-ascend: the owner’s header does not read Owner');
  await p.click('nav button:text-is("People & settings")');const o=await p.$$eval('select[aria-label="Access for Sample admin"] option',e=>e.map(x=>x.value)),v=await p.$eval('select[aria-label="Access for Sample admin"]',e=>e.value);if(v!==lvl)bad('app-ascend: the access list shows '+v+' for '+lvl);if((lvl==='owner')!==o.includes('owner'))bad('app-ascend: Owner is offered to the wrong person');
  if(lvl==='owner'){await p.selectOption('select[aria-label="Access for Sample admin"]','employee');await p.waitForTimeout(150);if(!(await p.innerText('main')).includes('keeps at least one'))bad('app-ascend: the last owner can be lowered')}
  await ctx.close()}
 if(seen.admin.join()!==seen.owner.join())bad('app-ascend: the owner’s screens differ from the admin’s');
}catch(e){bad('stopped: '+e.message)}finally{await b.close()}
 F.forEach(x=>console.log('i666: '+x));console.log('i666: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
