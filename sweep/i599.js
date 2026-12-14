// Item 599 · node sweep/i599.js <index-url> <out.json>
// The CEPO Office, Dash Legal's compliance register, reports and succession, and the Executive Recruiting additions, by known answer:
//  · every Item 599 screen opens with no page error and none runs off the edge at 390 px; the seeds are in (Florida verified lines, 22 reports, the CEPO office);
//  · Skill-will: high skill and low will reads Excite, and a placement not shown to the person is flagged;
//  · Engagement: 6 responses, 4 promoters and 1 detractor read eNPS 50; 3 responses show no result;
//  · Hiring funnel: one accepted and one declined offer read 50%; a five-part score adds to 20 of 25;
//  · Succession: a critical role with no ready successor is flagged; VRIO with four Yes reads a lasting advantage;
//  · Search intake: a search in a state whose licensing line is Blind is held for counsel;
//  · People measures: eNPS shows as worked from the registers.
const {chromium}=require('playwright');const fs=require('fs');const URL_=process.argv[2];const OUT=process.argv[3]||'/tmp/i599.json';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const KEYS=["cpcharter", "cpcomp", "cppath", "cproles", "cpmemo", "cpcounsel", "lcfed", "lcstate", "lcgate", "lcclass", "cpstrat", "cpplan", "cpops", "cplife", "cpmodels", "cppillars", "cptrends", "cptows", "cpsoar", "cppestel", "cpvrio", "cpraci", "cppolicy", "cpbuild", "cpwork", "cptamap", "cpstrats", "cpfunnel", "cpqbank", "cptemplates", "cponboard", "cpmgr90", "cpreview", "cppip", "cpskill", "cppromo", "cpreports", "cpmeasure", "cpsuccess", "cpskillgap", "cpengage", "cpexit", "cpchange", "cpumbrella", "cpcert", "exintake", "exscore", "exrefs", "exoffer", "exquality", "exprofile", "exadvise"];
(async()=>{const bad=[],R={};let b;try{b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1300,height:900}});await ctx.addInitScript("try{localStorage.setItem('dash.tourDone','1')}catch(e){}");
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));
 await p.goto(URL_,{timeout:120000});await p.waitForSelector('aside button.m-nav',{state:'attached',timeout:120000});await sleep(3000);
 const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await sleep(1300);};
 const fill=async(label,v)=>{const e=p.locator('main [aria-label="'+label+'"]').first();const tag=await e.evaluate(x=>x.tagName);if(tag==='SELECT')await e.selectOption(v);else{await e.fill(v);await e.press('Tab');}await sleep(150);};
 const read=async n=>p.evaluate(n=>{const L=document.querySelector('main').innerText.split('\n').map(x=>x.trim()).filter(Boolean);const i=L.indexOf(n);return i<0?'MISSING':L[i+1];},n);
 const has=async t=>p.evaluate(t=>document.querySelector('main').innerText.indexOf(t)!==-1,t);
 const click=async t=>{await p.locator('main button',{hasText:t}).first().click();await sleep(700);};
 for(const id of KEYS){errs.length=0;await go(id);const ok=await p.evaluate(()=>!!document.querySelector('main .card-kicker'));if(!ok)bad.push('i599: '+id+' did not render');if(errs.length)bad.push('i599: '+id+' page error '+errs[0]);}
 await go('lcstate');R.fl=await read('States partly verified');if(!/Florida 9 of 14/.test(R.fl||''))bad.push('i599: Florida verified lines read "'+R.fl+'", wanted Florida 9 of 14');
 await go('lcfed');R.fed=await read('Lines verified at an official source');if(R.fed!=='9 of 15')bad.push('i599: federal lines verified read "'+R.fed+'", wanted 9 of 15');
 await go('cpreports');R.rep=await has('Board report');if(!R.rep)bad.push('i599: the report schedule is not seeded');
 await go('exteam');R.cepo=await has('CEPO · People, Legal and Governance');if(!R.cepo)bad.push('i599: the CEPO office is not on the Executive Team');
 await go('cpskill');await fill('Person','Plant K');await fill('Skill','High');await fill('Will','Low');await click('Place the person');R.sk=await read('Placements');if(R.sk!=='Excite 1')bad.push('i599: skill-will reads "'+R.sk+'", wanted Excite 1');
 R.sk2=await read('Not yet shown to the person');if(!/Plant K/.test(R.sk2||''))bad.push('i599: an unshared placement reads "'+R.sk2+'"');
 await go('cpengage');await fill('Survey','Plant small');await fill('Invited','5');await fill('Responses','3');await fill('Promoters (9-10)','3');await fill('Closed on','2026-12-01');await click('Log the survey');
 await fill('Survey','Plant pulse');await fill('Invited','8');await fill('Responses','6');await fill('Promoters (9-10)','4');await fill('Passives (7-8)','1');await fill('Detractors (0-6)','1');await fill('Closed on','2026-12-10');await click('Log the survey');
 R.enps=await read('Latest eNPS');if(!/^50 /.test(R.enps||''))bad.push('i599: eNPS reads "'+R.enps+'", wanted 50');R.small=await has('too few responses to show');if(!R.small)bad.push('i599: a 3-response survey shows a result');
 await go('cpfunnel');for(const [c,o] of [['Plant A1','Accepted'],['Plant A2','Declined']]){await fill('Candidate',c);await fill('Role','Plant role');await fill('Offer result',o);for(const f of ['Skills and qualifications (1-5)','Experience (1-5)','Competencies (1-5)','Team fit, by described behaviors (1-5)','Growth potential (1-5)'])await fill(f,'4');await click('Add the candidate');}
 R.acc=await read('Offer acceptance');if(!/^50% /.test(R.acc||''))bad.push('i599: offer acceptance reads "'+R.acc+'"');R.sc=await has('score 20 of 25');if(!R.sc)bad.push('i599: a 4-4-4-4-4 score does not read 20 of 25');
 await go('cpsuccess');R.suc=await read('Critical roles with no ready successor');if(!/Founder, Chair and CEO/.test(R.suc||''))bad.push('i599: succession reads "'+R.suc+'"');
 await go('cpvrio');await fill('Practice','Plant practice');for(const f of ['Valuable','Rare','Hard to copy','Organized to use it'])await fill(f,'Yes');await click('Test the practice');R.vr=await read('Lasting advantages');if(!/Plant practice/.test(R.vr||''))bad.push('i599: VRIO reads "'+R.vr+'"');
 await go('exintake');await fill('Search','Plant search');await fill('Client','Plant client');await fill('State of the role','Texas');await click('Open the intake');R.int=await read('Searches held at the licensing gate');if(!/Plant search/.test(R.int||''))bad.push('i599: a Texas search with a Blind licensing line reads "'+R.int+'"');
 await go('cpmeasure');R.ms=await read('eNPS');if(!/^50 /.test(R.ms||''))bad.push('i599: people measures eNPS reads "'+R.ms+'"');
 await p.setViewportSize({width:390,height:844});for(const id of KEYS){await go(id);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>400)bad.push('i599: '+id+' runs off the edge at 390 px ('+w+')');}
}catch(e){bad.push('i599: '+String(e.message||e).slice(0,200));}finally{if(b)await b.close();}
fs.writeFileSync(OUT,JSON.stringify({R,bad},null,1));console.log('i599: '+JSON.stringify(R)+' · faults '+bad.length);bad.forEach(x=>console.log(x));process.exit(bad.length?1:0);})();
