// Item 496/498 audit (tools/crawl.js): open every screen in a test copy built with tools/testcopy.py --dry, click every visible control in
// main (shared header, Continue bar, area strip and path excluded) with navigation held. node tools/crawl.js <url> <ids.json> <from> <to> <out>
const {chromium}=require('playwright');const fs=require('fs');
const [URL_,LIST,FROM,TO,OUT]=process.argv.slice(2);const IDS=JSON.parse(fs.readFileSync(LIST,'utf8')).slice(+FROM,+TO);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SKIP=/reset|clear|delete|remove|wipe|erase|sign out|log out|import|restore|discard|archive|void|undo/i;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:950},acceptDownloads:false});
await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
let p=null;const fresh=async()=>{if(p){try{await p.close()}catch(e){}}p=await ctx.newPage();p.on('dialog',d=>d.dismiss().catch(()=>{}));
await p.goto(URL_);await p.waitForSelector('aside button.m-nav',{timeout:90000});await sleep(2500);
await p.evaluate(()=>document.querySelector('aside button.m-nav').click());await sleep(500);};
await fresh();let done=0;
const R=[];
for(const id of IDS){const rec={id,edges:[]};if(++done%20===0)await fresh();for(let att=0;att<2;att++){rec.edges=[];delete rec.err;try{
  await p.evaluate(v=>{window.__dry=false;window.__dc.setState({view:v})},id);for(let w=0;w<10;w++){await sleep(250);if(await p.evaluate(v=>(window.__dc.state||{}).view===v,id))break;}await sleep(250);
  rec.opened=await p.evaluate(()=>(window.__dc.state||{}).view);if(rec.opened!==id){rec.err='opened '+rec.opened;break}
  const out=await p.evaluate(async SK=>{const re=new RegExp(SK,'i');const m=document.querySelector('main');if(!m)return {n:0,e:[]};const sl=ms=>new Promise(r=>setTimeout(r,ms));
    const ex=e=>e.closest('main > header,#drNext,#drArea,#drCrumb,input,select,textarea,label');
    const pick=()=>{const base=[...m.querySelectorAll('button,a,[role=button],[role=tab],[onclick]')];
      const ptr=[...m.querySelectorAll('[style*="cursor: pointer"],[style*="cursor:pointer"]')].filter(e=>!e.closest('button,a,[role=button],[role=tab]')&&!(e.parentElement&&e.parentElement.closest('[style*="cursor: pointer"]')));
      return [...new Set(base.concat(ptr))].filter(e=>e.offsetParent&&!ex(e));};
    const seen=new Set();const E=[];let n=0;
    for(let round=0;round<1;round++){const L=pick();
      for(const e of L){const t=(e.innerText||e.getAttribute('aria-label')||e.title||'').trim().replace(/\s+/g,' ').slice(0,60);const k=t+'|'+(e.getAttribute('href')||'');
        if(seen.has(e)||re.test(t))continue;seen.add(e);n++;if(n>260)break;window.__hits=[];window.__dry=true;
        try{e.click()}catch(x){}await sl(4);window.__dry=false;
        for(const v of window.__hits)E.push([v,t]);const d=document.getElementById('drDetail');if(d)d.remove();}
      await sl(250);}
    return {n,e:E};},SKIP.source);
  rec.n=out.n;rec.edges=out.e;
}catch(e){rec.err=String(e.message).slice(0,120);if(/crash|closed/i.test(rec.err)){await fresh();continue}}break}R.push(rec);fs.writeFileSync(OUT,JSON.stringify(R))}
await b.close()})();
