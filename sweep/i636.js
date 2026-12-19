// Item 636 · Dash Books mirrors QuickBooks by itself: the qboAuto helper read from app-books.html and run against a stand-in. node sweep/i636.js
const fs=require('fs');const src=fs.readFileSync(require('path').join(__dirname,'..','app-books.html'),'utf8');
const a0=src.indexOf('var QA = {'),a1=src.indexOf('\n}\n',a0)+2;
let F=[];const bad=s=>F.push('i636: '+s);const T=[];global.setInterval=(f,ms)=>{T.push(ms);return 1};
const mk=(rows,res,can=true,live=true)=>{const calls=[];return {calls,a:{live:()=>live,can:(k,w)=>can&&k==='qbomirror'&&w==='write',rows:()=>rows,company:()=>'c1',server:(p,b)=>{calls.push([p,b]);return Promise.resolve(res)},refresh:()=>{calls.push(['refresh'])}}}};
(async()=>{
 const run=new Function('return function(){'+src.slice(a0,a1)+'; return {qboAuto, QA};}')();
 let x=run(),k=mk([{status:'Waiting'}],{ok:true,mirrored:1,left:0});x.qboAuto(k.a);await new Promise(r=>setTimeout(r,10));
 if(!(k.calls[0]&&k.calls[0][1].op==='mirror'))bad('a waiting record does not start the mirror');if(!k.calls.some(c=>c[0]==='refresh'))bad('a mirrored record does not refresh the screen');if(T[0]!==120000)bad('no two-minute timer');
 x.qboAuto(k.a);await new Promise(r=>setTimeout(r,10));if(k.calls.filter(c=>c[1]&&c[1].op==='mirror').length!==1)bad('the mirror ran twice inside a minute');
 x=run();k=mk([],{ok:true});x.qboAuto(k.a);if(k.calls.length)bad('an empty queue still calls the mirror');
 x=run();k=mk([{status:'Waiting'}],{ok:true},false);x.qboAuto(k.a);if(k.calls.length)bad('a member who cannot write runs the mirror');
 x=run();k=mk([{status:'Waiting'}],{ok:false,noqbo:true});x.qboAuto(k.a);await new Promise(r=>setTimeout(r,10));x.QA.last=0;x.qboAuto(k.a);if(k.calls.length!==1)bad('a No QuickBooks company is tried again');
 x=run();k=mk([{status:'Waiting'}],{ok:true},true,false);x.qboAuto(k.a);if(k.calls.length)bad('signed out, the mirror still runs');
 F.forEach(f=>console.log(f));console.log('i636: '+F.length+' fault(s)');process.exit(F.length?1:0)})();
