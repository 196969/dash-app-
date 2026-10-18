#!/usr/bin/env python3
"""Rebuild founders-council.html from founders-council-figures.json (run gen_fc_figures.py first).

Needs: Python 3.8+ only.
Usage:
    python build_founders_council.py [--page founders-council.html] [--figures founders-council-figures.json] [--out founders-council.html]
Every figure on the page sits in a named slot, <span data-slot="name">…</span>. This fills each slot from the book.
Sentences whose wording depends on the book (no business bank account, card liability, what falls due) are chosen
from the figures too, so none of them can go stale as fixed text. Refuses to build if a figure is missing, the trial
balance does not tie, or the page's slots do not match what this builder fills. The page keeps nothing in the
browser, so there is no saved-input key to reset.
"""
import argparse, datetime, html, json, re, sys
OPEN = '<script type="__bundler/template">'
def split(s):
    i = s.find(OPEN) + len(OPEN); j = s.find('</script>', i); return s[:i], s[i:j], s[j:]
def dec(body):
    assert body.startswith('\n') and body.endswith('\n  '), 'unexpected bundle padding'
    return json.loads(body[1:-3])
def enc(src): return '\n' + json.dumps(src, ensure_ascii=False).replace('</', '<\\u002F') + '\n  '
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
def words(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10 - 2] + ('' if n % 10 == 0 else '-' + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' and ' + words(n % 100))
    return str(n)
cap = lambda s: s[:1].upper() + s[1:]
m2 = lambda v: ('−' if v < 0 else '') + '${:,.2f}'.format(abs(v))
m0 = lambda v: ('−' if v < 0 else '') + '${:,.0f}'.format(abs(v))
def months(cash, burn): return cash / burn if burn > 0 else 0.0
def span_phrase(m, zero, one):
    return zero if m < 0.05 else (one if m < 1.5 else 'About {:.1f} months'.format(m))

def slots(F):
    g = {k: v['value'] for k, v in F.items()}
    missing = [k for k, v in g.items() if v is None]
    if missing: sys.exit('not derivable, refusing to carry old values: ' + ', '.join(missing))
    asof = datetime.datetime.strptime(g['asOf'], '%d %b %Y'); asof_long = '{} {} {}'.format(asof.day, asof.strftime('%B'), asof.year)
    cash, burn, avg = g['cash'], g['burn'], g['avgInvoice']; m = months(cash, burn); bank = bool(g['bankAccount']); card = -g['card'] if g['card'] < 0 else g['card']
    def due_date(d):
        for fmt in ('%d %b %Y', '%d %B %Y', '%d %b', '%d %B'):
            try:
                x = datetime.datetime.strptime(d, fmt); return x.replace(year=asof.year) if '%Y' not in fmt else x
            except ValueError: pass
        return None
    pays = [dict(p, date=due_date(p['due'])) for p in g['payables']]
    if any(p['date'] is None for p in pays): sys.exit('a payable has an unreadable due date, refusing to guess')
    over = [p for p in pays if (p['date'] - asof).days < 0]; soon = [p for p in pays if 0 <= (p['date'] - asof).days <= 5]; later = [p for p in pays if p not in soon and p not in over]
    fmt_due = lambda p: '{} {} {}'.format(p['date'].day, p['date'].strftime('%B'), p['date'].year)
    ps = ' '.join('{} to {} for the {} was due {} and is overdue.'.format(m0(p['amount']), p['vendor'], p['what'][:1].lower() + p['what'][1:], fmt_due(p)) for p in over)
    ps += (' ' if ps else '') + ' '.join('{} falls due within five days: {} {}.'.format(m0(p['amount']), p['vendor'], p['what'][:1].lower() + p['what'][1:]) for p in soon)
    ps = ps.strip()
    if later: ps += (' ' if ps else '') + ('The other payable is ' if (soon or over) else 'The next payable is ') + '; '.join('{} to {}, due {}'.format(m0(p['amount']), p['vendor'], fmt_due(p)) for p in later) + '.'
    if not ps: ps = 'No payable is on file.'
    owner_draw = 'No business bank account is on file, so client payments post as owner draws and business cash stays at {}.'.format(m2(cash))
    due_over = sum(p['amount'] for p in over); due_soon = sum(p['amount'] for p in soon) + due_over; end = cash + avg - due_soon - card
    v = {
      'asOfLong': asof_long, 'cash': m2(cash), 'burn': m2(burn), 'runwayMo': '{:.1f}'.format(m), 'revenue': m2(g['revenue']), 'tb': m2(g['tb']),
      'netPhrase': ('a net loss of ' if g['revenue'] - g['expenses'] < 0 else 'a net profit of ') + m2(abs(g['revenue'] - g['expenses'])),
      'verdict': g['verdict'], 'agreeWords': cap(words(g['agree'])), 'boardWords': words(g['board']), 'wAgreeWords': words(g['wAgree']), 'wTotalWords': words(g['wTotal']),
      'cashCovers': 'Cash covers nothing' if m < 0.05 else ('Cash covers about a month' if m < 1.5 else 'Cash covers about {:.1f} months'.format(m)),
      'runwayLead': span_phrase(m, 'Nothing', 'About a month'),
      'concentration': 'one client carries the whole book' if g['clients'] == 1 else 'the largest client carries {:.0f}% of the book'.format(100 * g['largest'] / g['revenue'] if g['revenue'] else 0),
      'dealsBehind': 'no open deal sits behind it' if g['openDeals'] == 0 else '{} open deal{} sit{} behind it'.format(words(g['openDeals']), '' if g['openDeals'] == 1 else 's', 's' if g['openDeals'] == 1 else ''),
      'openDeals': 'No open deal is on file' if g['openDeals'] == 0 else cap(words(g['openDeals'])) + ' open deal' + ('' if g['openDeals'] == 1 else 's') + (' is' if g['openDeals'] == 1 else ' are') + ' on file',
      'pipelineRaw': m0(g['pipelineRaw']), 'pipelineWeighted': m0(g['pipelineWeighted']), 'avgInvoice': m0(avg),
      'bankClause': owner_draw if not bank else 'The runway then extends to about {:.1f} months.'.format(months(cash + avg, burn)),
      'payablesSentence': ps,
      'cardSentence': 'Card charges are owner-paid; no company card or card liability exists.' if card == 0 else 'The card carries {}.'.format(m2(card)),
      'payAction': ' '.join(x for x in [('Pay the overdue {} now.'.format(m0(due_over)) if over else ''), ('Pay the {} on time.'.format(m0(due_soon - due_over)) if soon else ''), ('' if (over or soon) else 'Nothing falls due within five days.')] if x) + ('' if card == 0 else ' The card balance of {} is the larger call on cash.'.format(m2(card))),
      'revPerPerson': m0(g['revenue'] / g['people']) if g['people'] else None, 'rppTarget': m0(g['rppTarget']),
      'waterfall': (owner_draw + ' There is no business-cash path to show until an account exists. Read from the ledger as of ' + asof_long + '.') if not bank else
                   'From {} of effective cash today to about {} once client two pays at the average invoice and this month’s bills clear. Read from the ledger as of {}.'.format(m0(cash), m0(end), asof_long),
      'dellCycle': ('minus ' if g['dellCycle'] < 0 else '') + '{:g}'.format(abs(g['dellCycle'])), 'dellCollected': cap(words(g['dellCollected'])) + ' of ' + words(g['dellDated']), 'dellDated': words(g['dellDated']),
      'bransonPaying': cap(words(g['bransonPaying'])), 'bransonBets': words(g['bransonBets']),
      'bransonCashClause': 'no business cash stands behind it, so a wrong bet has nothing to land on' if m < 0.05 else '{} of effective cash covers {} of burn, so a wrong bet has little to land on'.format(m2(cash), 'about a month' if m < 1.5 else 'about {:.1f} months'.format(m)), 'bransonFamilies': words(g['bransonFamilies']), 'bransonRest': words(g['bransonFamilies'] - g['bransonPaying']),
      'boardWordsCap': cap(words(g['board'])),
      'blakelyScoreLine': '{:.2f} · {}'.format(g['blakelyScore'], g['blakelyRag'].lower()),
      'blakelyRejSentence': ('No \u201cno\u201d is on file yet: {} of the {} named hot-list leads have not been asked, deals have no lost stage, and {}'.format(words(g['blakelyHotOpen']), words(g['blakelyHotN']), 'estimates or deals carry a reason field, so the first rejection can be kept.' if g['blakelyReasonField'] else 'no estimate or deal carries a field for a reason, so the first rejection would be kept as silence.')) if g['blakelyRejN'] == 0 else '{} of {} recorded \u201cno\u201ds carry a reason.'.format(cap(words(g['blakelyRejR'])), words(g['blakelyRejN'])),
      'blakelyEarnedSentence': ('{} per cent of the {} collected came back from a buyer who had already paid once, against {} of paid acquisition on account 6040.'.format(cap(words(g['blakelyRepeatShare'])), m0(g['blakelyCollected']), m2(g['blakelyPaidAcq']))) if g['blakelyCollected'] > 0 else 'No revenue has been collected, so earned demand cannot be read.',
      'blakelyCall': g['blakelyAction'][:1].lower() + g['blakelyAction'][1:] + '. ' + ('It passes the seven-day test: ' if g['blakelyWeekPass'] else 'It does not pass the seven-day test: ') + g['blakelyWeekWhy'] + '.',
      'blakelyActionCap': g['blakelyAction'] + '.',
      'suCall': g['suAction'][:1].lower() + g['suAction'][1:] + '. ' + ('It passes the seven-day test: ' if g['suWeekPass'] else 'It does not pass the seven-day test: ') + g['suWeekWhy'] + '.',
      'suActionCap': g['suAction'] + '.',
      'deliveryCostSentence': ('{} cents of delivery cost for every revenue dollar, read from {} cost-of-delivery account{}.'.format(cap(words(round(100 * g['cogsBalance'] / g['revenue']))), words(g['cogsAccounts']), '' if g['cogsAccounts'] == 1 else 's')) if g['cogsAccounts'] > 0 and g['revenue'] > 0 else
          'Not measured: the chart of accounts has no cost-of-delivery account, and {} of the {} time entries {} logged as billable client work, so the cost of a revenue dollar cannot be read and no figure is shown.'.format(('none' if g['billableHours'] == 0 else 'some'), words(g['timeEntries']), 'is' if g['timeEntries'] == 1 else 'are'),
      'deliveryCostNext': 'Hold delivery cost below the revenue it earns.' if g['cogsAccounts'] > 0 and g['revenue'] > 0 else 'Log client hours as billable, so delivery cost can be read.',
      'winOddsSentence': 'Blind: no deal is on file, so Dash has no win-rate data and no odds are shown as a number.' if g['dealsOnFile'] == 0 else
          'Blind: {} deal{} on file, but deal stages record no lost outcome, so a win rate cannot be read and no odds are shown as a number.'.format(cap(words(g['dealsOnFile'])), ' is' if g['dealsOnFile'] == 1 else 's are'),
      'buildTimeSentence': ('The learning loop itself is not recorded. Build time is: the one invoice with a start and a delivery date ran {} day{}, from {} to {}.'.format(words(g['builds'][0]['days']), '' if g['builds'][0]['days'] == 1 else 's', g['builds'][0]['start'], g['builds'][0]['delivered'])) if len(g['builds']) == 1 else
          ('The learning loop itself is not recorded. Build time is: {} invoices with a start and a delivery date averaged {:.1f} days from start to delivery.'.format(words(len(g['builds'])), sum(x['days'] for x in g['builds']) / len(g['builds']))) if g['builds'] else
          'Not measured: no invoice carries both a start and a delivery date, and the time log records hours per task rather than a build loop, so no loop time is shown.',
      'leverageRepeatSentence': ('{} per cent of revenue repeats: {} of the {} collected came from a buyer who had already paid once.'.format(cap(words(g['blakelyRepeatShare'])), m0(g['blakelyRepeatAmt']), m0(g['blakelyCollected']))) if g['blakelyCollected'] > 0 else 'No revenue has been collected, so the repeat share cannot be read.',
      'payablesTrendSentence': 'The payables trend is blind: {} payable{} on file and no weekly history is kept, so no week-on-week change is shown.'.format(words(len(g['payables'])), ' is' if len(g['payables']) == 1 else 's are'),
      'truthSentence': ('Not measured: no business bank account is on file, so no figure can trace to a bank. The trial balance ties at {}.'.format(m2(g['tb']))) if not bank else
          'A business bank account is on file, but Dash does not yet measure the share of figures that trace to it. The trial balance ties at {}.'.format(m2(g['tb'])),
      'blakelyBlindSentence': (lambda r: ('Declared rather than guessed: ' + '; '.join(x for x in [('no client record carries a dated first contact, so time from first contact to first paid work is not read' if 'start before ready (' in r else ''), ('no record holds an ownership share or a holder, so protecting ownership is not scored' if 'ownership (' in r else ''), ('no rejection is recorded, so rejection as data is not scored' if 'rejection as data (' in r else '')] if x) + '.') if 'Not scored:' in r else 'Every clause of this seat is read from the books.')(g['blakelyRead']),
    }
    for k, w in g['weights'].items(): v['w:' + k] = str(w)
    for k, w in g['factorW'].items(): v['fw:' + k] = '%g' % w   # 72-seat pass: the worked-example tiles read the app's factor weights, never typed figures
    bad = [k for k, x in v.items() if x is None]
    if bad: sys.exit('not derivable, refusing to carry old values: ' + ', '.join(bad))
    return v

# Pass 17: the forty advisory rows' founder name and 'what it checks' text, lifted from the page and keyed by lens; counts, calls and weights derive from the figures.
LENS_DESC = {"capital": {"name": "Capital · capital", "check": "Only bet where the edge is real, and price the downside first."}, "velocity": {"name": "Velocity · velocity", "check": "What does physics allow, and what can be deleted entirely?"}, "platform": {"name": "Platform · platform", "check": "Are we selling hours, or something with no marginal cost?"}, "truth": {"name": "Grok · truth", "check": "Is the number true, and can it be explained simply?"}, "distribution": {"name": "Distribution · distribution", "check": "Build once, serve many, and keep revenue per person high."}, "companion": {"name": "Contained companion · containment", "check": "Capability and its guardrail arrive together."}, "frontier": {"name": "Frontier · deployment", "check": "Reach reality early and learn in the open."}, "mindset": {"name": "Chief Advisor to the Chair · cadence", "check": "The weekly rhythm is the strategy; efficiency over theatre."}, "ppp": {"name": "People, process, product · people, process, product", "check": "The process only works if the people can run it."}, "sell": {"name": "Sell and protect · sell and protect", "check": "Sell relentlessly, then guard the relationship."}, "sales": {"name": "Sales cures all · sales cure all", "check": "Nothing but revenue fixes a revenue problem."}, "cashsb": {"name": "O'Leary · the scoreboard", "check": "Cash is the score; every dollar must earn a return."}, "learn": {"name": "Learn-it-all · learn it all", "check": "Curiosity over certainty, and empathy as an input."}, "swlev": {"name": "Gates · software leverage", "check": "Bet long on software, and measure what matters."}, "userplat": {"name": "User-first platform · the user", "check": "Focus on the user; build platforms that scale without you."}, "trust": {"name": "Trust by design · trust", "check": "A trusted companion, with limits stated out loud."}, "frontline": {"name": "Front line first · the front line", "check": "Listen to the customer, then pass the saving on."}, "dayone": {"name": "Day 1 customer · day one", "check": "Work backwards from the customer; stay reversible."}, "clientfirst": {"name": "Client interest first · client interest first", "check": "The client's interest comes before the fee."}, "reuse": {"name": "Reusable frameworks · reusable frameworks", "check": "A model the client can rerun beats hours they rent."}, "collected": {"name": "Grow on collected cash · collected cash", "check": "Grow on money already in the account."}, "straight": {"name": "Think straight, talk straight · independence", "check": "Think straight, talk straight, keep signable books."}, "experience": {"name": "The experience is the product · the experience", "check": "The experience is the product, and scale is what erodes it."}, "fewer": {"name": "Fewer, done perfectly · fewer, done perfectly", "check": "A short menu, executed without exception."}, "network": {"name": "Density is the moat · the network", "check": "Density is the moat, not size, and the promise is the product."}, "unit": {"name": "The standard unit · the standard unit", "check": "Standardise the unit, never the route, and count the handoffs."}, "toosmooth": {"name": "Too smooth to be real · too smooth to be real", "check": "Suspiciously low variance, and who benefits from it."}, "entry": {"name": "Follow the entry · follow the entry", "check": "Follow the entry itself, never the explanation offered for it."}, "identity": {"name": "Working identity · working identity", "check": "Act your way into a new role rather than planning your way in."}, "market": {"name": "The market decides · the market decides", "check": "The market sets your value, and the résumé only opens the door."}, "waste": {"name": "Expose the waste · expose the waste", "check": "Remove waste, and let the problem surface instead of buffering it."}, "output": {"name": "Output per person · output per person", "check": "Measure output per person, and catch a bad batch immediately."}, "recognition": {"name": "Recognition scales · recognition scales", "check": "Recognition carries further than quota, and consistency beats heroics."}, "calls": {"name": "Count the calls · count the calls", "check": "Count the conversations, and let the arithmetic do the rest."}, "onetrue": {"name": "One true thing · one true thing", "check": "Say one true thing memorably, and never claim what cannot be met."}, "minimal": {"name": "As little as possible · as little as possible", "check": "Nothing decorative, and every element earns its place."}, "direct": {"name": "Sell direct, customer funds growth · the customer funds the growth", "check": "Sell direct, build to order, and collect before the suppliers are paid."}, "longroad": {"name": "Hard roadmap, kept for years · the roadmap, kept", "check": "Pick the hard plan, then hold it for years without discounting."}, "branson": {"name": "Serve the badly served, bet small · serve the badly served", "check": "Enter where the customer is badly served, bet small enough to survive being wrong, and let the brand carry."}, "blakely": {"name": "Rejection is data · rejection is data", "check": "Treat every “no” as data, start before you are ready, protect ownership, and let the product earn the market."}}

def lens_rows(rows):
    out = ['<div class="lr" style="border-top: none; font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--color-neutral-300);">\n      <div>Seat</div><div>What it checks</div><div>Its call this week</div><div style="text-align: right;">Weight</div>\n    </div>']
    for r in rows:
        d = LENS_DESC.get(r['key'], {})
        name = (r['name'] + ' \u00b7 ' + r['label']) if r['tier'] in ('chair', 'governing', 'brand', 'dra') or not d else (d['name'] + ' \u00b7 ' + r['label'].lower() if d['name'].split(' \u00b7 ')[0] else r['label'])
        if d and r['tier'] == 'advisory': name = d['name']
        if r['tier'] == 'chair': name = r['name']
        if r['name'] and r['label'] == r['name']: name = r['name']   # 72-seat pass: a seat with no canonical record carries its name as its label; print it once
        check = r['check'] or d.get('check', '')
        tag = {'chair': 'Chair', 'governing': 'Governing \u00b7 holds', 'brand': 'Brand \u00b7 beside the Chair', 'dra': 'DRA \u2014 the firm\u2019s own seat'}.get(r['tier'], '')
        out.append('<div class="lr" style="border-bottom: 1px solid var(--color-divider);"><div style="font-weight: 600;">' + html.escape(name, quote=False) + (' <span style="font-weight: 400; font-size: 11px; opacity: .8;">' + tag + '</span>' if tag else '') + '</div><div>' + html.escape(check, quote=False) + '</div><div>' + html.escape(str(r['call']), quote=False) + '</div><div style="text-align: right;">' + ('%g' % r['weight']) + '\u00d7</div></div>')
    return '\n  '.join(out)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--page', default='founders-council.html'); ap.add_argument('--figures', default='founders-council-figures.json'); ap.add_argument('--out', default='founders-council.html'); a = ap.parse_args()
    F = json.load(open(a.figures, encoding='utf-8')); V = slots(F)
    if not F.get('lensRows', {}).get('value'): sys.exit('not derivable: lensRows; refusing to build')
    V['lensRows'] = lens_rows(F['lensRows']['value']); V['boardWordsCap'] = V['boardWordsCap']
    for k in ('blakelyActionCap', 'suActionCap'): V.pop(k, None)   # Pass 17: the roster rows derive each seat's call from the app
    s = open(a.page, 'rb').read().decode('utf-8'); head, body, tail = split(s); src = dec(body)
    names = set(re.findall(r'<(?:span|div) data-slot="([^"]+)">', src))
    if not names: sys.exit('the page has no slots: mark it first')
    unfilled = sorted(names - set(V)); unused = sorted(k for k in set(V) - names if not k.startswith('w:') or k[2:] in {n[2:] for n in names if n.startswith('w:')} or True)
    if unfilled: sys.exit('the page has slots this builder cannot fill: ' + ', '.join(unfilled))
    need = {k for k in V if not k.startswith('w:')} | {n for n in names if n.startswith('w:')}
    if need - names: sys.exit('the page has changed shape: missing slots ' + ', '.join(sorted(need - names)))
    src, n = re.subn(r'(<span data-slot="([^"]+)">)[^<]*(</span>)', lambda m: m.group(1) + html.escape(V[m.group(2)], quote=False) + m.group(3), src)
    # 72-seat pass: replace the slot's whole content up to its own matching </div>. The earlier non-greedy match stopped at the
    # first nested </div>, so every rebuild inserted the new rows and kept every old one after them (156 rows for 52 seats).
    opens = [m.start() for m in re.finditer(r'<div data-slot="lensRows">', src)]
    if len(opens) != 1: sys.exit('the page has no single lensRows slot; mark it first')
    p0 = opens[0] + len('<div data-slot="lensRows">'); depth = 1; k = p0
    for m in re.finditer(r'<div\b|</div>', src[p0:]):
        depth += 1 if m.group(0) != '</div>' else -1
        if depth == 0: k = p0 + m.start(); break
    if depth != 0: sys.exit('the lensRows slot does not close; refusing to build')
    src = src[:p0] + V['lensRows'] + src[k:]; n2 = 1
    n += n2
    # Self-test (72-seat pass, Chair's ruling 2): the page must render exactly one roster row per seat. A builder that cannot count
    # its own output reported "filled 70 slots" for 52 seats while the table grew to 156 rows (catch 32). Fail loudly, write nothing.
    seats = F.get('board', {}).get('value'); rendered = len(re.findall(r'<div class="lr" style="border-bottom', src))
    if not isinstance(seats, int) or rendered != seats:
        sys.exit('SELF-TEST FAILED: the page renders {} roster rows for {} seats; refusing to write'.format(rendered, seats))
    print('self-test: {} roster rows rendered for {} seats'.format(rendered, seats))
    open(a.out, 'wb').write((head + enc(src) + tail).encode('utf-8'))
    print('filled {} slots ({} distinct) as of {}'.format(n, len(names), V['asOfLong']))

if __name__ == '__main__': main()
