"""crawl-merge.py · Item 498. Merges crawl shards and compares them with the app's own parent map.

  python3 tools/crawl-merge.py index.html shard-*.json > crawl-report.json

Reports, for every screen with a parent (DR_PARENT): the screens whose controls asked for it, and whether its listed parent is one of them.
Screens no crawled control asks for are listed as unlinked. Shared header targets reached from a quarter or more of screens are ignored.
"""
import sys, os, json, re, collections
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from codec import decode
src = decode(open(sys.argv[1], encoding='utf-8').read())[1]
grab = lambda n: json.loads(re.search(r'static get ' + n + r'\(\) \{ (?:/\*.*?\*/ )?return (\{.*?\}); \}', src).group(1))
par, home, tw = grab('DR_PARENT'), grab('DR_HOME'), grab('DR_TWINS')
R = []
for f in sys.argv[2:]: R += json.load(open(f))
reach = collections.Counter(t for r in R for t in {e[0] for e in r.get('edges', [])})
glob = {t for t, n in reach.items() if n >= len(R) * 0.25}
src_of = collections.defaultdict(set)
for r in R:
    for e in r.get('edges', []):
        t = tw.get(e[0], e[0]); s = tw.get(r['id'], r['id'])
        if t != s and e[0] not in glob: src_of[t].add(s)
rep = {'screensCrawled': len(R), 'errors': [r['id'] for r in R if r.get('err')], 'ignoredShared': sorted(glob), 'screens': {}}
for k, v in sorted(par.items()):
    rep['screens'][k] = {'parent': v, 'askedForBy': sorted(src_of[k]), 'parentConfirmed': v in src_of[k]}
rep['unlinked'] = [k for k, x in rep['screens'].items() if not x['askedForBy']]
rep['parentNotConfirmed'] = [k for k, x in rep['screens'].items() if x['askedForBy'] and not x['parentConfirmed']]
print(json.dumps(rep, indent=1))
