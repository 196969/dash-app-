// Item 629 · node sweep/i629.js <base-url>: Help, glossary search, links, Open buttons, Refresh, the standard launch plan and the channel list, in both apps and at phone size
const {chromium}=require('playwright');const BASE=process.argv[2];
const OFF={ok:true,accounts:{enabled:false},billing:{enabled:false},products:{}};
(async()=>{const b=await chromium.launch();const out=[];
 for(const [app,w] of [['app-publishing.html',1280],['app-ascend.html',1280],['app-publishing.html',390]]){
  const ctx=await b.newContext({viewport:{width:w,height:900},isMobile:w<600,hasTouch:w<600});
  await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:OFF,headers:{'access-control-allow-origin':'*'}}));
  await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({status:200,body:'',contentType:'application/javascript'}));
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
  await p.goto(BASE+app,{waitUntil:'load'});await p.waitForTimeout(800);
  const sb=(await p.$('button:has-text("Open the sample")'))||(await p.$('text=/See it with sample data/'));if(sb){await sb.click();await p.waitForTimeout(600);}
  await p.waitForFunction(()=>[...document.querySelectorAll('button')].some(x=>x.textContent.trim()==='Help'&&x.offsetParent),null,{timeout:8000}).catch(()=>{});console.log('state',app,w,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('button')].map(x=>x.textContent.trim()+(x.offsetParent?'':'(h)')).slice(0,25))));const tag=app.replace('app-','').replace('.html','')+'@'+w;
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='Help'&&x.offsetParent);b[0].click();});await p.waitForTimeout(300);
  let t=await p.innerText('main');console.log(tag+' help→ '+(await p.evaluate(()=>location.hash))+' terms:'+(t.match(/\n[A-Z]\n/g)||[]).length+' hasLinks:'+/Important links/.test(t)+' stuck:'+/Stuck\?/.test(t));
  const ext=await p.$$eval('main a[target=_blank]',a=>a.map(x=>x.href));console.log(tag+' external links '+ext.length);
  await p.fill('input[aria-label="Search the glossary"]','share');await p.waitForTimeout(200);console.log(tag+' search share → '+(await p.$$eval('main .check b',b=>b.map(x=>x.textContent))).slice(0,4).join('|'));
  const openBtn=await p.$('main button:has-text("Open ")');if(openBtn){const lab=await openBtn.textContent();await openBtn.click();await p.waitForTimeout(300);console.log(tag+' '+lab+' → '+(await p.evaluate(()=>location.hash)));}
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()==='Refresh'&&x.offsetParent);b[0].click();});await p.waitForTimeout(700);console.log(tag+' refresh toast: '+((await p.innerText('body')).match(/Up to date as of[^\n]*|Could not read[^\n]*/)||['none'])[0]);
  if(app.includes('publishing')&&w>600){ await p.click('nav button:text-is("Launches")');await p.waitForTimeout(300);
    const opts=await p.$$eval('select',s=>s.map(x=>[x.getAttribute('aria-label'),x.options.length]));
    const sel=await p.$$('select');let picked=null;
    for(const s of sel){const lab=await s.getAttribute('aria-label');if(lab==='Title'){const os=await s.$$eval('option',o=>o.map(x=>[x.value,x.textContent]));const withDate=os.find(o=>/·\s*\w{3}/.test(o[1])&&!/no publication date/.test(o[1]));if(withDate&&(await s.evaluate(e=>!!e.closest('section')&&e.closest('section').innerText.includes('standard launch plan')))){await s.selectOption(withDate[0]);picked=withDate[1];}}}
    const before=await p.evaluate(()=>document.querySelector('main').innerText.match(/(\d+) of (\d+) tasks done/));
    await p.click('button:text-is("Add the plan")');await p.waitForTimeout(600);
    const msg=((await p.innerText('body')).match(/\d+ launch tasks added[^\n]*|Set the publication date[^\n]*|already has every task[^\n]*/)||['none'])[0];
    const after=await p.evaluate(()=>document.querySelector('main').innerText.match(/(\d+) of (\d+) tasks done/));
    console.log(tag+' launch plan for "'+picked+'": '+msg+' · tasks '+(before&&before[2])+' → '+(after&&after[2]));
    await p.click('button:text-is("Add the plan")');await p.waitForTimeout(500);console.log(tag+' second press: '+((await p.innerText('body')).match(/\d+ launch tasks added[^\n]*|already has every task[^\n]*|Set the publication date[^\n]*/)||['none'])[0]);
    await p.click('nav button:text-is("Royalties")');await p.waitForTimeout(300);console.log(tag+' channels: '+(await p.$$eval('select',s=>{const c=s.find(x=>[...x.options].some(o=>/IngramSpark/.test(o.text)));return c?c.options.length:0})));
  }
  console.log(tag+' errors '+JSON.stringify(errs));await ctx.close();}
 console.log(out.join('\n'));await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
