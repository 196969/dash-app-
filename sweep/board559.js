// Item 559 · node sweep/board559.js <index-url> <out.json>
// The Board of Advisors by known answer, through the app's own rule (window.DashBallot.decide and .board):
//  · the board is 8 seats at 92.0, the veto line 46.5, the council 630.0, the Chair 15.0, the total 737.0;
//  · veto out: the council passes, 48 of the board's weight dissents → stopped;
//  · veto in: the council turns it down, 48 agree → carried up;
//  · a 46-46 tie with the Chief Advisor on the veto side → veto; the same tie with the Chief Advisor against → no veto;
//  · a board that records Blind throughout → no veto, the council's verdict rises unchanged;
//  · a legal dissent reaches the Chair with the record;
//  · the live ballot carries the three-step path, and the Founders council card shows the Board line.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3];const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const council=(agree,dissent)=>{const v=[];for(let i=0;i<63;i++)v.push({key:'c'+i,stance:i<agree?'agree':(i<agree+dissent?'dissent':'neutral'),weight:10});return v;};
const board=m=>['mindset','platform','velocity','L1','L2','A1','A2','sales'].map(k=>({key:k,stance:m[k]||'neutral'}));
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_.replace(/#.*$/,'')+'#fndxhome',{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});
 for(let i=0;i<40&&!(await p.evaluate(()=>!!(window.DashBallot&&window.DashBallot.ready())));i++)await sleep(500);
 if(!await p.evaluate(()=>!!(window.DashBallot&&window.DashBallot.decide)))throw new Error('window.DashBallot.decide is missing from this build');
 const B=await p.evaluate(()=>window.DashBallot.board());R.board={seats:B.seats.length,weight:B.weight,line:B.line,council:B.councilWeight,chair:B.chairWeight,total:B.total};
 if(B.seats.length!==8||B.weight!==92||B.line!==46.5||B.councilWeight!==630||B.chairWeight!==15||B.total!==737)bad.push('board reads '+JSON.stringify(R.board)+', wanted 8 seats, 92, 46.5, 630, 15, 737');
 const D=v=>p.evaluate(v=>window.DashBallot.decide(v),v);
 const cases=[
  ['veto out',council(40,23).concat(board({mindset:'dissent',platform:'dissent',velocity:'dissent',L1:'dissent'})),'veto out','passed'],
  ['veto in',council(20,43).concat(board({mindset:'agree',platform:'agree',velocity:'agree',sales:'agree'})),'veto in','turned down'],
  ['tie, Chief Advisor on the veto side',council(40,23).concat(board({mindset:'dissent',L1:'dissent',L2:'dissent',A1:'dissent'})),'veto out','passed'],
  ['tie, Chief Advisor against',council(40,23).concat(board({platform:'dissent',velocity:'dissent',L1:'dissent',L2:'dissent',mindset:'agree'})),'none','passed'],
  ['board Blind throughout',council(40,23).concat(board({})),'none','passed'],
  ['one short of the line',council(40,23).concat(board({platform:'dissent',velocity:'dissent',L1:'dissent'})),'none','passed']];
 R.cases={};for(const [n,v,want,cv] of cases){const r=await D(v);R.cases[n]={action:r.board.action,council:r.council.verdict,vetoW:r.board.vetoW,tie:r.board.tie,rises:r.rises};
  if(r.board.action!==want)bad.push(n+': board reads '+r.board.action+', wanted '+want);if(r.council.verdict!==cv)bad.push(n+': council reads '+r.council.verdict+', wanted '+cv);}
 const st=await D(council(40,23).concat(board({L1:'dissent'})));if(st.standing.indexOf('L1')<0||!/L1 dissent reaches the Chair/.test(st.line))bad.push('a legal dissent does not reach the Chair with the record');
 await p.evaluate(()=>{location.hash='cmdxcommand'});await sleep(800);await p.evaluate(()=>{location.hash='fndxhome'});let scr='';for(let i=0;i<30&&!scr;i++){await sleep(400);scr=await p.evaluate(()=>{const e=document.querySelector('main .ck-board');return e?e.innerText.trim():''});}
 R.screen=scr;if(!/^The council (passed it|turned it down) .*Board of Advisors: .*Chair: rules last/.test(scr))bad.push('the Founders council card shows no Board line: '+scr.slice(0,120));
 const live=await p.evaluate(()=>window.DashBallot.run());R.live=live.path?{line:live.path.line,rises:live.path.rises}:null;if(!live.ran||!live.path||!live.path.council||!live.path.board||!live.path.chair)bad.push('the live ballot carries no three-step path');
 else if(scr&&scr!==live.path.line)bad.push('the screen Board line differs from the live ballot: '+scr.slice(0,80)+' vs '+live.path.line.slice(0,80));
 const bvotes=live.votes?live.votes.filter(v=>v.board).length:0;if(bvotes!==8)bad.push('the live ballot marks '+bvotes+' board seats, not 8');
 if(errs.length)bad.push('page error '+errs[0]);
}catch(e){bad.push('board run failed: '+String(e.message).slice(0,200))}finally{if(b)await b.close()}
R.bad=bad;fs.writeFileSync(OUT,JSON.stringify(R,null,1));
console.log('board: '+(R.board?R.board.seats+' seats at '+R.board.weight+', veto line '+R.board.line+', council '+R.board.council+', Chair '+R.board.chair+', total '+R.board.total:'not read')+' · cases '+(R.cases?Object.keys(R.cases).map(k=>k+' → '+R.cases[k].action).join('; '):'none')+' · faults '+bad.length);
for(const x of bad)console.log('board: '+x);process.exit(bad.length?1:0);})();
