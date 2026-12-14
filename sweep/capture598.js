// Item 598 · the website lead-capture form (capture.js) on a plain test page, against stand-ins for the Dash server and Supabase:
// it draws five labelled fields, refuses a missing name or bad email in the page, sends only the five fields and the hidden field to
// dash_capture_lead with the form id, shows the thank-you, and shows the database's own refusal. node sweep/capture598.js <base-url>
const {chromium}=require('playwright');const BASE=process.argv[2];const F=[];const bad=s=>F.push('capture598: '+s);
(async()=>{const b=await chromium.launch();try{
 const ctx=await b.newContext({viewport:{width:900,height:900}});let sent=[];let refuse=false;
 await ctx.route('https://dash-api-steel.vercel.app/**',r=>r.fulfill({status:200,json:{ok:true,accounts:{enabled:true,supabaseUrl:'https://x.supabase.co',supabaseAnonKey:'anon'}},headers:{'access-control-allow-origin':'*'}}));
 await ctx.route('https://x.supabase.co/**',r=>{sent.push({u:r.request().url(),b:JSON.parse(r.request().postData()||'{}')});return refuse?r.fulfill({status:400,json:{message:'This form is not taking leads'},headers:{'access-control-allow-origin':'*'}}):r.fulfill({status:200,json:'Thank you',headers:{'access-control-allow-origin':'*'}});});
 await ctx.route('https://example.test/site.html',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><html><head><title>Client site</title></head><body><h1>Contact</h1><div data-dash-form="00000000-0000-4000-8000-0000000f0001"></div><script src="https://196969.github.io/dash-app-/capture.js"></script></body></html>'}));
 const JS=await (await fetch(BASE+'capture.js')).text();await ctx.route('https://196969.github.io/dash-app-/capture.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:JS}));
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('https://example.test/site.html');await p.waitForTimeout(600);
 const labels=await p.$$eval('.dash-form label',x=>x.map(e=>e.textContent));if(labels.slice(0,5).join('|')!=='Your name *|Email *|Company|Phone|How can we help?')bad('the labels read '+labels.join('|'));
 await p.click('.dash-form button');await p.waitForTimeout(200);if(!/name and a working email/.test(await p.innerText('.dash-form')))bad('an empty form is not refused in the page');if(sent.length)bad('an empty form reached the database');
 await p.fill('.dash-form input[name="name"]','Lee Web');await p.fill('.dash-form input[name="email"]','lee@web.test');await p.fill('.dash-form input[name="company"]','Web Co');await p.fill('.dash-form textarea[name="message"]','Call me');
 await p.click('.dash-form button');await p.waitForTimeout(500);
 const s0=sent[0]||{};if(!/\/rest\/v1\/rpc\/dash_capture_lead$/.test(s0.u||''))bad('the form did not call dash_capture_lead');
 if(s0.b&&(s0.b.p_form!=='00000000-0000-4000-8000-0000000f0001'||Object.keys(s0.b.p_fields).sort().join()!=='company,email,message,name,phone,website'))bad('the form sent '+JSON.stringify(s0.b));
 if(!/Thank you. We have your message/.test(await p.innerText('body')))bad('no thank-you after sending');
 refuse=true;await p.goto('https://example.test/site.html');await p.waitForTimeout(500);await p.fill('.dash-form input[name="name"]','X');await p.fill('.dash-form input[name="email"]','x@y.test');await p.click('.dash-form button');await p.waitForTimeout(500);
 if(!/not taking leads/.test(await p.innerText('.dash-form')))bad('a refused form does not show the reason');
 if(errs.length)bad('page error: '+errs[0]);
}catch(e){bad(String(e.message||e).slice(0,200));}finally{await b.close();}
F.forEach(x=>console.log(x));console.log('capture598: '+F.length+' fault(s)');process.exit(F.length?1:0);})();
