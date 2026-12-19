// Item 622 · node sweep/i622.js <index-url> <out.json>
// The outbound sequence in Dash Raptor, by known answer through Dash's own writers:
//  · the six screens open with no page error: Router, Touches due today, LinkedIn by hand, Replies, Parked and revive, Score review;
//  · 10 points is score 5 and S5; 8 is score 4 and S4; 6 is score 3 and S3; a rule-out forces score 1; five unread factors score 5 points;
//  · four active rows with no touch are due today, score 5 first; a logged touch moves the row to step 2 and takes it off today's list;
//  · one touch a week (Item 625): a touch today puts the next touch seven days on in S4 and in S5; a touch on a Saturday in S3 puts the next
//    touch on the Monday nine days on (seven days on is a Saturday, rolled to Monday); the dates are worked from the day the sweep runs;
//  · a STOP forces score 1 and Stopped; a bounce turns email off and keeps the call track; a reply stops the sequence and waits for a next action;
//  · seven touches finish S4: the row parks with a revive date 45 days on, and a revive is due;
//  · one review reads 1 of 10 this week and the agreement rate reads Blind; the audit trail carries each event by name.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(2500);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1300);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();const tag=await e.evaluate(x=>x.tagName);if(tag==='SELECT')await e.selectOption(v);else{await e.fill(v);await e.press('Tab');}await sleep(120);};
 const read=async n=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const I=L.map((x,i)=>x===n?i:-1).filter(i=>i>=0);if(!I.length)return 'MISSING';const j=I.find(i=>/^(\d|Blind|score )/.test(L[i+1]||''));return L[(j===undefined?I[0]:j)+1];},n);
 const text=async()=>p.evaluate(()=>document.querySelector('main').innerText);
 const click=async t=>{await p.locator('main button',{hasText:t}).first().click();await sleep(600);};
 const want=(name,got,re)=>{R[name]=got;if(!re.test(String(got)))bad.push('i622: '+name+' reads "'+String(got).slice(0,120)+'"');};
 for(const [id,t] of [['sqrows','Router'],['sqtouch','Touches due today'],['sqli','LinkedIn by hand'],['sqreply','Replies'],['sqpark','Parked and revive'],['sqreview','Score review']]){await go(id);const T=await p.title();if(T.indexOf(t)!==0)bad.push('i622: '+id+' opens as "'+T.slice(0,60)+'"');}
 const F={dm:'Decision maker factor',own:'Owner-led factor',rev:'Revenue fit factor',sig:'Pressure signal factor'};const O={dm:['0 · Neither','1 · COO, CFO, GM, operations or finance head','2 · Owner, founder, president or CEO'],own:['0 · Not owner-led','1 · Likely','2 · Confirmed'],rev:['','1 · Unpublished or estimated','2 · Published, up to $150M'],sig:['0 · None found','1 · One in the last 12 months','2 · Two or more, or one in the last 90 days']};
 const row=async(co,f,em,ph,out)=>{await go('sqrows');await fill('Company',co);await fill('Market','Florida');await fill('Rule-out',out||'None');for(const k of Object.keys(F))await fill(F[k],f?O[k][f[k]]:'');await fill('Has email',em);await fill('Has phone',ph);await click('Score the row');};
 await row('Alpha Foods',{dm:2,own:2,rev:2,sig:2},'Yes','Yes');await row('Beta Trade',{dm:2,own:1,rev:1,sig:1},'Yes','No');await row('Gamma PE',{dm:2,own:2,rev:2,sig:2},'Yes','Yes','Private-equity or group-owned');
 await row('Delta Co',null,'','');await row('Echo Ltd',{dm:2,own:2,rev:1,sig:1},'Yes','Yes');await row('Foxtrot',{dm:2,own:1,rev:1,sig:1},'Yes','No');await row('Golf Inc',{dm:2,own:2,rev:1,sig:1},'Yes','Yes');
 await go('sqrows');want('rows by score',await read('Rows by score'),/^score 5: 1 · score 4: 2 · score 3: 3 · score 2: 0 · score 1: 1$/);let tx=await text();
 if(!/Score 5 · 10 of 10 points · S5 · The Chair’s Touch · Active · step 1 of 13/.test(tx))bad.push('i622: Alpha Foods is not score 5 on S5 at step 1 of 13');if(!/Score 1 · 10 of 10 points · Never worked/.test(tx))bad.push('i622: the rule-out did not force score 1');if(!/Score 3 · 5 of 10 points · S3 · Fit Check/.test(tx))bad.push('i622: five unread factors did not score 5 points');
 want('unread',await read('Unread factors, scored 1 until read'),/^Delta Co \(5\)$/);
 const touch=async(co,ch,d)=>{await go('sqtouch');await fill('Company, as scored',co);if(d)await fill('Touched on',d);await fill('Channel',ch);await click('Log the touch');};
 await go('sqtouch');want('due before',await read('Touches due today'),/^6 · next: Alpha Foods, LinkedIn profile view$/);
 await touch('Echo Ltd','Email');await go('sqtouch');want('due after one touch',await read('Touches due today'),/^5 · next: Alpha Foods/);await go('sqrows');if(!/S4 · The Six Weeks · Active · step 2 of 7 \(WK2 follow-up\)/.test(await text()))bad.push('i622: a logged touch did not move Echo Ltd to step 2 of 7');
 const DAY=86400000,MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];const T0=await p.evaluate(()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());});const isoOf=t=>new Date(t).toISOString().slice(0,10);const longOf=t=>{const d=new Date(t);return d.getUTCDate()+' '+MON[d.getUTCMonth()]+' '+d.getUTCFullYear();};const roll=t=>{const w=new Date(t).getUTCDay();return w===6?t+2*DAY:(w===0?t+DAY:t);};
 const SAT=T0-((new Date(T0).getUTCDay()+1)%7)*DAY;await touch('Foxtrot','Email',isoOf(SAT));await go('sqrows');tx=await text();if(tx.indexOf('step 2 of 3 (Fit check email, week 2) · next touch '+longOf(SAT+9*DAY))===-1)bad.push('i622: a Saturday touch on '+isoOf(SAT)+' did not put the next touch on Monday '+longOf(SAT+9*DAY));
 if(tx.indexOf('step 2 of 7 (WK2 follow-up) · next touch '+longOf(roll(T0+7*DAY)))===-1)bad.push('i622: a touch today in S4 did not put the next touch seven days on, '+longOf(roll(T0+7*DAY)));
 for(let i=0;i<7;i++)await touch('Golf Inc','Email','2026-10-01');await go('sqrows');if(!/S4 · The Six Weeks · Parked · revive on 15 Nov 2026/.test(await text()))bad.push('i622: seven touches did not park Golf Inc with a revive date of 15 Nov 2026');
 await go('sqpark');want('revives due',await read('Revives due'),/^1 · next: Golf Inc \(revive date 2026-11-15\)$/);
 const reply=async(co,k)=>{await go('sqreply');await fill('Company, as scored',co);await fill('What came back',k);await click('Log what came back');};
 await reply('Beta Trade','STOP or unsubscribe (08)');await reply('Echo Ltd','Bounce (07)');await reply('Delta Co','Reply');
 await go('sqrows');tx=await text();if(!/Score 1 · 6 of 10 points · Never worked · Stopped \(08, permanent\)/.test(tx))bad.push('i622: a STOP did not force score 1 and Stopped');if(!/email off \(07\), call track stays/.test(tx))bad.push('i622: a bounce did not turn email off and keep the call track');if(!/Replied · sequence stopped/.test(tx))bad.push('i622: a reply did not stop the sequence');
 await go('sqreply');want('replies open',await read('Replies awaiting a next action'),/^1 · next: Delta Co, set the next action$/);want('reply rate',await read('Reply rate'),/^Blind · \d+ of 10 rows touched$/);
 await go('sqtouch');want('due at the end',await read('Touches due today'),/^1 · next: Alpha Foods, LinkedIn profile view$/);
 await go('sqli');want('linkedin by hand',await read('LinkedIn by hand today'),/^1 · next: Alpha Foods \(score 5\)$/);
 await go('sqreview');await fill('Company, as scored','Alpha Foods');await fill('Verdict','Agree');await click('File the review');await go('sqreview');want('reviews',await read('Score reviews this week'),/^1 of 10 · next: review 9 more scored rows$/);want('agreement',await read('Agreement rate'),/^Blind · 1 of 10 on file$/);
 await touch('Alpha Foods','LinkedIn');await go('sqrows');tx=await text();if(tx.indexOf('step 2 of 13 (LinkedIn like or comment) · next touch '+longOf(roll(T0+7*DAY)))===-1)bad.push('i622: a touch today in S5 did not put the next touch seven days on, '+longOf(roll(T0+7*DAY)));if(!/One touch a week for each prospect/.test(tx))bad.push('i622: the Router does not state the one-touch-a-week rule');await go('sqtouch');want('due after the S5 touch',await read('Touches due today'),/^0( |$)/);
 await go('audit');tx=await text();for(const ev of ['score.set','touch.logged','stop.logged','bounce.logged','reply.logged','score.reviewed'])if(tx.indexOf(ev)===-1)bad.push('i622: the audit trail does not carry '+ev);
 for(const id of ['sqrows','sqtouch','sqli','sqreply','sqpark','sqreview']){await p.setViewportSize({width:390,height:800});await go(id);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>392)bad.push('i622: '+id+' runs off the edge at 390px ('+w+')');}
 if(errs.length)bad.push('i622: page errors: '+errs.slice(0,3).join(' | '));R.errs=errs.length;
 }catch(e){bad.push('i622: the sweep threw: '+String(e&&e.message||e).slice(0,200));}finally{if(b)await b.close();}
 R.faults=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));console.log(bad.length?bad.join('\n'):'i622: six screens · scores and router · due today · weekend roll · stop, bounce, reply · park and revive · review · events on the audit trail · faults 0');process.exit(bad.length?1:0);})();
