import os
# Item 582 check: signed-out Dash Ascend accepts the one-time code from the sign-in email. Run: python3 sweep/ascend_code.py
import asyncio, http.server, threading, functools, socket
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT); H.log_message=lambda *a: None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',port),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{port}/'
FAKE='''window.__v=[];window.supabase={createClient:function(){var signed=sessionStorage.getItem('in')==='1';
return {auth:{getSession:function(){return Promise.resolve({data:{session:signed?{user:{id:'u1',email:'ed@x.test'}}:null}})},
signOut:function(){return Promise.resolve()},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}}},
signInWithOtp:function(){return Promise.resolve({})},
verifyOtp:function(a){window.__v.push(a);sessionStorage.setItem('v',JSON.stringify(a));if(a.token==='123456'&&a.type==='email'&&a.email==='ed@x.test'){sessionStorage.setItem('in','1');return Promise.resolve({data:{},error:null})}return Promise.resolve({data:null,error:{message:'Token has expired or is invalid'}})}},
from:function(){var b={select:function(){return b},eq:function(){return b},order:function(){return b},limit:function(){return b},then:function(r){return Promise.resolve({data:[],error:null}).then(r)}};return b},
rpc:function(){return Promise.resolve({data:0,error:null})}}}};'''
faults=[]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context()
        await ctx.route('https://dash-api-steel.vercel.app/**', lambda r: r.fulfill(status=200, json={'ok':True,'accounts':{'enabled':True,'supabaseUrl':'https://x.supabase.co','supabaseAnonKey':'anon'},'billing':{'enabled':False},'products':{}}, headers={'access-control-allow-origin':'*'}))
        await ctx.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(status=200, body=FAKE, content_type='application/javascript'))
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(BASE+'app-ascend.html'); await pg.wait_for_timeout(900)
        t=await pg.inner_text('main')
        if 'Sign in with the code' not in t: faults.append('no code button on sign-in screen')
        if 'Code from the email' not in t: faults.append('no code field label')
        await pg.click('button:has-text("Sign in with the code")'); await pg.wait_for_timeout(200)
        if 'Enter your work email above first' not in await pg.inner_text('main'): faults.append('no email check before code')
        await pg.fill('input[aria-label="Work email"]','ed@x.test')
        await pg.fill('input[aria-label="Code from the email"]','12ab'); await pg.click('button:has-text("Sign in with the code")'); await pg.wait_for_timeout(200)
        if 'numbers only' not in await pg.inner_text('main'): faults.append('bad code format not caught')
        if await pg.evaluate('window.__v.length'): faults.append('bad format still sent to server')
        await pg.fill('input[aria-label="Code from the email"]','000000'); await pg.click('button:has-text("Sign in with the code")'); await pg.wait_for_timeout(400)
        if 'That code did not work' not in await pg.inner_text('main'): faults.append('wrong code not explained')
        await pg.fill('input[aria-label="Code from the email"]','123 456'); await pg.press('input[aria-label="Code from the email"]','Enter'); await pg.wait_for_timeout(1500)
        last=await pg.evaluate("JSON.parse(sessionStorage.getItem('v')||'{}')")
        if last.get('token')!='123456' or last.get('type')!='email': faults.append('verify args wrong: %r'%last)
        t=await pg.inner_text('body')
        if 'Sign in with the code' in t: faults.append('still on sign-in screen after good code')
        if errs: faults.append('page errors: %r'%errs[:3])
        await b.close()
asyncio.run(main()); print('FAULTS', len(faults)); [print(' -',f) for f in faults]
