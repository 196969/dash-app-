// Item 494 sweep: node sweep/a11y.js <index-url> <a11y-screens.json> <a11y-baseline.json> <out.json>. axe-core (WCAG 2 A and AA) on every listed
// screen, opened by its address. Critical and serious findings are summed; more than the baseline is a fault. The control plants a low-contrast
// label in the Continue bar, which sits on every screen, and must be caught.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [URL_,LIST,BASE,OUT]=process.argv.slice(2);const IDS=JSON.parse(fs.readFileSync(LIST,'utf8'));const base=JSON.parse(fs.readFileSync(BASE,'utf8')).max;
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js',{paths:[process.cwd(),path.join(__dirname,'..')]}),'utf8');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:950}});await p.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
await p.goto(URL_+'#'+IDS[0],{timeout:120000});await p.waitForSelector('aside button.m-nav',{timeout:90000});await sleep(1500);await p.addScriptTag({content:AXE});
let n=0;const hits=[];for(const id of IDS){await p.evaluate(i=>{location.hash=i},id);await sleep(2000);await p.evaluate(()=>{const fb=document.querySelector('main .sa-fold-btn');if(fb&&fb.getAttribute('aria-expanded')==='false')fb.click()});await sleep(350);
  const run=()=>p.evaluate(async()=>{const r=await axe.run(document.querySelector('main'),{runOnly:['wcag2a','wcag2aa'],resultTypes:['violations']});return r.violations.filter(x=>x.impact==='critical'||x.impact==='serious').map(x=>[x.id,x.nodes.length])});
  let v=await run();if(v.length){await sleep(2500);v=await run();}   // Item 512: a finding is counted only if it is still there 2.5 s later; cards fading in on long screens read as low contrast mid-animation
  v.forEach(([k,c])=>{n+=c;hits.push(id+':'+k+'×'+c)})}
fs.writeFileSync(OUT,JSON.stringify({n,hits}));console.log(JSON.stringify({nodes:n,screens:IDS.length,baseline:base,hits:hits.slice(0,12)}));await b.close();process.exit(n>base?1:0)})();
