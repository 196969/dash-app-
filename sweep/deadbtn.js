// Item 494 sweep: node sweep/deadbtn.js <index-url> <dead-controls.json> <out.json>. Every control listed (each once dead or flash-only) must now
// open, change, print, copy, focus or move; a click that only flashes a line, or does nothing, is a fault.
const {chromium}=require('playwright');const fs=require('fs');
const [URL_,LIST,OUT]=process.argv.slice(2);const WANT=JSON.parse(fs.readFileSync(LIST,'utf8'));const IDS=Object.keys(WANT);
const SKIP=/\b(delete|remove|reset|clear|wipe|erase|undo|log out|sign out|restore|import|void|archive|send|submit|approve|decline|pay|sign|close the books|seal|reopen)\b/i;
const INIT=`try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.__ev=[];window.print=function(){window.__ev.push('print')};
window.open=function(u){window.__ev.push('window:'+String(u).slice(0,100));return null};
try{const c=navigator.clipboard;if(c){c.writeText=function(t){window.__ev.push('copied');return Promise.resolve()}}}catch(e){}
const _ac=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){const h=this.getAttribute('href')||'';if(this.hasAttribute('download')||/^blob:|^data:/.test(h)){window.__ev.push('download:'+(this.getAttribute('download')||''));return}if(/^mailto:/.test(h)){window.__ev.push('mail');return}if(/^https?:/.test(h)){window.__ev.push('window:'+h.slice(0,100));return}return _ac.call(this)};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';if(/^(https?:|mailto:|tel:)/.test(h)||a.target==='_blank'){e.preventDefault();window.__ev.push(/^mailto/.test(h)?'mail':'window:'+h.slice(0,100))}},true);`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const R=[];
for(const id of IDS){const ctx=await b.newContext({viewport:{width:1500,height:950}});await ctx.addInitScript(INIT);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));p.on('dialog',d=>d.dismiss().catch(()=>{}));
  const rec={id,controls:[]};
  try{await p.goto(URL_+'#'+id,{timeout:120000});await p.waitForSelector('aside button.m-nav',{timeout:60000});await sleep(1800);await p.evaluate(()=>{const fb=document.querySelector('main .sa-fold-btn');if(fb&&fb.getAttribute('aria-expanded')==='false')fb.click()});await sleep(350);   /* Item 530 Pass 2c: a folded home is opened before its controls are read */
    await p.evaluate(()=>{try{const P=Component.prototype;if(!P.__w){const f=P.flash;P.flash=function(m){window.__ev.push('flash:'+String(m).slice(0,90));return f.apply(this,arguments)};P.__w=1}}catch(e){window.__noflash=1}});
    rec.title=await p.evaluate(()=>(document.querySelector('header')||{innerText:''}).innerText.split('\n')[0]);
    rec.autoDialog=await p.evaluate(()=>{const d=document.querySelector('.dialog-backdrop,[role=dialog]');return d&&d.getBoundingClientRect().width?d.innerText.slice(0,60):''});
    if(rec.autoDialog){await p.keyboard.press('Escape');await sleep(200)}
    const list=await p.evaluate((SK)=>{const sk=new RegExp(SK,'i');const out=[];const cnt={};document.querySelectorAll('main button, main a[href], main [role=button]').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;if(e.disabled)return;const t=(e.innerText||e.getAttribute('aria-label')||e.title||'').replace(/\s+/g,' ').trim().slice(0,90);if(!t||sk.test(t))return;cnt[t]=(cnt[t]||0);out.push([t,cnt[t]]);cnt[t]++});return out},SKIP.source);
    rec.count=list.length;
    const TB=new Set(['Talk to Dash','?','Lesson','Reports','Second Seat','Expense','New email','New invoice','Today','Week','Month','Quarter','YTD','Present','What to do','Dash Refresh']);
    const want=new Set(WANT[id].map(x=>x.slice(0,70)));p.on('filechooser',()=>{p.__fc=1});
    for(const [t,k] of list){if(!want.has(t.slice(0,70))&&!(/^(Open|View|Read|Review) /.test(t)&&want.has(t.split(' ')[0])))continue;p.__fc=0;const o={t};
      try{const r=await p.evaluate(async({t,k,id})=>{const S=()=>{const m=document.querySelector('main');const s=m?m.innerHTML.replace(/data-dc-tpl="\d+"/g,''):'';let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return s.length+':'+h};
          const dlg=()=>{const d=document.querySelector('.dialog-backdrop,[role=dialog],.modal');return !!(d&&d.getBoundingClientRect().width)};
          let n=0,el=null;for(const e of document.querySelectorAll('main button, main a[href], main [role=button]')){const r=e.getBoundingClientRect();if(!r.width||!r.height||e.disabled)continue;const x=(e.innerText||e.getAttribute('aria-label')||e.title||'').replace(/\s+/g,' ').trim().slice(0,90);if(x===t){if(n===k){el=e;break}n++}}
          if(!el)return {res:'gone'};const v0=location.hash,s0=S(),d0=dlg(),f0=document.activeElement;window.__ev=[];const mo=new MutationObserver(ms=>{ms.forEach(m=>{m.addedNodes.forEach(n=>{if(n.id==='printFrame'){window.__ev.push('print');return}const mm=document.querySelector('main');if(mm&&mm.contains(n))return;const tx=(n.textContent||'').trim();if(tx)window.__ev.push('flash:'+tx.slice(0,90))});if(m.type==='characterData'){const mm=document.querySelector('main');if(!(mm&&mm.contains(m.target)))window.__ev.push('flash:'+String(m.target.data).slice(0,90))}})});mo.observe(document.body,{childList:true,subtree:true,characterData:true});el.click();await new Promise(r=>setTimeout(r,1600));
          mo.disconnect();const ev=window.__ev.slice(),v1=location.hash,s1=S(),d1=dlg();const fl=ev.filter(e=>/^flash/.test(e)),oth=ev.filter(e=>!/^flash/.test(e));
          const f1=document.activeElement;let res=v1!==v0?'moved':(d1&&!d0)?'dialog':oth.length?oth[0].split(':')[0]:s1!==s0?'changed':(f1!==f0&&f1!==el&&f1&&/INPUT|TEXTAREA|SELECT/.test(f1.tagName))?'focused':fl.length?'flash':'nothing';
          return {res,to:v1,ev:ev.slice(0,3)}},{t,k,id});
        Object.assign(o,r);if(p.__fc&&(r.res==='nothing'||r.res==='flash'))o.res='file picker';
        if(r.res!=='nothing'&&r.res!=='flash'){await p.keyboard.press('Escape').catch(()=>{});await p.evaluate(id=>{document.querySelectorAll('.dialog-backdrop').forEach(d=>{const c=d.querySelector('button');});if(location.hash!=='#'+id)location.hash=id},id);await sleep(300);
          const still=await p.evaluate(()=>{const d=document.querySelector('.dialog-backdrop,[role=dialog],.modal');return !!(d&&d.getBoundingClientRect().width)});
          if(still){const cl=p.locator('.dialog-backdrop button, [role=dialog] button').filter({hasText:/^\s*(Close|Cancel|Done|Not now|Dismiss|×|✕)\s*$/i}).first();if(await cl.count()){await cl.click().catch(()=>{});await sleep(250)}}
          const still2=await p.evaluate(()=>{const d=document.querySelector('.dialog-backdrop,[role=dialog],.modal');return !!(d&&d.getBoundingClientRect().width)});
          if(still2){await p.goto(URL_+'#'+id);await p.waitForSelector('aside button.m-nav');await sleep(1500);await p.evaluate(()=>{const fb=document.querySelector('main .sa-fold-btn');if(fb&&fb.getAttribute('aria-expanded')==='false')fb.click()});await sleep(350);await p.evaluate(()=>{try{const P=Component.prototype;if(!P.__w){const f=P.flash;P.flash=function(m){window.__ev.push('flash:'+String(m).slice(0,90));return f.apply(this,arguments)};P.__w=1}}catch(e){}})}}
      }catch(e){o.res='error';o.err=String(e.message).split('\n')[0].slice(0,100)}
      rec.controls.push(o)}
  }catch(e){rec.fault=String(e.message).split('\n')[0].slice(0,120)}
  rec.errs=errs.slice(0,3);R.push(rec);fs.writeFileSync(OUT,JSON.stringify(R));await ctx.close()}
const bad=[];for(const r of R){if(r.fault)bad.push(r.id+': '+r.fault);for(const c of r.controls)if(/^(nothing|flash|error)$/.test(c.res))bad.push(r.id+'/'+c.t.slice(0,40)+'='+c.res);if(!r.controls.length)bad.push(r.id+': no listed control found')}
console.log(bad.length?'DEAD: '+bad.join('; '):'deadbtn: '+R.reduce((a,r)=>a+r.controls.length,0)+' listed controls on '+R.length+' screens, all live');await b.close();process.exit(bad.length?1:0)})();
