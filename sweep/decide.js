// Item 530 Pass 4 · no decision without a first action: node decide.js <index-url> <out.json>
// Known answers: a decision with a reason but no first action is refused; one with a first action and no valid date is refused;
// one with both is recorded and its row shows the first action and the date.
const {chromium}=require('playwright');const fs=require('fs');const [URL_,OUT]=process.argv.slice(2);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[];const R={};const errs=[];let b;try{b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){};window.print=()=>{};window.open=()=>null;");
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message.slice(0,120)));await p.goto(URL_.replace(/#.*$/,'')+'#decisions',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);await p.evaluate(()=>{location.hash='decisions'});await sleep(1500);
const set=async(sel,v)=>{const l=p.locator('main '+sel).first();await l.fill(v);await l.dispatchEvent('change');await sleep(150);};
const rows=()=>p.evaluate(()=>document.querySelectorAll('main .dec-first-line').length);const rec=async()=>{await p.locator('main button',{hasText:'Record it'}).first().click();await sleep(700);};
const n0=await rows();R.before=n0;
await set('input[aria-label="One sentence"]','Plant decision: open the Tampa market');await set('input[aria-label="The reasoning you want to be held to"]','Three referrals asked for it');await rec();
await set('input.dec-first-date','2026-12-02');await rec();
const n1=await rows();if(n1!==n0)bad.push('decide: a decision with no first action was recorded ('+n0+' to '+n1+')');
await set('input.dec-first','Call the first referral');await set('input.dec-first-date','tomorrow');await rec();
const n2=await rows();if(n2!==n0)bad.push('decide: a decision whose first action has no valid date was recorded');
await set('input.dec-first-date','2026-12-02');await rec();
const n3=await rows();R.after=n3;if(n3!==n0+1)bad.push('decide: a decision with a first action and a date was not recorded ('+n0+' to '+n3+')');
const t=await p.evaluate(()=>[...document.querySelectorAll('main .dec-first-line')].map(e=>e.textContent));if(!t.some(x=>/Call the first referral/.test(x)&&/2026-12-02/.test(x)))bad.push('decide: the recorded row does not show its first action and date');
}catch(e){bad.push('decide run failed: '+String(e.message||e).replace(/\s+/g,' ').replace(/"/g,"'").slice(0,200));}finally{if(b)await b.close();}
if(errs.length)bad.push('decide: page error '+errs[0]);R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('decide: '+(bad.length?'faults '+bad.join('; '):'no first action refused; no valid date refused; first action and date recorded and shown'));process.exit(bad.length?1:0);})();
