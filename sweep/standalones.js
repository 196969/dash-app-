// Sweep: every standalone page — load errors, every button and kit link clicked, every download saved for opening.
// node sweep/standalones.js <base-url-ending-in-slash> <out-dir>
const {chromium}=require('playwright');const fs=require('fs');
const BASE=process.argv[2];const OUT=process.argv[3];fs.mkdirSync(OUT,{recursive:true});
const pages=['command','books','growth','projects','people','learn','portal','legal','acquisitions','connectors','mentorship'];
(async()=>{const b=await chromium.launch();const rep=[];
for(const k of pages){const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1200,height:900}});
 await ctx.addInitScript("window.print=function(){window.__printed=(window.__printed||0)+1}");
 await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:{ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}},headers:{'access-control-allow-origin':'*'}}));
 const p=await ctx.newPage();let errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon/.test(m.text()))errs.push('console: '+m.text())});
 p.on('dialog',d=>d.dismiss().catch(()=>{}));ctx.on('page',pg=>pg.close().catch(()=>{}));
 const dls=[];p.on('download',async d=>{const f=OUT+'/'+k+'-'+dls.length+'-'+d.suggestedFilename();dls.push(f);try{await d.saveAs(f)}catch(e){}});
 const resp=await p.goto(BASE+'app-'+k+'.html',{waitUntil:'load'});await p.waitForTimeout(1200);
 const r={page:k,status:resp&&resp.status(),loadErrors:errs.slice(),clicks:0,issues:[]};
 if(k==='mentorship'){ /* Item 532: the prices approved on 1 Dec 2026, typed here as the known answer */
  const WANT=['Community | $99 a month','Seat member | $600 a month for the 90-day term, $1,800 in all','Mastermind | $900 a month for the 90-day term, $2,700 in all'];
  const m=await p.evaluate(()=>{const T=[...document.querySelectorAll('[aria-label="Tiers"] > .c')].map(c=>c.querySelector('strong').textContent+' | '+((c.querySelector('[data-tier-price]')||{}).textContent||''));const c=document.getElementById('kit-plans');
   return {tiers:T,card:c?[...c.querySelectorAll('li strong')].map(x=>x.textContent):[],from:c?(c.querySelector('.p')||{}).textContent:null,strip:!!document.querySelector('#drStrip a[href="#tiers"]')&&!!document.getElementById('tiers'),ceo:!!document.querySelector('a.kit-b[href="Dash-Mentorship-CEO-Workbook.xlsx"]'),samples:[...document.querySelectorAll('button')].filter(x=>x.textContent==='Load sample').length,tools:document.querySelectorAll('[id^="tool-"]').length,unpriced:/set by the Chair before it is quoted/.test(document.body.innerText)}});
  const bad=[];WANT.forEach((w,i)=>{if(m.tiers[i]!==w)bad.push('tier '+(i+1)+' reads \u201c'+(m.tiers[i]||'nothing')+'\u201d, approved \u201c'+w+'\u201d')});if(m.tiers.length!==3)bad.push(m.tiers.length+' tiers on the page, wanted 3');
  if(m.card.length!==3||m.card.some((c,i)=>c!==WANT[i].replace(' | ',', ')+'. '))bad.push('the retail card does not repeat the three approved tiers');if(m.from!=='$99 a month')bad.push('the retail card opens on '+m.from+', wanted $99 a month');
  if(!m.strip)bad.push('the product strip does not open the tiers');if(!m.ceo)bad.push('no CEO workbook link');if(m.samples!==m.tools||m.tools!==18)bad.push(m.samples+' sample sets for '+m.tools+' tools, wanted 18 and 18');if(m.unpriced)bad.push('a tier still reads unpriced');
  r.mentorship=m;if(bad.length)r.issues.push({lb:'mentorship retail',err:bad.join('; ')});
  console.log('mentorship retail: '+(bad.length?bad.join('; '):'three approved tier prices on the page and on its retail card, the product strip, the CEO workbook link and '+m.samples+' sample sets'));}
 const n=await p.locator('button:visible, a.kit-b:visible').count();
 for(let i=0;i<n;i++){errs=[];const el=p.locator('button:visible, a.kit-b:visible').nth(i);if(!await el.count())break;
  const lb=(await el.innerText().catch(()=>'')).trim().replace(/\s+/g,' ').slice(0,50);
  const href=await el.getAttribute('href').catch(()=>null); if(href&&/^https?:/.test(href))continue;
  if(/delete|remove|reset|clear|wipe|import|restore/i.test(lb))continue;
  try{await el.click({timeout:2500})}catch(e){r.issues.push({lb,err:e.message.split('\n')[0].slice(0,80)})}
  await p.waitForTimeout(200);r.clicks++;if(errs.length)r.issues.push({lb,errors:errs.slice()});
  await p.keyboard.press('Escape').catch(()=>{});}
 await p.waitForTimeout(800);r.downloads=dls.slice();rep.push(r);await ctx.close();
 console.log(k,'| status',r.status,'| load errors',r.loadErrors.length,'| clicks',r.clicks,'| issues',r.issues.length,'| downloads',dls.length);}
fs.writeFileSync(OUT+'/standalones.json',JSON.stringify(rep,null,1));await b.close();
process.exit(rep.some(r=>r.status!==200||r.loadErrors.length||r.issues.length)?1:0);})();
