"""testcopy.py · Item 498. Builds a TEST-ONLY copy of Dash for audits. Never deliver its output.

  python3 tools/testcopy.py index.html out/index.html          exposes the app instance as window.__dc
  python3 tools/testcopy.py index.html out/index.html --dry    also: while window.__dry is true, every state change is held,
                                                               and a requested screen is recorded in window.__hits instead of opened

See tools/TESTCOPY.md for the recipe and its limits.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); from codec import decode, encode
src, out = sys.argv[1], sys.argv[2]; dry = '--dry' in sys.argv
pre, h, post = decode(open(src, encoding='utf-8').read())
a = '  setState(p, cb) {\n'; assert h.count(a) == 1, 'setState anchor changed: update testcopy.py'
hook = "    try { window.__dc = this; } catch (e) {}\n"
if dry:
    hook = ("    try { window.__dc = this; if (window.__dry) { const prev = this.state || {}; const pt = typeof p === 'function' ? p(prev) : p; "
            "if (pt && pt.view && pt.view !== prev.view) (window.__hits = window.__hits || []).push(pt.view); return; } } catch (e) { if (window.__dry) return; }\n")
h = h.replace(a, a + hook)
h = h.replace('<title>', '<title>TEST COPY · ', 1)
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
open(out, 'wb').write(encode(pre, h, post).encode('utf-8')); print('test copy written: ' + out + (' (navigation held while __dry)' if dry else ''))
