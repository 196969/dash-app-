// Chair, 13 Dec 2026 19:40 MT · the Dash philosophy bar: two readings at the top of Dash, each part opening its screen, the Open the app links
//   node sweep/philosophy.js <index-url>
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");await p.goto(process.argv[2].replace(/#.*$/,'')+'#dash');await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await p.waitForTimeout(3000);
const out=[];const ok=(c,m)=>out.push((c?'PASS ':'FAIL ')+m);
const tabs=await p.$$eval('main [aria-label="The Dash philosophy"] > div:first-child button',b=>b.map(x=>x.textContent));ok(tabs.length===2&&/One living brain/.test(tabs[0])&&/People and judgment/.test(tabs[1]),'two tabs '+tabs.join('|'));
await p.click('main button:has-text("One living brain")');await p.waitForTimeout(400);let m=await p.innerText('main');ok(m.includes('Make what the company knows queryable')&&m.includes('In Dash: Dash Brain is that living model'),'tab 1 opens');

await p.click('main button:has-text("People and judgment")');await p.waitForTimeout(400);m=await p.innerText('main');ok(m.includes('Judgment is the scarce capability')&&!m.includes('Make what the company knows queryable'),'tab 2 replaces tab 1');

await p.click('main button:has-text("Strategy chain")');await p.waitForTimeout(800);ok(await p.evaluate(()=>window.DashFin.view())==='strchain','link opens its screen');
const apps=await p.$$eval('aside a',a=>a.filter(x=>/app-[a-z]+\.html|\/\/(raptor|ascend|books|publishing|learn|mentorship|growth|legal)\.dashriteadvisory\.com/.test(x.href)).map(x=>x.textContent));ok(apps.slice(0,9).join(',')==='Raptor,Growth,Ascend,Books,Publishing,Legal,Portal,L&D,Mentorship','open-the-app links '+apps.join(','));/* Item 647: eight family apps plus Dash Publishing; the four live standalones open at their own addresses (Item 645) */
await p.addScriptTag({content:fs.readFileSync(require.resolve('axe-core/axe.min.js',{paths:[process.cwd()]}),'utf8')});
await p.click('main button:has-text("One living brain")');await p.waitForTimeout(300);
const ax=await p.evaluate(async()=>{const r=await axe.run(document.querySelector('main [aria-label="The Dash philosophy"]'),{runOnly:['wcag2a','wcag2aa']});return r.violations.map(v=>v.id+'×'+v.nodes.length)});ok(!ax.length,'axe '+ax.join(','));
ok(!errs.length,'errors '+errs.slice(0,2).join('|'));const bad=out.filter(x=>x.startsWith('FAIL'));bad.forEach(x=>console.log('philosophy: '+x));console.log('philosophy: '+bad.length+' fault(s)');await b.close();process.exit(bad.length?1:0)})();
