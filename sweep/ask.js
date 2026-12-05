// Item 549 · Ask this page, on all eleven standalones: node sweep/ask.js <base-url-ending-in-slash> <out.json>
// Dash's server is stood in for by a fixed rule, so the step proves the page and not the model: the stand-in picks the action whose name is the
// question exactly, or none. Per page, after the samples load through the kit's own Load sample writer:
//  · a tile's own name, asked, is answered with that tile's own figure, read from the page;
//  · nothing sent to the server carries a digit, or any figure shown on the page;
//  · a question no tile answers reads "does not hold that answer"; a server that does not answer reads "could not be reached".
const {chromium}=require('playwright');const fs=require('fs');const BASE=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PAGES=['command','books','growth','projects','people','learn','portal','legal','acquisitions','connectors','mentorship'];
const strip=s=>String(s||'').replace(/[$€£]?\d[\d,.:\/]*%?/g,'#').replace(/\s+/g,' ').trim().slice(0,90);
(async()=>{const bad=[],rep={};let b;try{b=await chromium.launch();
 for(const k of PAGES){const ctx=await b.newContext({viewport:{width:1200,height:900}});const sent=[];let mode='rule';
  await ctx.route('https://dash-api-steel.vercel.app/**',async r=>{const u=r.request().url();
   if(/\/api\/intent$/.test(u)){if(mode==='down')return r.abort();const body=JSON.parse(r.request().postData()||'{}');sent.push(body);const want='Answer from this page: '+strip(body.q);const a=(body.actions||[]).find(x=>x.label===want);
    return r.fulfill({status:200,json:{ok:true,action:a?a.id:'none',confidence:0.9},headers:{'access-control-allow-origin':'*'}});}
   return r.fulfill({status:200,json:{ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}},headers:{'access-control-allow-origin':'*'}});});
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(BASE+'app-'+k+'.html',{waitUntil:'load'});await sleep(1200);
  const nb=await p.locator('button:has-text("Load sample")').count();for(let i=0;i<nb;i++){await p.locator('button:has-text("Load sample")').nth(i).click();await sleep(100);}await sleep(600);
  const r={};rep[k]=r;
  if(!await p.locator('#kitAskPage').count()){bad.push('ask: '+k+' has no Ask this page button');await ctx.close();continue;}
  const pick=await p.evaluate(()=>{const T=[...document.querySelectorAll('.kd-tile')].filter(t=>t.offsetParent&&!t.closest('.kd-card')&&t.querySelector('.l')&&t.querySelector('.v'));const L=T.map(t=>t.querySelector('.l').textContent.trim());
   const t=T.find((x,i)=>!/\d/.test(L[i])&&L.indexOf(L[i])===L.lastIndexOf(L[i])&&/\d/.test(x.querySelector('.v').textContent));const figs=[...document.querySelectorAll('.kd-tile .v')].map(x=>x.textContent.trim()).filter(v=>/\d/.test(v));
   return t?{l:t.querySelector('.l').textContent.trim(),v:t.querySelector('.v').textContent.trim(),figs}:{figs}});r.pick=pick;
  if(!pick.l){bad.push('ask: '+k+' shows no tile with a figure after the samples load, so the answer cannot be proved');await ctx.close();continue;}
  const ask=async q=>{await p.fill('#kitBellaQ',q);await p.click('#kitAskPage');for(let i=0;i<20;i++){await sleep(150);const s=await p.evaluate(()=>{const a=document.getElementById('kitAskAns');return a&&a.dataset.state&&a.dataset.state!=='wait'?{s:a.dataset.state,t:(a.querySelector('.kit-ask-main')||a).textContent.trim()}:null});if(s)return s;}return {s:'timeout',t:''};};
  const a1=await ask(pick.l);r.a1=a1;const want=pick.l+': '+pick.v;
  if(a1.s!=='hit'||a1.t!==want)bad.push('ask: on '+k+' "'+pick.l+'" reads "'+a1.t+'" ('+a1.s+'), wanted "'+want+'", the page’s own figure');
  const body=JSON.stringify(sent.map(x=>({a:(x.actions||[]).map(a=>Object.assign({},a,{id:undefined})),c:x.context})));   // everything sent but the question and the action idsr.labels=(sent[0]&&sent[0].actions||[]).length;
  if(/\d/.test(body))bad.push('ask: on '+k+' a figure left the page in the names sent to the server ('+((body.match(/[^"]{0,30}\d[^"]{0,20}/)||[''])[0])+')');
  else{const leak=pick.figs.find(v=>body.indexOf(v)>=0);if(leak)bad.push('ask: on '+k+' the figure '+leak+' left the page');}
  const a2=await ask('zz question no tile answers');r.a2=a2;if(a2.s!=='none')bad.push('ask: on '+k+' a question no tile answers reads "'+a2.t+'" ('+a2.s+')');
  mode='down';const a3=await ask(pick.l);r.a3=a3;if(a3.s!=='off')bad.push('ask: on '+k+' with the server down the box reads "'+a3.t+'" ('+a3.s+')');
  if(errs.length)bad.push('ask: '+k+' page error: '+errs[0].slice(0,120));
  await ctx.close();}
}catch(e){bad.push('ask: the step stopped: '+String(e.message||e).slice(0,160));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({bad,rep},null,1));
bad.forEach(x=>console.log(x));
console.log(bad.length?'ask: faults '+bad.length+' (each named above)':'ask: '+Object.keys(rep).length+' standalones answer a tile’s own name with its own figure, send no digit and no figure, say plainly when no tile answers, and when the server is down');
process.exit(bad.length?1:0);})();
