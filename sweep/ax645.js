const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js',{paths:['/home/claude/dash-app-']}),'utf8');
(async()=>{const b=await chromium.launch();const out=[];
for(const [f,views] of [['app-raptor.html',['account','settings','forecast','help','contacts']],['app-dashbooks.html',['customers','account','settings','help']]]){
 for(const th of ['dark','light']){const p=await b.newPage({viewport:{width:1360,height:900}});await p.route('https://fonts.googleapis.com/**',r=>r.fulfill({status:200,body:''}));await p.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"accounts":{"enabled":false}}'}));
 await p.addInitScript(t=>{try{localStorage.setItem('dash-theme',t)}catch(e){}},th);
 await p.goto('http://localhost:8644/'+f+'?sample=1');await p.waitForTimeout(1000);await p.addScriptTag({content:AXE});
 for(const v of views){await p.evaluate(v=>{location.hash=v},v);await p.waitForTimeout(500);
  await p.evaluate(()=>{const b=document.querySelector('.dk-apps button');if(b)b.click()});
  const r=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']});return r.violations.map(x=>x.id+'×'+x.nodes.length+':'+x.nodes.slice(0,2).map(n=>n.target.join(' ')).join(','))});
  if(r.length)out.push(f+' '+th+' '+v+': '+r.join(' | '))}
 await p.close()}}
await b.close();console.log(out.length?out.join('\n'):'axe: 0 violations');})();
