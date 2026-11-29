#!/usr/bin/env python3
# Item 508 · Bella's standing evaluation: python3 sweep/bella_eval.py [index.html] [out.json]
# Sends every case in sweep/bella-eval.json to the live understanding endpoint with the same action list Dash builds
# (every screen with a home or a parent, the three held-draft actions and the twelve book answers), then reports accuracy
# and speed. Pass mark: 85% right. It costs Claude credit (about one request per case), so it runs weekly, not on every push.
import json, os, re, sys, time, urllib.request, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, ROOT)
from codec import decode
IX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'index.html'); OUT = sys.argv[2] if len(sys.argv) > 2 else 'bella-eval-result.json'
API = os.environ.get('BELLA_API', 'https://dash-api-steel.vercel.app') + '/api/intent'; ORIGIN = 'https://196969.github.io'
src = decode(open(IX, encoding='utf-8').read())[1]
grab = lambda n: json.loads(re.search(r'static get ' + n + r'\(\) \{ (?:/\*.*?\*/ )?return (\{.*?\}); \}', src).group(1))
HOME, PARENT = grab('DR_HOME'), grab('DR_PARENT')
titles = dict(re.findall(r"\n\s+([a-z0-9]+): \['([^']+)'", src))
acts = [{'id': 'do:' + k, 'label': l} for k, l in [('logcall', 'Log a call or touch with a client or lead (company, person, note, follow-up date)'), ('addlead', 'Add a new lead (company, person, note)'), ('draftfollow', 'Draft a follow-up message to a client or lead (company, person, note)')]]
seen = set()
for i, h in HOME.items():
    t = h[2] or titles.get(i)
    if t and i not in seen: seen.add(i); acts.append({'id': 'open:' + i, 'label': 'Open ' + t + ' (' + ' › '.join([x for x in h[:2] if x]) + ')'})
for i in PARENT:
    t = titles.get(i)
    if t and i not in seen: seen.add(i); acts.append({'id': 'open:' + i, 'label': 'Open ' + t})
ASK = {'cash': 'what is my cash', 'runway': 'what is my runway', 'receivables': 'how much do clients owe me', 'overdue': 'which invoices are overdue', 'revenue': 'what is my revenue', 'expenses': 'what are my expenses', 'margin': 'what is my profit margin', 'pipeline': 'what is my pipeline', 'q1': 'how am I doing on the Q1 target', 'followups': 'what follow-ups are past due', 'burn': 'what is my monthly burn', 'topclient': 'who is my biggest client'}
acts += [{'id': 'ask:' + k, 'label': 'Answer from the book: ' + v} for k, v in ASK.items()]
acts = acts[:900]; ids = {a['id'] for a in acts} | {'none'}
cases = json.load(open(os.path.join(HERE, 'bella-eval.json'), encoding='utf-8'))['cases']
if os.environ.get('BELLA_EVAL_LIMIT'): step = max(1, len(cases) // int(os.environ['BELLA_EVAL_LIMIT'])); cases = cases[::step][:int(os.environ['BELLA_EVAL_LIMIT'])]   # a spread sample, to spare credit
res = []; right = 0; ms = []; skipped = []
for q, want in cases:
    want = [w for w in want if w in ids]
    if not want: skipped.append(q); continue
    body = json.dumps({'q': q, 'actions': acts}).encode()
    req = urllib.request.Request(API, data=body, method='POST', headers={'Content-Type': 'application/json', 'Origin': ORIGIN})
    t0 = time.time(); got = 'error'
    try:
        with urllib.request.urlopen(req, timeout=20) as r: d = json.loads(r.read().decode()); got = d.get('action') or 'none' if d.get('ok') else 'error:' + str(d.get('error'))
        if got not in ('none',) and not str(got).startswith('error') and (d.get('confidence') or 0) < 0.5: got = 'none'   # Dash ignores answers under 0.5
    except Exception as e: got = 'error:' + str(e)[:60]
    dt = int((time.time() - t0) * 1000); ms.append(dt); ok = got in want; right += ok
    res.append({'q': q, 'want': want, 'got': got, 'ok': ok, 'ms': dt}); time.sleep(2.1)   # stays under the backend's 30 a minute
n = len(res); acc = right / n if n else 0
rep = {'ran': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'cases': n, 'right': right, 'accuracy': round(acc, 3), 'p50_ms': int(statistics.median(ms)) if ms else None, 'p90_ms': int(sorted(ms)[int(0.9 * (len(ms) - 1))]) if ms else None, 'actions': len(acts), 'skipped': skipped, 'misses': [r for r in res if not r['ok']]}
json.dump(rep, open(OUT, 'w'), indent=1)
errs = sum(1 for r in res if str(r['got']).startswith('error'))
line = 'bella eval: %d of %d right (%.0f%%), median %s ms, 90th %s ms, %d errors, %d skipped' % (right, n, acc * 100, rep['p50_ms'], rep['p90_ms'], errs, len(skipped))
print(line); [print('  miss: "%s" -> %s (wanted %s)' % (r['q'], r['got'], '/'.join(r['want']))) for r in rep['misses'][:30]]
sys.exit(0 if acc >= 0.85 and not errs else 1)
