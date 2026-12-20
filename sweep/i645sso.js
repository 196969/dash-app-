// Item 645 · the shared sign-in: what one Dash app stores, another reads; signing out of one clears it for all; other hosts keep their own.
const {chromium}=require('playwright');
const fs=require('fs');const KIT=fs.readFileSync(__dirname+'/../dash-shell.js','utf8');
const F=[];const bad=s=>F.push(s);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();
await ctx.route(/https:\/\/(raptor|books|ascend|publishing)\.dashriteadvisory\.com\/.*/,r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>t</title><script>'+KIT+'<\/script>'}));
await ctx.route(/https:\/\/196969\.github\.io\/.*/,r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>t</title><script>'+KIT+'<\/script>'}));
const p=await ctx.newPage();
const big=JSON.stringify({access_token:'a'.repeat(1400),refresh_token:'r'.repeat(40),user:{email:'tedick@dashriteadvisory.com',meta:'é ü · '+'x'.repeat(1800)}});
await p.goto('https://raptor.dashriteadvisory.com/');
if(!(await p.evaluate('DashShell.sharedSignIn')))bad('raptor: shared sign-in not on');
await p.evaluate(v=>DashShell.authStorage().setItem('sb-euunkzuepjetjqkjchqz-auth-token',v),big);
const pieces=await p.evaluate(()=>document.cookie.split('; ').filter(c=>c.startsWith('sb-')).length);
if(pieces<3)bad('expected the sign-in in several pieces, got '+pieces);
await p.goto('https://books.dashriteadvisory.com/');
const got=await p.evaluate(()=>DashShell.authStorage().getItem('sb-euunkzuepjetjqkjchqz-auth-token'));
if(got!==big)bad('books did not read the sign-in raptor stored');
await p.goto('https://publishing.dashriteadvisory.com/');
await p.evaluate(()=>DashShell.clearAuth());
await p.goto('https://ascend.dashriteadvisory.com/');
if(await p.evaluate(()=>DashShell.authStorage().getItem('sb-euunkzuepjetjqkjchqz-auth-token'))!==null)bad('signing out in publishing did not sign out ascend');
// an older sign-in kept on one address moves across
await p.evaluate(()=>localStorage.setItem('sb-euunkzuepjetjqkjchqz-auth-token','{"old":1}'));
const mv=await p.evaluate(()=>DashShell.authStorage().getItem('sb-euunkzuepjetjqkjchqz-auth-token'));
await p.goto('https://raptor.dashriteadvisory.com/');
if(mv!=='{"old":1}'||await p.evaluate(()=>DashShell.authStorage().getItem('sb-euunkzuepjetjqkjchqz-auth-token'))!=='{"old":1}')bad('an older sign-in on one address did not move across');
// theme follows
await p.evaluate(()=>DashShell.theme('light'));await p.goto('https://books.dashriteadvisory.com/');
if(await p.evaluate(()=>document.documentElement.getAttribute('data-theme'))!=='light')bad('the light/dark choice did not follow to books');
// GitHub keeps its own
await p.goto('https://196969.github.io/dash-app-/app-raptor.html');
if(await p.evaluate(()=>DashShell.authStorage())!==undefined)bad('github address should keep the library default storage');
// menu
await p.goto('https://books.dashriteadvisory.com/');
const m=await p.evaluate(()=>{const w=DashShell.appsMenu('books');document.body.appendChild(w);w.querySelector('button').click();const a=[...w.querySelectorAll('a')];return {n:a.length,hidden:w.querySelector('.dk-apps-menu').hidden,cur:a.filter(x=>x.getAttribute('aria-current')==='page').map(x=>x.textContent)[0],hrefs:a.map(x=>x.href)}});
if(m.n!==4||m.hidden||!/Dash Books/.test(m.cur)||m.hrefs.some(h=>!/^https:\/\/(ascend|raptor|books|publishing)\.dashriteadvisory\.com\/$/.test(h)))bad('apps menu wrong '+JSON.stringify(m));
await b.close();console.log(F.length?F.join('\n')+'\nsso: '+F.length+' fault(s)':'sso: 0 faults (stored on raptor, read on books, signed out everywhere from publishing, older sign-in moves across, theme follows, GitHub keeps its own, apps menu)');process.exit(F.length?1:0)})();
