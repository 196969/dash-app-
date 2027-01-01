import re,subprocess,sys,glob,json
W='/home/claude/i664/'; A='/home/claude/i663/app/'
subprocess.run(['python3',W+'slice.py'],check=True,stdout=subprocess.DEVNULL)
raw=open(W+'eng_raw.js').read(); common=open(W+'common.js').read()
R=open(A+'app-raptor.html').read().split('\n')
def rules(prod):
    o={}
    for f in sorted(glob.glob('/home/claude/repos/dash-api/supabase/0*.sql')):
        for m in re.finditer(r"\('"+prod+r"',\s*'(\w+)',\s*'\{([^}]*)\}',\s*'\{([^}]*)\}',\s*'\{([^}]*)\}'\)",open(f).read()):
            o[m[1]]={w:[x for x in m[i].split(',') if x] for i,w in ((2,'read_roles'),(3,'write_roles'),(4,'remove_roles'))}
    return o
def starters(name):
    d=open(A+'app-learn.html').read() if name=='STARTERS' else None
old_learn=subprocess.run(['git','-C',A,'show','a3edffb:app-learn.html'],capture_output=True,text=True,check=True).stdout
old_mentor=subprocess.run(['git','-C',A,'show','a3edffb:app-mentorship.html'],capture_output=True,text=True,check=True).stdout
old_legal=subprocess.run(['git','-C',A,'show','9ea953f:app-legal.html'],capture_output=True,text=True,check=True).stdout
def grab(src,var):
    i=src.index('var '+var+' = '); d=0; j=src.index('[',i); k=j; q=None
    while True:
        ch=src[k]
        if q:
            if ch=='\\': k+=1
            elif ch==q: q=None
        elif ch in '"\'': q=ch
        elif ch=='[': d+=1
        elif ch==']':
            d-=1
            if d==0: break
        k+=1
    return '  var '+var+' = '+src[j:k+1]+';'
CSS='''.c+.cat,.c+.g,.c+.c{margin-top:14px}#main .kpis>.c+.c,.drawer .kpis>.c+.c,#main>.c+.cat,#main>.c+.g,#main>.c+.c,.g>.c+.c,.cat>.c+.c{margin-top:0}
#main:focus{outline:none}#main>.c,#main>.g,#main>.cat,#main>.kpis{margin-bottom:14px}#main>.g{align-items:start}.needs .go{white-space:nowrap}.drawer .c{margin-bottom:12px}.hbar .l{flex:0 1 150px!important}.hbar .v{flex:0 0 auto!important;text-align:right}
.multi{border:1px solid var(--dk-line);border-radius:8px;padding:8px}.mrow{display:flex;gap:8px;align-items:center;margin-bottom:6px}
.tag{display:inline-block;padding:1px 9px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid var(--dk-line);color:var(--dk-ink);background:var(--dk-surface-2);white-space:nowrap}.tag::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:#7A8799}.tag.t-good::before{background:#1E8E5A}.tag.t-warn::before{background:#C98A00}.tag.t-bad::before{background:#D0021B}
.kpis .tap{cursor:pointer}.kpis .tap:focus-visible{outline:2px solid var(--dk-focus)}.stat.word{font-size:20px}
.wrapb{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.wrapb select{width:auto}.picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;max-height:300px;overflow:auto;border:1px solid var(--dk-line);border-radius:8px;padding:10px}.picks label{display:flex;gap:8px;align-items:center;margin:0}
.cat{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:14px}.cat .c{display:flex;flex-direction:column}.cat h2{font-size:17px;margin:0 0 6px}.cat .wrapb{margin-top:auto;padding-top:8px}.prog{height:8px;border-radius:999px;background:var(--dk-surface-2);border:1px solid var(--dk-line);overflow:hidden}.prog i{display:block;height:100%;background:var(--dk-primary)}
.crow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid var(--dk-line)}.crow:last-child{border-bottom:0}.reading{white-space:pre-wrap;font-size:16px;line-height:1.65;max-width:68ch}
.q{border:0;border-top:1px solid var(--dk-line);margin:0;padding:12px 0}.q legend{font-weight:600;padding:0;float:left;width:100%;margin-bottom:4px}.q legend+*{clear:both}.q label{display:flex;gap:10px;align-items:center;padding:6px 0;margin:0}.q input{width:auto;min-height:0}
.trend{display:flex;gap:6px;align-items:flex-end;overflow-x:auto}.trend>div{flex:1 1 0;min-width:34px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;font-size:12px;color:var(--dk-soft)}.trend i{display:block;width:70%;min-height:2px;background:var(--dk-primary);border-radius:4px 4px 0 0;margin:4px 0}.trend .n{color:var(--dk-ink);font-weight:600;min-height:16px}
.cert{text-align:center;border:3px double #0D1F3C}.cert .co{letter-spacing:.08em;text-transform:uppercase;font-size:13px}.cert .big{font-family:Poppins,sans-serif;font-size:28px;font-weight:600}.cert .mid{font-size:20px;font-weight:600}.cert .sig{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:28px;border-top:1px solid #9AA7B8;padding-top:10px;font-size:13px}
.demobar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.demobar select{width:auto;max-width:100%}.step{display:flex;gap:12px;padding:9px 0;border-bottom:1px solid var(--dk-line)}.step:last-child{border-bottom:0}.step .m{flex:0 0 26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid var(--dk-line);font-size:13px;font-weight:700}.step.ok .m{background:#1E8E5A;border-color:#1E8E5A;color:#fff}.mx td{text-align:center}
@media print{.drawer>section>*:not(.quote):not(details):not(.c){display:initial}.cert{border:3px double #0D1F3C}body:has(.cert) .drawer>section>*:not(:has(.cert)):not(.cert){display:none!important}body:has(.drawer .cert) .dk-app{display:none!important}}'''
APPS={
 'learn':dict(file='app-learn.html',js='learn.js',key='learn',name='Dash Learning and Development',host='learn',tag='Teach the process',pb='Dash-Learning-and-Development-Playbook.docx',
   desc='Dash Learning and Development by DashRite Advisory: courses and quizzes, learning paths, required training, procedures people sign, skills, certificates and a check that people use what they learned.',
   foot='People teach people; Dash keeps the record, counts and flags. Dash never sends an email for you.',vars=[(old_learn,'STARTERS')]),
 'mentor':dict(file='app-mentorship.html',js='mentor.js',key='mentor',name='Dash Mentorship',host='mentorship',tag='Mentors Who Build Together',pb='Dash-Mentorship-Playbook.docx',
   desc='Dash Mentorship by DashRite Advisory: ten seats, matches, sessions, measured goals, office hours, circles, gatherings and certificates. By invitation.',
   foot='Mentors and members do the work; Dash keeps the record, counts and flags. Dash never sends an email for you.',vars=[(old_mentor,'READING'),(old_mentor,'TOPICS'),(old_mentor,'SEATS')]),
 'growth':dict(file='app-growth.html',js='growth.js',key='growth',name='Dash Growth',host='growth',tag='Find them. Reach them. Grow.',pb='Dash-Growth-Playbook.docx',
   desc='Dash Growth by DashRite Advisory: target accounts, verified prospects, cadences that say who to reach today, a do-not-contact list, markets, campaigns, referrals and a data room.',
   foot='You send from your own mail; Dash keeps the record, counts and flags. Dash never sends an email for you and never values a business.',vars=[]),
 'legal':dict(file='app-legal.html',js='legal.js',key='legal',name='Dash Legal',host='legal',tag='Protect the business.',pb='Dash-Legal-Playbook.docx',
   desc='Dash Legal by DashRite Advisory: contracts and renewals, approvals and signatures, obligations and compliance dates, entities, state requirements, questions for counsel and the people register. Not legal advice.',
   foot='Not legal advice. Dash keeps the record and the dates; your licensed attorney advises and you decide. Dash never sends an email for you.',vars=[(old_legal,'PEOPLE_DATES')]),
}
import os
for k in (sys.argv[1:] or list(APPS)):
    a=APPS[k]
    if not os.path.exists(W+a['js']): continue
    N=a['name']; book=os.path.exists(A+'playbooks/'+a['pb'])
    head='\n'.join(R[0:62])
    head=head.replace('raptor.dashriteadvisory.com',a['host']+'.dashriteadvisory.com')  # the GitHub address forwards to the app's own address, as the other standalones do
    head=re.sub(r'<title>.*?</title>','<title>'+N+' — DashRite Advisory LLC</title>',head)
    head=head.replace('app-raptor.webmanifest',a['file'].replace('.html','.webmanifest')).replace("/* Dash Raptor's own pieces","/* "+N+"'s own pieces")
    head=re.sub(r'<meta name="description" content=".*?">','<meta name="description" content="'+a['desc']+'">',head)
    # drop Raptor's board, project and chart styles
    head='\n'.join(l for l in head.split('\n') if not re.match(r'\.(board|col|card2|gx|gr|gb|st-|lg|stk|bv|upd0)\b|/\* Item 660|@media \(max-width:640px\)',l))
    head=head.replace('.hbar .l{flex:0 0 150px','.hbar .l{flex:0 0 200px').replace('</style>',CSS+'\n</style>').replace('.col{flex-basis:230px}','')
    body='\n'.join(R[62:77]).replace('The CRM installed by DashRite Advisory.','By DashRite Advisory LLC.').replace('A World-Class ERP Software Program',a['tag']).replace('Dash Raptor',N)
    body=re.sub(r'<footer class="dk-foot">.*?TEdick@','<footer class="dk-foot">'+a['foot'].replace('\\','')+' TEdick@',body)
    eng=raw.replace("signOut() {","signOut() {",1)
    eng=eng.replace("SH.appsCard('raptor')","SH.appsCard(MENU)").replace("'raptor.","'"+k+".").replace("=== 'pipeline'","=== SKEY").replace("[0], 'pipeline')","[0], SKEY)")
    eng=eng.replace("return h('div', null, h('div', { 'class': 'grow' }, h('b', null, c.name)","return h('div', null, h('div', { 'class': 'grow' }, h('b', null, c.name)")
    eng=eng.replace("the Dash Raptor database step (032)","the database step (040)").replace('Dash Raptor',N)
    eng=eng.replace("(S.company ? S.company.name : '') + ' · ' + role().charAt(0).toUpperCase() + role().slice(1))","(S.company ? S.company.name : '') + ' · ' + roleName(role()))").replace("your role: ' + role().charAt(0).toUpperCase() + role().slice(1)","your role: ' + roleName(role())")
    eng=eng.replace("/*SIGNIN*/",common)
    eng=eng.replace("S.store.load(), loadMembers()","S.store.load(), loadMembers(), loadExtra()")
    eng=eng.replace("    else if (t === 'check') { el = h('input'","    else if (t === 'cat') el = sel([''].concat(settings().cats || []), val);\n    else if (t === 'check') { el = h('input'",1)
    eng=eng.replace("role() === 'owner' || role() === 'admin'","role() === 'owner' || role() === 'admin'")
    dom=open(W+a['js']).read()
    eng=eng.replace("'#0094C5'","'#00708F'"); fx=lambda t:t.replace("h('div', { 'class': 'tw' }","h('div', { 'class': 'tw', tabindex: '0' }"); eng=fx(eng); dom=fx(dom)
    vs='\n'.join(re.search(r'  /\* Item 658 · READING LIST start[\s\S]*?READING LIST end \*/',s)[0] if v=='READING' else grab(s,v) for s,v in a['vars'])
    if k=='mentor':
        ev=json.loads(re.search(r'event: (\[\{.*?\}\])',old_mentor)[1]); vs+='\n  var EVENTS = '+json.dumps(ev,ensure_ascii=False)+';'
    tail=f"""
  leaderNotes();
  Object.keys(FORMS).forEach(function (k) {{ BASE_FORMS[k] = FORMS[k].slice(); }});
  if (SH.palette) S.jump = SH.palette(function () {{
    var items = []; if (!S.store) return items;
    NAV.forEach(function (g) {{ g[1].forEach(function (x) {{ if (allowed(x[0])) items.push({{ label: x[1], hint: 'screen', run: function () {{ go(x[0]); }} }}); }}); }});
    JUMP.forEach(function (k) {{ rows(k).forEach(function (r) {{ items.push({{ label: titleOf(k, r), hint: KIND[k].one, run: function () {{ openRecord(k, r.id); }} }}); }}); }});
    return items;
  }});
  window.DashApp = {{ key: APP, version: VERSION, needs: needs, rows: rows, go: go, open: openRecord, xlsx: xlsx, settings: settings, state: function () {{ return S; }} }};
  boot();
}})();
"""
    js=f"""/* {N} · Item {'665' if k in ('growth','legal') else '664'} (1 Jan 2027) · the standalone, built on the Dash Raptor pattern by the Chair's order of 1 Jan 2027. Its own sign-in on Dash
   Core; its records are Dash Core items of product "{k}". Row-level security in the database (dash-api 040 and 041) decides who reads, writes and
   removes each record; this page never decides access on its own. The sample runs in this browser only. Dash never sends email. Made by
   tools/standalones/build.py: change the parts there, not this file. */
(function () {{
  'use strict';
  var API = (window.DASH_API || 'https://dash-api-steel.vercel.app').replace(/\\/$/, '');
  var SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.3/dist/umd/supabase.js';
  var APP = '{k}', NAME = '{N}', VERSION = '667', PLAYBOOK = 'playbooks/{a['pb']}', HASBOOK = {'true' if book else 'false'};
  var $main = document.getElementById('main'), $nav = document.getElementById('nav'), $who = document.getElementById('who'), $demo = document.getElementById('demoNote'), $tools = document.getElementById('tools'), $title = document.getElementById('pageTitle'), $sub = document.getElementById('pageSub'), $railCo = document.getElementById('railCo');
  var SH = window.DashShell || {{ csv: function () {{}}, toast: function () {{}}, updates: function () {{}}, palette: function () {{}}, themeButton: function () {{ return null; }} }};
  // Who may read, write and remove each kind: the same lines the database holds, used by the sample only.
  var RULES = {json.dumps(rules(k),separators=(',',':'))};
"""
    if 'loadExtra' not in dom: dom+="\n  function loadExtra() { return Promise.resolve(); }\n"
    if 'var JUMP' not in dom: dom+="\n  var JUMP = ['course', 'path', 'procedure', 'lclass', 'runbook'];\n"
    out=head+'\n'+body+'\n<script>\n'+js+eng+'\n'+vs+'\n'+dom+tail+'</script>\n</body></html>\n'
    open(W+'out/'+a['file'],'w').write(out)
    man=json.loads(open(A+'app-raptor.webmanifest').read()); man.update(id=a['file'],name=N+' — DashRite Advisory',short_name=N,description=a['desc'],start_url=a['file'])
    open(W+'out/'+a['file'].replace('.html','.webmanifest'),'w').write(json.dumps(man,indent=1,ensure_ascii=False)+'\n')
    sc=re.findall(r'<script>\n(.*?)</script>',out,re.S)[-1]; open('/tmp/x.js','w').write(sc)
    r=subprocess.run(['node','--check','/tmp/x.js'],capture_output=True,text=True); print(k,len(out),'raptor left:',len(re.findall('[Rr]aptor',out)),r.stderr[:600] or 'syntax ok')
    for m in re.finditer('.{50}[Rr]aptor.{30}',out): print('   ',m[0])
