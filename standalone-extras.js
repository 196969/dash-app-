/* standalone-extras.js — Item 476, 27 Nov 2026. The tools and worked-out views each Dash standalone adds on top of its
   own page: the gaps found against the leading programs in each category. Every view reads only records on this page
   (Dash Command's rollup also reads the other standalones saved in this browser). Nothing here types a figure in. */
(function () {
  'use strict';
  function d(off) { var t = new Date(); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() + off); var p = function (n) { return String(n).padStart(2, '0'); }; return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()); }
  function days(h, iso) { var x = h.parseD(iso); return x ? Math.round((x - h.today()) / 86400000) : null; }
  function monthsAhead(h, n) { var t = h.today(), out = []; for (var i = 0; i < n; i++) { var m = new Date(t.getFullYear(), t.getMonth() + i, 1); out.push({ y: m.getFullYear(), m: m.getMonth(), label: h.MON[m.getMonth()] }); } return out; }
  function inMonth(h, iso, mm) { var x = h.parseD(iso); return !!x && x.getFullYear() === mm.y && x.getMonth() === mm.m; }
  var SEATS = ['AI and Automation', 'Operations and Process Excellence', 'Growth, Scaling and Entrepreneurship', 'Sales and Revenue', 'Marketing, Brand and Visibility', 'Finance, Capital and Tax', 'Leadership and Executive Coaching', 'Health, Longevity and Wellness', 'Mindset, Relationships and Resilience', 'Human Resources and People Operations'];   /* Item 547: the six seats, as Members lists them */
  /* Item 571: the cost of a gathering: the total if entered, otherwise the venue, AV, streaming and caption lines (6045) */
  function evCost(r) { var t = r.costs; if (t !== '' && t != null) return +t; var L = ['venueCost', 'avCost', 'streamCost', 'captionCost'].filter(function (k) { return r[k] !== '' && r[k] != null; }); return L.length ? L.reduce(function (a, k) { return a + (+r[k] || 0); }, 0) : null; }
  var KEYS = ['command', 'books', 'growth', 'projects', 'people', 'learn', 'portal', 'legal', 'acquisitions', 'connectors'];

  window.DashKitExtra = {
    command: {
      chart: { goals: 'status' },
      panels: [{
        title: 'Company rollup', purpose: 'Every Dash standalone saved in this browser, read in one place.',
        fn: function (data, h) {
          var rows = KEYS.filter(function (k) { return k !== 'command'; }).map(function (k) {
            var o = h.other(k), n = 0; Object.keys(o).forEach(function (id) { if (id.indexOf('__') === 0) return; if (Array.isArray(o[id])) n += o[id].filter(function (r) { return !r.__sample; }).length; });
            return { k: k, name: h.retail[k][0], price: h.retail[k][1], n: n };
          });
          var used = rows.filter(function (r) { return r.n; });
          return {
            chip: [used.length + ' of 9 in use', used.length ? 'blue' : 'grey'],
            tiles: [{ label: 'Standalones in use', value: used.length + ' of 9', tone: used.length ? 'blue' : 'grey' }, { label: 'Real records across them', value: String(used.reduce(function (a, r) { return a + r.n; }, 0)), tone: used.length ? 'green' : 'grey' }],
            bars: { labels: rows.map(function (r) { return r.name.replace('Dash ', '').slice(0, 6); }), values: rows.map(function (r) { return r.n; }), tone: 'blue', w: 320 },
            lines: rows.filter(function (r) { return !r.n; }).slice(0, 4).map(function (r) { return r.name + ' is not in use yet: $' + r.price + ' a month as a retail service.'; }),
            empty: used.length ? null : 'Empty: no other standalone holds real records in this browser yet. Sample records are not counted.'
          };
        }
      }, { title: 'Strategy chain', purpose: 'The nine levels, read together: priorities with no live initiative, overdue actions, and the levels still empty. Worked out from Strategy chain on this page.',
        fn: function (data, h) {   /* Item 550 Pass 3 */
          var C = data.chain || []; if (!C.length) return { empty: 'Empty: no line in the Strategy chain yet.' };
          var LV = ['Vision', 'Mission', 'Core values', 'Strategic priorities', 'Long-term goals', 'Initiatives', 'Strategies', 'Tactics', 'Action plan'];
          var nz = function (x) { return String(x == null ? '' : x).trim().toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
          var match = function (a, b) { a = nz(a); b = nz(b); if (!a || !b) return false; if (a === b) return true; var s = a.length < b.length ? a : b, l = a.length < b.length ? b : a; return s.length >= 4 && l.indexOf(s) >= 0; };
          var by = function (l) { return C.filter(function (r) { return r.level === l; }); };
          var pri = by('Strategic priorities'), ini = by('Initiatives'), act = by('Action plan');
          var noLive = pri.filter(function (p) { return !ini.some(function (x) { return !x.done && match(x.ties, p.text); }); });
          var t0 = h.today(); var over = act.filter(function (a) { var d = h.parseD(a.due); return !a.done && d && d < t0; });
          var missing = LV.filter(function (l) { return !by(l).length; });
          return { chip: [(LV.length - missing.length) + ' of 9 levels', missing.length ? 'amber' : 'green'],
            tiles: [{ label: 'Priorities', value: String(pri.length), tone: pri.length > 5 ? 'red' : pri.length ? 'blue' : 'grey' }, { label: 'No live initiative', value: pri.length ? String(noLive.length) : 'Empty', tone: pri.length ? (noLive.length ? 'red' : 'green') : 'grey' }, { label: 'Overdue actions', value: act.length ? String(over.length) : 'Empty', tone: act.length ? (over.length ? 'red' : 'green') : 'grey' }],
            bars: { labels: ['Vision', 'Mission', 'Values', 'Prior.', 'Goals', 'Init.', 'Strat.', 'Tactic', 'Action'], values: LV.map(function (l) { return by(l).length; }), tone: 'blue', w: 320 },
            lines: noLive.slice(0, 2).map(function (p) { return 'No live initiative: ' + p.text + '.'; }).concat(over.slice(0, 2).map(function (a) { return 'Overdue: ' + a.text + (a.owner ? ' (' + a.owner + ')' : '') + '.'; })).concat(missing.length ? ['Still empty: ' + missing.join(', ') + '.'] : []).concat(pri.length > 5 ? ['More than five priorities: focus is lost.'] : []) };
        }
      }]
    },

    books: {
      samples: { payroll: [{ period: 'Sample month', person: 'Sample employee', gross: '4200', tax: '640', paid: d(-10) }], salestax: [{ period: 'Sample quarter', sales: '12000', rate: '7', collected: '780', due: d(18), filed: false }] },
      panels: [{
        title: 'Cash coming in', purpose: 'Unpaid invoices by due month: what is past due and what lands next.',
        fn: function (data, h) {
          var U = (data.invoices || []).filter(function (r) { return !r.paid && h.num(r.amount) > 0; });
          if (!U.length) return { empty: 'Empty: no unpaid invoices on this page.' };
          var M = monthsAhead(h, 4), past = U.filter(function (r) { var x = days(h, r.due); return x !== null && x < 0; });
          var vals = [past.reduce(function (a, r) { return a + h.num(r.amount); }, 0)].concat(M.map(function (mm) { return U.filter(function (r) { var x = days(h, r.due); return x !== null && x >= 0 && inMonth(h, r.due, mm); }).reduce(function (a, r) { return a + h.num(r.amount); }, 0); }));
          var total = U.reduce(function (a, r) { return a + h.num(r.amount); }, 0), d30 = U.filter(function (r) { var x = days(h, r.due); return x !== null && x >= 0 && x <= 30; }).reduce(function (a, r) { return a + h.num(r.amount); }, 0);
          return { chip: past.length ? [past.length + ' past due', 'red'] : ['On track', 'blue'], tiles: [{ label: 'Unpaid in total', value: h.money0(total), tone: 'blue' }, { label: 'Past due', value: h.money0(vals[0]), tone: vals[0] ? 'red' : 'green' }, { label: 'Due in 30 days', value: h.money0(d30), tone: 'amber' }], bars: { labels: ['Past'].concat(M.map(function (m) { return m.label; })), values: vals, money: true, tone: 'green' } };
        }
      }, {
        title: 'Receivables aging', purpose: 'Unpaid invoices by how far past their due date.',
        fn: function (data, h) {
          var U = (data.invoices || []).filter(function (r) { return !r.paid && h.num(r.amount) > 0; }); if (!U.length) return { empty: 'Empty: no unpaid invoices on this page.' };
          var B = [['Not yet due', 'green', -1e9, 0], ['1–30 days', 'amber', 1, 30], ['31–60 days', '#f97316', 31, 60], ['61–90 days', 'red', 61, 90], ['Over 90 days', '#991b1b', 91, 1e9]];
          var segs = B.map(function (b) { var v = U.filter(function (r) { var x = days(h, r.due); var late = x === null ? 0 : -x; return late >= b[2] && late <= b[3]; }).reduce(function (a, r) { return a + h.num(r.amount); }, 0); return { label: b[0], value: v, color: b[1], fmt: h.money0(v) }; });
          var late = segs.slice(1).reduce(function (a, s) { return a + s.value; }, 0);
          return { chip: late ? ['Behind', 'red'] : ['Current', 'green'], donut: { segs: segs, center: U.length + '', sub: 'unpaid' } };
        }
      }]
    },

    growth: {
      total: { quote: [function (r) { return (+r.qty || 0) * (+r.unit || 0); }, 'Quote total'] },
      samples: { quote: [{ item: 'Sample service, one time', qty: '1', unit: '1500', note: 'Sample' }, { item: 'Sample monthly retail service', qty: '3', unit: '149', note: 'Three months' }] },
      tools: [{
        id: 'deals', title: 'Deal pipeline', purpose: 'Every open deal with its stage, value, chance and close date; the weighted forecast is worked out for you.',
        cols: [{ k: 'deal', label: 'Deal' }, { k: 'client', label: 'Client' }, { k: 'stage', label: 'Stage', type: 'select', opts: ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'] }, { k: 'value', label: 'Value', type: 'money' }, { k: 'prob', label: 'Chance %', type: 'num' }, { k: 'close', label: 'Close date', type: 'date' }],
        calc: [{ label: 'Weighted', fn: function (r) { var v = +r.value || 0, p = r.stage === 'Won' ? 100 : r.stage === 'Lost' ? 0 : Math.max(0, Math.min(100, +r.prob || 0)); return { text: window.DashKit.money(v * p / 100) }; } }],
        due: 'close', label: 'deal', isDone: function (r) { return r.stage === 'Won' || r.stage === 'Lost'; },
        summary: function (R) { var open = R.filter(function (r) { return r.stage !== 'Won' && r.stage !== 'Lost'; }); var w = open.reduce(function (a, r) { return a + (+r.value || 0) * Math.max(0, Math.min(100, +r.prob || 0)) / 100; }, 0); return open.length + ' open deal' + (open.length === 1 ? '' : 's') + ', weighted forecast ' + window.DashKit.money(w) + '.'; },
        sample: [{ deal: 'Close & reporting setup', client: 'Sample Co A', stage: 'Proposal', value: '6000', prob: '50', close: d(20) }, { deal: 'Retail Essentials', client: 'Sample Co B', stage: 'Negotiation', value: '3000', prob: '75', close: d(9) }, { deal: 'Diagnostic', client: 'Sample Co C', stage: 'Won', value: '1500', prob: '100', close: d(-12) }, { deal: 'Sales system build', client: 'Sample Co D', stage: 'Lead', value: '9000', prob: '10', close: d(55) }]
      }],
      panels: [{
        title: 'Weighted forecast', purpose: 'Open deals by close month, each weighted by its chance.',
        fn: function (data, h) {
          var D = data.deals || []; if (!D.length) return { empty: 'Empty: no deals in the pipeline yet.' };
          var open = D.filter(function (r) { return r.stage !== 'Won' && r.stage !== 'Lost'; }), M = monthsAhead(h, 4);
          var wv = function (r) { return h.num(r.value) * Math.max(0, Math.min(100, h.num(r.prob))) / 100; };
          var won = D.filter(function (r) { return r.stage === 'Won'; }).length, lost = D.filter(function (r) { return r.stage === 'Lost'; }).length;
          return { tiles: [{ label: 'Open pipeline', value: h.money0(open.reduce(function (a, r) { return a + h.num(r.value); }, 0)), tone: 'blue' }, { label: 'Weighted', value: h.money0(open.reduce(function (a, r) { return a + wv(r); }, 0)), tone: 'green' }, { label: 'Win rate', value: won + lost ? Math.round(won / (won + lost) * 100) + '%' : 'Not yet', tone: won + lost ? (won >= lost ? 'green' : 'red') : 'grey' }],
            bars: { labels: M.map(function (m) { return m.label; }), values: M.map(function (mm) { return open.filter(function (r) { return inMonth(h, r.close, mm); }).reduce(function (a, r) { return a + wv(r); }, 0); }), money: true, tone: 'blue' } };
        }
      }]
    },

    projects: {
      samples: { quality: [{ date: d(-4), job: 'Sample job', check: 'Final inspection', result: 'Pass', follow: '', closed: true }, { date: d(-2), job: 'Sample job 2', check: 'Weld test', result: 'Rework', follow: d(5), closed: false }], suppliers: [{ supplier: 'Sample supplier', period: 'Sample quarter', ontime: '92', quality: '96', price: '88' }] },
      tools: [{
        id: 'tasks', title: 'Projects and tasks', purpose: 'Every task with its owner, status and dates; blocked work is flagged.',
        cols: [{ k: 'project', label: 'Project' }, { k: 'task', label: 'Task' }, { k: 'owner', label: 'Owner' }, { k: 'status', label: 'Status', type: 'select', opts: ['To do', 'Doing', 'Blocked', 'Done'] }, { k: 'start', label: 'Start', type: 'date' }, { k: 'due', label: 'Due', type: 'date' }],
        due: 'due', label: 'task', isDone: function (r) { return r.status === 'Done'; }, flag: function (r) { return r.status === 'Blocked' ? 'Projects and tasks: ' + (r.task || '(unnamed)') + ' is blocked' : ''; },
        sample: [{ project: 'Client onboarding', task: 'Collect records', owner: 'Sample owner', status: 'Doing', start: d(-5), due: d(3) }, { project: 'Client onboarding', task: 'Kick-off call', owner: 'Sample owner', status: 'Done', start: d(-9), due: d(-6) }, { project: 'Process map', task: 'Interview the team', owner: 'Sample lead', status: 'Blocked', start: d(-2), due: d(8) }, { project: 'Process map', task: 'Draft the map', owner: 'Sample lead', status: 'To do', start: d(6), due: d(18) }]
      }],
      panels: [{
        title: 'Work by owner', purpose: 'Open tasks per person, and what is blocked.',
        fn: function (data, h) {
          var T = data.tasks || []; if (!T.length) return { empty: 'Empty: no tasks yet.' };
          var open = T.filter(function (r) { return r.status !== 'Done'; }), by = {}; open.forEach(function (r) { var o = r.owner || '(no owner)'; by[o] = (by[o] || 0) + 1; });
          var names = Object.keys(by).slice(0, 8), blocked = T.filter(function (r) { return r.status === 'Blocked'; }).length;
          return { chip: blocked ? [blocked + ' blocked', 'red'] : ['Flowing', 'green'], tiles: [{ label: 'Open tasks', value: String(open.length), tone: 'blue' }, { label: 'Blocked', value: String(blocked), tone: blocked ? 'red' : 'green' }, { label: 'Done', value: String(T.length - open.length), tone: 'green' }], bars: { labels: names.map(function (n) { return n.split(' ')[0].slice(0, 8); }), values: names.map(function (n) { return by[n]; }), tone: 'blue' } };
        }
      }]
    },

    people: {
      samples: { bands: [{ role: 'Sample coordinator', band: 'B2', min: '42000', mid: '50000', max: '58000' }], reviews: [{ person: 'Sample employee', type: '90-day', due: d(10), done: false }, { person: 'Sample employee 2', type: 'Annual', due: d(-20), done: true }], timeoff: [{ person: 'Sample employee', kind: 'Vacation', from: d(21), to: d(25), approved: true }] },
      panels: [{
        title: 'Headcount and time off', purpose: 'Who is on the team by type, and time-off days by month.',
        fn: function (data, h) {
          var O = data.org || [], T = data.timeoff || [], R = data.reviews || [];
          if (!O.length && !T.length) return { empty: 'Empty: no people or time off recorded yet.' };
          var c = function (k) { return O.filter(function (r) { return r.kind === k; }).length; };
          var M = monthsAhead(h, 4), dd = function (r) { var a = h.parseD(r.from), b = h.parseD(r.to) || a; return a ? Math.max(1, Math.round((b - a) / 86400000) + 1) : 0; };
          var rd = R.filter(function (r) { return r.done; }).length;
          return { tiles: [{ label: 'Employees', value: String(c('Employee')), tone: 'blue' }, { label: 'Contractors', value: String(c('Contractor')), tone: 'blue' }, { label: 'Open roles', value: String(c('Open role')), tone: c('Open role') ? 'amber' : 'green' }, { label: 'Reviews done', value: R.length ? rd + ' of ' + R.length : 'Empty', tone: R.length ? (rd === R.length ? 'green' : 'red') : 'grey' }],
            bars: { labels: M.map(function (m) { return m.label; }), values: M.map(function (mm) { return T.filter(function (r) { return inMonth(h, r.from, mm); }).reduce(function (a, r) { return a + dd(r); }, 0); }), tone: 'amber' } };
        }
      },
      { title: 'Critical roles and loss exposure', purpose: 'Roles at risk, successors, bench depth and the people whose loss would hurt most. Worked out from Critical roles and Regrettable-loss segments on this page.',
        fn: function (data, h) {   /* Item 550 Passes 1 and 2 */
          var Ro = data.roles || [], Se = data.segments || []; if (!Ro.length && !Se.length) return { empty: 'Empty: no critical role or tagged person recorded yet.' };
          var nz = function (x) { return String(x == null ? '' : x).trim().toLowerCase().replace(/\s+/g, ' '); };
          var risks = function (r) { return ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'].filter(function (k) { return !!r[k]; }).length; };
          var tags = function (p) { return ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9'].filter(function (k) { return !!p[k]; }).length; };
          var live = Se.filter(function (p) { return !p.exit; });
          var bench = function (r) { return live.filter(function (p) { return p.t3 && nz(p.succfor) && nz(p.succfor) === nz(r.role); }).length; };
          var atRisk = Ro.filter(function (r) { return risks(r) >= 3; }), noSucc = Ro.filter(function (r) { return !String(r.succ || '').trim(); });
          var exposed = live.filter(function (p) { return tags(p) >= 2 && !String(p.backup || '').trim(); });
          var hired = Se.filter(function (p) { return h.parseD(p.start); }), both = hired.filter(function (p) { return h.parseD(p.exit); });
          var early = both.filter(function (p) { var d = (h.parseD(p.exit) - h.parseD(p.start)) / 86400000; return d >= 0 && d <= 90; });
          return { tiles: [{ label: 'Roles at risk', value: Ro.length ? String(atRisk.length) : 'Empty', tone: Ro.length ? (atRisk.length ? 'red' : 'green') : 'grey' }, { label: 'No named successor', value: Ro.length ? String(noSucc.length) : 'Empty', tone: Ro.length ? (noSucc.length ? 'amber' : 'green') : 'grey' }, { label: 'Exposed people', value: Se.length ? String(exposed.length) : 'Empty', tone: Se.length ? (exposed.length ? 'red' : 'green') : 'grey' }, { label: 'Early-exit rate', value: both.length && hired.length ? Math.round(early.length / hired.length * 100) + '%' : 'Not run', tone: both.length ? 'blue' : 'grey' }],
            bars: Ro.length ? { labels: Ro.slice(0, 6).map(function (r) { return String(r.role || 'Role').slice(0, 8); }), values: Ro.slice(0, 6).map(risks), tone: 'red' } : null,
            lines: Ro.slice(0, 4).map(function (r) { return (r.role || 'Role') + ': ' + risks(r) + ' of 6 risks, successor ' + (String(r.succ || '').trim() || 'Empty') + ', bench ' + bench(r) + '.'; }).concat(exposed.slice(0, 3).map(function (p) { return (p.person || 'Person') + ' is exposed: ' + tags(p) + ' tags and no backup.'; })) };
        }
      }]
    },

    learn: {
      samples: { assess: [{ learner: 'Sample learner', assessment: 'Module 1 check', date: d(-6), score: '86', pass: '80', cert: 'Sample certificate' }, { learner: 'Sample learner 2', assessment: 'Module 1 check', date: d(-3), score: '72', pass: '80', cert: '' }], content: [{ title: 'Sample lesson', course: 'Sample course', author: 'Sample author', status: 'In review', due: d(7) }] },
      panels: [{
        title: 'Learner leaderboard', purpose: 'Points: 10 for each course completed, 20 for each assessment passed.',
        fn: function (data, h) {
          var Cr = data.courses || [], A = data.assess || []; if (!Cr.length && !A.length) return { empty: 'Empty: no courses or assessments recorded yet.' };
          var pts = {}; Cr.forEach(function (r) { if (r.done) pts[r.learner || '(unnamed)'] = (pts[r.learner || '(unnamed)'] || 0) + 10; }); A.forEach(function (r) { if (h.num(r.score) >= h.num(r.pass) && r.score !== '') pts[r.learner || '(unnamed)'] = (pts[r.learner || '(unnamed)'] || 0) + 20; });
          var top = Object.keys(pts).sort(function (a, b) { return pts[b] - pts[a]; }).slice(0, 6), done = Cr.filter(function (r) { return r.done; }).length, passed = A.filter(function (r) { return r.score !== '' && h.num(r.score) >= h.num(r.pass); }).length;
          return { tiles: [{ label: 'Completion', value: Cr.length ? Math.round(done / Cr.length * 100) + '%' : 'Empty', tone: Cr.length ? (done / Cr.length >= 0.8 ? 'green' : done / Cr.length >= 0.5 ? 'blue' : 'red') : 'grey' }, { label: 'Pass rate', value: A.length ? Math.round(passed / A.length * 100) + '%' : 'Empty', tone: A.length ? (passed / A.length >= 0.8 ? 'green' : 'red') : 'grey' }],
            bars: top.length ? { labels: top.map(function (n) { return n.split(' ')[0].slice(0, 8); }), values: top.map(function (n) { return pts[n]; }), tone: 'green' } : null, lines: top.slice(0, 3).map(function (n, i) { return (i + 1) + '. ' + n + ' · ' + pts[n] + ' points'; }) };
        }
      }]
    },

    portal: {
      samples: { docs: [{ date: d(-5), client: 'Sample client', doc: 'Engagement letter', dir: 'Sent', sig: 'Out for signature', ref: 'Sample' }], invoices: [{ client: 'Sample client', no: 'S-101', due: d(6), amount: '1500', paid: false }], csat: [{ client: 'Sample client', date: d(-15), score: '9', comment: 'Sample comment' }, { client: 'Sample client 2', date: d(-40), score: '7', comment: 'Sample' }] },
      panels: [{
        title: 'Service level', purpose: 'Open client requests by priority and age, and satisfaction over time.',
        fn: function (data, h) {
          var Q = data.requests || [], S = data.csat || []; if (!Q.length && !S.length) return { empty: 'Empty: no requests or scores recorded yet.' };
          var open = Q.filter(function (r) { return !r.done; }), age = open.length ? Math.round(open.reduce(function (a, r) { var x = days(h, r.date); return a + (x === null ? 0 : -x); }, 0) / open.length) : 0;
          var avg = S.length ? S.reduce(function (a, r) { return a + h.num(r.score); }, 0) / S.length : null, M = monthsAhead(h, 1)[0];
          var six = []; for (var i = 5; i >= 0; i--) { var t = h.today(), m = new Date(t.getFullYear(), t.getMonth() - i, 1); six.push({ y: m.getFullYear(), m: m.getMonth(), label: h.MON[m.getMonth()] }); }
          return { tiles: [{ label: 'Open requests', value: String(open.length), tone: open.length ? 'blue' : 'green' }, { label: 'Average age, open', value: open.length ? age + ' days' : '—', tone: age > 7 ? 'red' : 'blue' }, { label: 'Satisfaction average', value: avg == null ? 'Empty' : (Math.round(avg * 10) / 10) + ' of 10', tone: avg == null ? 'grey' : avg >= 8 ? 'green' : avg >= 6 ? 'blue' : 'red' }],
            donut: open.length ? { segs: ['High', 'Normal', 'Low'].map(function (p) { return { label: p, value: open.filter(function (r) { return r.pri === p; }).length, color: p === 'High' ? 'red' : p === 'Normal' ? 'blue' : 'grey' }; }), center: String(open.length), sub: 'open' } : null,
            bars: S.length ? { labels: six.map(function (m) { return m.label; }), values: six.map(function (mm) { var a = S.filter(function (r) { return inMonth(h, r.date, mm); }); return a.length ? Math.round(a.reduce(function (x, r) { return x + h.num(r.score); }, 0) / a.length * 10) / 10 : 0; }), tone: 'green' } : null };
        }
      }]
    },

    legal: {
      samples: { esig: [{ doc: 'Sample NDA', party: 'Sample party', sent: d(-8), signed: d(-6), tool: 'Sample tool' }], insurance: [{ kind: 'General liability', carrier: 'Sample carrier', limit: '1000000', premium: '900', renew: d(50) }], privacy: [{ data: 'Client contact details', purpose: 'Service delivery', basis: 'Contract', where: 'Sample system', keep: 'Engagement plus 7 years', review: d(90) }] },
      tools: [{
        id: 'contracts', title: 'Contracts and renewals', purpose: 'Every contract with its end date and notice period; the date to give notice is worked out for you.',
        cols: [{ k: 'contract', label: 'Contract' }, { k: 'party', label: 'Other party' }, { k: 'value', label: 'Annual value', type: 'money' }, { k: 'start', label: 'Start', type: 'date' }, { k: 'end', label: 'End or renewal', type: 'date' }, { k: 'notice', label: 'Notice days', type: 'num' }, { k: 'auto', label: 'Auto-renews', type: 'check' }],
        calc: [{ label: 'Give notice by', fn: function (r) { var p = String(r.end || '').split('-'); if (p.length !== 3) return { text: '—' }; var e = new Date(+p[0], +p[1] - 1, +p[2]); e.setDate(e.getDate() - (+r.notice || 0)); var t = new Date(); t.setHours(0, 0, 0, 0); var left = Math.round((e - t) / 86400000); var txt = e.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][e.getMonth()] + ' ' + e.getFullYear(); return { text: txt + (left < 0 ? ' (passed)' : ' (' + left + ' days)'), bad: left >= 0 && left <= 30 }; } }],
        due: 'end', label: 'contract',
        sample: [{ contract: 'Office lease', party: 'Sample landlord', value: '18000', start: d(-300), end: d(65), notice: '60', auto: true }, { contract: 'Software licence', party: 'Sample vendor', value: '2400', start: d(-200), end: d(160), notice: '30', auto: true }]
      }],
      panels: [{
        title: 'Renewals ahead', purpose: 'Policies, insurance, privacy reviews and contracts coming due in the next four months.',
        fn: function (data, h) {
          var src = [['policies', 'next'], ['insurance', 'renew'], ['privacy', 'review'], ['contracts', 'end']], all = [];
          src.forEach(function (s) { (data[s[0]] || []).forEach(function (r) { if (r[s[1]]) all.push(r[s[1]]); }); });
          if (!all.length) return { empty: 'Empty: no renewal dates recorded yet.' };
          var M = monthsAhead(h, 4), past = all.filter(function (x) { var v = days(h, x); return v !== null && v < 0; }).length;
          var prem = (data.insurance || []).reduce(function (a, r) { return a + h.num(r.premium); }, 0), cval = (data.contracts || []).reduce(function (a, r) { return a + h.num(r.value); }, 0);
          return { chip: past ? [past + ' past date', 'red'] : ['On track', 'blue'], tiles: [{ label: 'Insurance premiums', value: h.money0(prem), tone: 'blue' }, { label: 'Contract value, annual', value: h.money0(cval), tone: 'blue' }, { label: 'Past their date', value: String(past), tone: past ? 'red' : 'green' }], bars: { labels: M.map(function (m) { return m.label; }), values: M.map(function (mm) { return all.filter(function (x) { return inMonth(h, x, mm); }).length; }), tone: 'amber' } };
        }
      }]
    },

    acquisitions: {
      samples: { reporting: [{ report: 'Sample monthly lender pack', to: 'Sample lender', period: 'Sample month', due: d(8), sent: false }] },
      tools: [{
        id: 'valuation', title: 'Valuation range', purpose: 'Value a business from its earnings and a multiple range; the low, middle and high values are worked out for you.',
        cols: [{ k: 'company', label: 'Company' }, { k: 'metric', label: 'Earnings measure', type: 'select', opts: ['EBITDA', 'SDE', 'Revenue'] }, { k: 'amount', label: 'Amount', type: 'money' }, { k: 'low', label: 'Low multiple', type: 'num' }, { k: 'high', label: 'High multiple', type: 'num' }, { k: 'basis', label: 'Basis for the multiples' }],
        calc: [{ label: 'Low value', fn: function (r) { return { text: window.DashKit.money((+r.amount || 0) * (+r.low || 0)) }; } }, { label: 'Middle', fn: function (r) { return { text: window.DashKit.money((+r.amount || 0) * ((+r.low || 0) + (+r.high || 0)) / 2) }; } }, { label: 'High value', fn: function (r) { return { text: window.DashKit.money((+r.amount || 0) * (+r.high || 0)), bad: (+r.high || 0) < (+r.low || 0) }; } }],
        label: 'company', sample: [{ company: 'Sample target', metric: 'EBITDA', amount: '400000', low: '3', high: '4.5', basis: 'Sample: your adviser’s comparable sales' }]
      }, {
        id: 'qa', title: 'Buyer Q&A', purpose: 'Every buyer question with its owner and due date, so none sits unanswered.',
        cols: [{ k: 'date', label: 'Asked', type: 'date' }, { k: 'buyer', label: 'Buyer' }, { k: 'question', label: 'Question' }, { k: 'stream', label: 'Area', type: 'select', opts: ['Finance', 'Legal', 'People', 'Customers', 'Operations', 'Systems'] }, { k: 'owner', label: 'Owner' }, { k: 'due', label: 'Answer by', type: 'date' }, { k: 'answered', label: 'Answered', type: 'check' }],
        due: 'due', label: 'question', doneCol: 'answered',
        sample: [{ date: d(-3), buyer: 'Sample buyer', question: 'Three years of monthly revenue by customer', stream: 'Finance', owner: 'Sample owner', due: d(2), answered: false }, { date: d(-6), buyer: 'Sample buyer', question: 'Key customer contracts', stream: 'Legal', owner: 'Sample owner', due: d(-1), answered: false }]
      }],
      panels: [{
        title: 'Integration progress by area', purpose: 'Share of 100-day actions done in each area.',
        fn: function (data, h) {
          var H = data.hundred || []; if (!H.length) return { empty: 'Empty: no 100-day actions yet.' };
          var areas = ['Finance', 'People', 'Customers', 'Systems', 'Operations', 'Legal'], pct = areas.map(function (a) { var x = H.filter(function (r) { return r.stream === a; }); return x.length ? Math.round(x.filter(function (r) { return r.done; }).length / x.length * 100) : 0; });
          var done = H.filter(function (r) { return r.done; }).length;
          return { chip: [Math.round(done / H.length * 100) + '% done', done === H.length ? 'green' : 'blue'], bars: { labels: areas.map(function (a) { return a.slice(0, 6); }), values: pct, tone: 'green' }, lines: [done ? 'Bars show the share done in each area, out of 100.' : 'No 100-day action is done yet, so every area reads 0%.'] };
        }
      }]
    },

    connectors: {
      samples: { access: [{ date: d(-60), by: 'Sample owner', scope: 'All app users', found: 'Sample: one leaver removed', next: d(30) }], backup: [{ date: d(-7), system: 'Sample books', action: 'Restore tested', result: 'OK', by: 'Sample owner', next: d(23) }] },
      tools: [{
        id: 'subs', title: 'Software subscriptions', purpose: 'Every paid app with its seats, cost and renewal; unused seats are flagged.',
        cols: [{ k: 'app', label: 'App' }, { k: 'owner', label: 'Owner' }, { k: 'seats', label: 'Seats paid', type: 'num' }, { k: 'used', label: 'Seats used', type: 'num' }, { k: 'monthly', label: 'Monthly cost', type: 'money' }, { k: 'renew', label: 'Renews', type: 'date' }],
        calc: [{ label: 'Annual cost', fn: function (r) { return { text: window.DashKit.money((+r.monthly || 0) * 12) }; } }, { label: 'Unused seats', fn: function (r) { var u = (+r.seats || 0) - (+r.used || 0); return { text: r.seats === '' || r.used === '' ? '—' : String(u), bad: u > 0 && r.seats !== '' && r.used !== '' }; } }],
        due: 'renew', label: 'app',
        sample: [{ app: 'Sample office suite', owner: 'Sample owner', seats: '5', used: '3', monthly: '62.5', renew: d(40) }, { app: 'Sample e-signature', owner: 'Sample owner', seats: '1', used: '1', monthly: '25', renew: d(12) }]
      }],
      panels: [{
        title: 'Spend and seats', purpose: 'What the software costs and what sits unused.',
        fn: function (data, h) {
          var S = data.subs || []; if (!S.length) return { empty: 'Empty: no subscriptions recorded yet.' };
          var m = S.reduce(function (a, r) { return a + h.num(r.monthly); }, 0), waste = S.reduce(function (a, r) { var s = h.num(r.seats), u = h.num(r.used); return a + (s > 0 && u < s && r.used !== '' ? h.num(r.monthly) * (s - u) / s : 0); }, 0);
          var by = {}; S.forEach(function (r) { var o = r.owner || '(no owner)'; by[o] = (by[o] || 0) + h.num(r.monthly); }); var names = Object.keys(by).slice(0, 6);
          return { chip: waste ? ['Unused seats', 'red'] : ['Lean', 'green'], tiles: [{ label: 'Monthly spend', value: h.money0(m), tone: 'blue' }, { label: 'Annual spend', value: h.money0(m * 12), tone: 'blue' }, { label: 'Spent on unused seats, monthly', value: h.money0(waste), tone: waste ? 'red' : 'green' }], bars: { labels: names.map(function (n) { return n.split(' ')[0].slice(0, 8); }), values: names.map(function (n) { return by[n]; }), money: true, tone: 'blue' } };
        }
      }]
    },

    /* Item 561: eleven seats, full pricing, two pipelines, the Dash Executive Leader Program, certificates, credits, the Mirror Review, WhatsApp and Advisory Bench logs, magazine features and events. Item 547: Dash Mentorship's core, closed on the page's own records: a Mentors register, mentor matching and a session calendar. */
    mentorship: {
      howto: ['List each mentor in Mentors with the seats they hold and how many members they can take; name the mentor on the member record once you pair them.', 'Read Mentor matching for who is waiting and who has a place free, and the Session calendar for the month ahead.'],
      tools: [{
        id: 'mentors', title: 'Mentors', purpose: 'Each mentor, the seats they hold and how many members they can take. Matching reads only this list and Members.',
        label: 'name',
        cols: [{ k: 'name', label: 'Mentor', type: 'text' }, { k: 'seat', label: 'Seat held', type: 'select', opts: SEATS }, { k: 'seat2', label: 'Second seat', type: 'select', opts: ['None'].concat(SEATS) }, { k: 'capacity', label: 'Members they can take', type: 'num' }, { k: 'status', label: 'Status', type: 'select', opts: ['Active', 'Paused'] }, { k: 'founding', label: 'Founding Six', type: 'check' }, { k: 'fexp', label: 'Founding status ends', type: 'date' }, { k: 'mirror', label: 'Mirror test passed on', type: 'date' }, { k: 'pledge', label: 'Ethics pledge signed on', type: 'date' }, { k: 'consent', label: 'Consent to be named', type: 'check' }, { k: 'wa', label: 'WhatsApp seat group', type: 'text' }],
        calc: [{ label: 'Places', fn: function (r) { var c = +r.capacity; if (!(c > 0)) return { text: 'Blind \u00b7 no capacity declared', bad: true }; if (c > 3) return { text: c + ' declared \u00b7 above the cap of three', bad: true }; return { text: c + ' declared' }; } }],
        summary: function (R) { var a = R.filter(function (r) { return r.status === 'Active'; }).length; return R.length ? a + ' active of ' + R.length + '.' : 'No mentors yet.'; },
        sample: [{ name: 'Sample mentor A', seat: 'Operations and Process Excellence', seat2: 'None', capacity: '1', status: 'Active' }, { name: 'Sample mentor B', seat: 'Sales and Revenue', seat2: 'Growth, Scaling and Entrepreneurship', capacity: '3', status: 'Active' }]
      }, {
        id: 'candidates', title: 'Mentor candidates', purpose: 'Every mentor candidate from first conversation to seated. Reached only through the Chair’s own channels.', label: 'name',
        cols: [{ k: 'name', label: 'Candidate', type: 'text' }, { k: 'seat', label: 'Seat', type: 'select', opts: SEATS }, { k: 'source', label: 'Source', type: 'text' }, { k: 'stage', label: 'Stage', type: 'select', opts: ['Sourced', 'Conversation', 'Mirror test', 'Application', 'Admitted', 'Seated', 'Declined'] }, { k: 'last', label: 'Last touch', type: 'date' }, { k: 'next', label: 'Next step', type: 'text' }],
        summary: function (R) { var s = R.filter(function (r) { return r.stage === 'Seated'; }).length; return R.length ? R.length + ' candidates, ' + s + ' seated.' : 'No candidates yet.'; },
        sample: [{ name: 'Sample candidate A', seat: 'AI and Automation', source: 'Chair’s LinkedIn', stage: 'Conversation', last: '', next: 'Mirror test' }]
      }, {
        id: 'pipeline', title: 'Member pipeline', purpose: 'Every prospective member from the Fit Assessment to seated.', label: 'name',
        cols: [{ k: 'name', label: 'Name', type: 'text' }, { k: 'business', label: 'Business', type: 'text' }, { k: 'source', label: 'Source', type: 'text' }, { k: 'stage', label: 'Stage', type: 'select', opts: ['Fit Assessment', 'Fit call', 'Agreement', 'Baseline filed', 'Seated', 'Closed'] }, { k: 'route', label: 'Route', type: 'select', opts: ['Community', 'Seat member', 'Mastermind'] }, { k: 'nextdate', label: 'Next date', type: 'date' }],
        summary: function (R) { return R.length ? R.length + ' in the pipeline.' : 'No prospects yet.'; },
        sample: [{ name: 'Sample prospect A', business: 'Sample Co.', source: 'Office hours', stage: 'Fit call', route: 'Seat member', nextdate: '' }]
      }, {
        id: 'elp', title: 'Dash Executive Leader Program', purpose: 'Candidates and Executive Members: gates, quarter, the yearly number and board reads.', label: 'name',
        cols: [{ k: 'name', label: 'Leader', type: 'text' }, { k: 'role', label: 'Role', type: 'text' }, { k: 'quarter', label: 'Quarter', type: 'select', opts: ['Q1 Foundations', 'Q2 Leading leaders', 'Q3 Executive presence', 'Q4 Give back', 'Completed'] }, { k: 'number', label: 'Yearly number', type: 'text' }, { k: 'evidence', label: 'Evidence', type: 'text' }, { k: 'status', label: 'Status', type: 'select', opts: ['Candidate', 'Executive Member'] }],
        calc: [{ label: 'Evidence', fn: function (r) { return r.evidence ? { text: 'Held' } : { text: 'No evidence yet', bad: r.quarter === 'Completed' }; } }],
        sample: [{ name: 'Sample leader A', role: 'Operations manager', quarter: 'Q1 Foundations', number: 'First-year retention', evidence: '', status: 'Candidate' }]
      }, {
        id: 'certs', title: 'Certificate register', purpose: 'Every certificate of completion, issued only when the mentor signs off and the Chair confirms. Not a professional certification.', label: 'number',
        cols: [{ k: 'number', label: 'Certificate number', type: 'text' }, { k: 'member', label: 'Member', type: 'text' }, { k: 'cert', label: 'Certificate', type: 'select', opts: ['Seat Certificate of Completion', 'Dash Executive Leader Certificate'] }, { k: 'seat', label: 'Seat', type: 'select', opts: ['None'].concat(SEATS) }, { k: 'end', label: 'Completed on', type: 'date' }, { k: 'mentor', label: 'Mentor signed off', type: 'check' }, { k: 'chair', label: 'Chair confirmed', type: 'check' }],
        calc: [{ label: 'Status', fn: function (r) { return r.mentor && r.chair ? { text: 'Issued' } : { text: 'Not issuable yet', bad: true }; } }],
        sample: [{ number: 'DM-SAMPLE-0001', member: 'Sample member A', cert: 'Seat Certificate of Completion', seat: 'Sales and Revenue', end: '', mentor: false, chair: false }]
      }, {
        id: 'credits', title: 'Development credits', purpose: 'One credit per office hour attended, session taught, Dash Circle held or Mastermind board attended. Twelve a year renew the Executive Leader Certificate.', label: 'member',
        cols: [{ k: 'member', label: 'Member', type: 'text' }, { k: 'date', label: 'Date', type: 'date' }, { k: 'activity', label: 'Activity', type: 'select', opts: ['Office hour attended', 'Session taught', 'Dash Circle held', 'Mastermind board attended'] }, { k: 'credits', label: 'Credits', type: 'num' }],
        sample: [{ member: 'Sample member A', date: '', activity: 'Office hour attended', credits: '1' }]
      }, {
        id: 'mirror', title: 'Mirror Review', purpose: 'Each quarter every mentor names one thing the program is getting wrong; three are fixed with an owner and a date.', label: 'item',
        cols: [{ k: 'date', label: 'Review date', type: 'date' }, { k: 'mentor', label: 'Raised by', type: 'text' }, { k: 'item', label: 'What we are getting wrong', type: 'text' }, { k: 'owner', label: 'Owner', type: 'text' }, { k: 'fixby', label: 'Fix by', type: 'date' }, { k: 'fixed', label: 'Fixed', type: 'check' }],
        sample: [{ date: '', mentor: 'Sample mentor A', item: 'Session notes arrive late', owner: 'Chair', fixby: '', fixed: false }]
      }, {
        id: 'wa', title: 'WhatsApp decisions', purpose: 'WhatsApp is the conversation, never the record: every decision made there is logged here the same day.', label: 'decision',
        cols: [{ k: 'date', label: 'Date', type: 'date' }, { k: 'group', label: 'Group', type: 'select', opts: ['Announcements', 'Mentor Council', 'Seat group', 'Admins'] }, { k: 'decision', label: 'Decision', type: 'text' }, { k: 'by', label: 'Logged by', type: 'text' }],
        sample: [{ date: '', group: 'Mentor Council', decision: 'Sample: co-host schedule agreed', by: 'Chair' }]
      }, {
        id: 'bench', title: 'Advisory Bench decisions', purpose: 'Advice from the Executive Mentor Council and the Executive HR Board Advisor, and the Chair’s decision on each.', label: 'advice',
        cols: [{ k: 'date', label: 'Date', type: 'date' }, { k: 'body', label: 'From', type: 'select', opts: ['Executive Mentor Council', 'Executive HR Board Advisor'] }, { k: 'advice', label: 'Advice', type: 'text' }, { k: 'decision', label: 'Chair’s decision', type: 'text' }],
        sample: [{ date: '', body: 'Executive HR Board Advisor', advice: 'Sample: admit with a 90-day review', decision: '' }]
      }, {
        id: 'mag', title: 'Magazine features', purpose: 'Every person named or quoted in the Dash Mentorship Magazine, with consent on file first.', label: 'person',
        cols: [{ k: 'issue', label: 'Issue', type: 'text' }, { k: 'person', label: 'Person', type: 'text' }, { k: 'feature', label: 'Feature', type: 'select', opts: ['Mentor Spotlight', 'Seat lesson', 'Mirror Corner', 'Event recap'] }, { k: 'consent', label: 'Consent on file', type: 'check' }, { k: 'ref', label: 'Consent reference', type: 'text' }],
        calc: [{ label: 'Publishable', fn: function (r) { return r.consent && r.ref ? { text: 'Yes' } : { text: 'No consent on file', bad: true }; } }],
        sample: [{ issue: 'One', person: 'Sample mentor A', feature: 'Mentor Spotlight', consent: false, ref: '' }]
      }, {
        id: 'events', title: 'Events and gatherings', purpose: 'The eight 2027 gatherings: theme, featured seat, venue, the book-by date and the go or no-go read (eight confirmed 45 days out), with the cost lines for Dash Books. Venue costs, AV, streaming and captions post to 6045. Prices and costs are internal.', label: 'name',
        cols: [{ k: 'num', label: 'No.', type: 'text' }, { k: 'name', label: 'Gathering', type: 'text' }, { k: 'city', label: 'City', type: 'select', opts: ['Virtual', 'Fort Lauderdale', 'Atlanta', 'Dallas', 'Chicago', 'New York', 'Las Vegas', 'Miami'] }, { k: 'date', label: 'Starts', type: 'date' }, { k: 'end', label: 'Ends', type: 'date' }, { k: 'quarter', label: 'Quarter', type: 'text' }, { k: 'theme', label: 'Theme', type: 'text' }, { k: 'featured', label: 'Featured seat', type: 'text' }, { k: 'format', label: 'Format', type: 'text' }, { k: 'venue', label: 'Venue', type: 'text' }, { k: 'address', label: 'Address', type: 'text' }, { k: 'link', label: 'Venue link', type: 'text' }, { k: 'bookby', label: 'Book by', type: 'text' }, { k: 'gonogo', label: 'Go or no-go read', type: 'text' }, { k: 'status', label: 'Status', type: 'select', opts: ['Planned', 'Booked', 'Go', 'Moved to virtual', 'Held', 'Cancelled'] }, { k: 'target', label: 'Attendance target', type: 'num' }, { k: 'host', label: 'Host', type: 'text' }, { k: 'confirmed', label: 'Confirmed attendees', type: 'num' }, { k: 'price', label: 'Member ticket price ($)', type: 'num' }, { k: 'paying', label: 'Paying members', type: 'num' }, { k: 'venueCost', label: 'Venue ($, 6045)', type: 'num' }, { k: 'avCost', label: 'AV ($, 6045)', type: 'num' }, { k: 'streamCost', label: 'Streaming ($, 6045)', type: 'num' }, { k: 'captionCost', label: 'Captions ($, 6045)', type: 'num' }, { k: 'costs', label: 'Total costs ($)', type: 'num' }],
        calc: [{ label: 'Go or no-go', fn: function (r) { if (r.confirmed === '' || r.confirmed == null) return { text: 'Blind' }; return +r.confirmed >= (+r.target || 8) ? { text: 'Go' } : { text: 'Virtual summit', bad: true }; } },
          { label: 'Costs to 6045 ($)', fn: function (r) { var t = evCost(r); return t == null ? { text: 'Empty' } : { text: '$' + t.toLocaleString('en-US') }; } },
          { label: 'Net ($)', fn: function (r) { var c = evCost(r); if (r.price === '' || r.paying === '' || r.price == null || r.paying == null || c == null) return { text: 'Blind' }; var n = (+r.price) * (+r.paying) - c; return { text: '$' + n.toLocaleString('en-US'), bad: n < 0 }; } }],
        seed: [{"num": "01", "name": "Virtual Kickoff Summit", "city": "Virtual", "date": "2027-01-14", "end": "2027-01-14", "quarter": "Q1 2027", "theme": "Ignite 2027", "featured": "AI and Automation", "format": "Virtual, Microsoft Teams webinar, 12:00 to 2:30 Eastern", "venue": "Microsoft Teams webinar", "address": "Online", "link": "https://adoption.microsoft.com/en-us/microsoft-teams/meetings-webinars-and-town-halls/", "bookby": "Set up the webinar now", "gonogo": "Not needed", "status": "Planned", "target": 8, "host": "Chair", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}, {"num": "02", "name": "Fort Lauderdale", "city": "Fort Lauderdale", "date": "2027-02-11", "end": "2027-02-12", "quarter": "Q1 2027", "theme": "Home Base", "featured": "Leadership and Executive Coaching", "format": "In person, Thursday and Friday, streamed; headquarters, the Chair hosts", "venue": "Riverside Hotel", "address": "620 E Las Olas Blvd, Fort Lauderdale, FL 33301", "link": "https://www.riversidehotel.com/meetings", "bookby": "Now (the 90-day mark passed on 13 Nov 2026)", "gonogo": "2026-12-28", "status": "Planned", "target": 8, "host": "Chair", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}, {"num": "03", "name": "Atlanta", "city": "Atlanta", "date": "2027-04-15", "end": "2027-04-16", "quarter": "Q2 2027", "theme": "Build to Scale", "featured": "Growth, Scaling and Entrepreneurship", "format": "In person, Thursday and Friday, streamed", "venue": "Georgia Tech Hotel and Conference Center", "address": "800 Spring St NW, Atlanta, GA 30308", "link": "https://gatechhotel.com/meetings-events/groups-meetings", "bookby": "2027-01-15", "gonogo": "2027-03-01", "status": "Planned", "target": 8, "host": "", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}, {"num": "04", "name": "Dallas", "city": "Dallas", "date": "2027-06-10", "end": "2027-06-11", "quarter": "Q2 2027", "theme": "Revenue Roundup", "featured": "Sales and Revenue", "format": "In person, Thursday and Friday, streamed", "venue": "The Adolphus", "address": "1321 Commerce St, Dallas, TX 75202", "link": "https://adolphus.com/meetings-events", "bookby": "2027-03-12", "gonogo": "2027-04-26", "status": "Planned", "target": 8, "host": "", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}, {"num": "05", "name": "Chicago", "city": "Chicago", "date": "2027-08-12", "end": "2027-08-13", "quarter": "Q3 2027", "theme": "The Operator's Floor", "featured": "Operations and Process Excellence, plus Human Resources and People Operations", "format": "In person, Thursday and Friday, streamed", "venue": "Convene Willis Tower", "address": "233 S Wacker Dr, Chicago, IL 60606", "link": "https://convene.com/chicago/", "bookby": "2027-05-14", "gonogo": "2027-06-28", "status": "Planned", "target": 8, "host": "", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}, {"num": "06", "name": "New York", "city": "New York", "date": "2027-09-16", "end": "2027-09-17", "quarter": "Q3 2027", "theme": "Command Your Numbers", "featured": "Finance, Capital and Tax", "format": "In person, Thursday and Friday, streamed", "venue": "Convene at 237 Park Avenue", "address": "237 Park Avenue, New York, NY 10017", "link": "https://convene.com/new-york-city/", "bookby": "2027-06-18", "gonogo": "2027-08-02", "status": "Planned", "target": 8, "host": "", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}, {"num": "07", "name": "Las Vegas", "city": "Las Vegas", "date": "2027-10-14", "end": "2027-10-15", "quarter": "Q4 2027", "theme": "Be Seen", "featured": "Marketing, Brand and Visibility", "format": "In person, Thursday and Friday, streamed", "venue": "The Venetian Resort, Stella Studio, Palazzo Tower", "address": "The Venetian Resort, Palazzo Tower, Las Vegas, NV", "link": "https://www.venetianlasvegas.com/meetings/planning/spaces/meeting-venues.html", "bookby": "2027-07-16", "gonogo": "2027-08-30", "status": "Planned", "target": 8, "host": "", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}, {"num": "08", "name": "Miami", "city": "Miami", "date": "2027-12-09", "end": "2027-12-10", "quarter": "Q4 2027", "theme": "The Year-End Celebration", "featured": "Health, Longevity and Wellness, plus Mindset, Relationships and Resilience", "format": "In person, Thursday and Friday, streamed; year-end, with certificates", "venue": "Kimpton EPIC Hotel", "address": "270 Biscayne Blvd Way, Miami, FL 33131", "link": "https://www.ihg.com/kimptonhotels/hotels/us/en/epic-hotel-miami-fl/miaep/hoteldetail/meetings-events", "bookby": "2027-09-10", "gonogo": "2027-10-25", "status": "Planned", "target": 8, "host": "", "confirmed": "", "price": "", "paying": "", "venueCost": "", "avCost": "", "streamCost": "", "captionCost": "", "costs": ""}],
        sample: [{ num: '00', name: 'Sample gathering', city: 'Fort Lauderdale', date: '', end: '', quarter: '', theme: 'Sample theme', featured: '', format: 'In person', venue: 'Sample venue', address: '', link: '', bookby: '', gonogo: '', status: 'Planned', target: 8, host: 'Chair', confirmed: '', price: '', paying: '', venueCost: '', avCost: '', streamCost: '', captionCost: '', costs: '' }]
      }],
      panels: [{
        title: 'Pricing structure', purpose: 'The approved member tiers (1 December 2026) and the mentor rates ratified on 12 December 2026. Private to the Chair; never on the website.',
        fn: function (data, h) {
          return { chip: ['Approved', 'green'],
            tiles: [{ label: 'Community', value: '$99/mo', tone: 'blue' }, { label: 'Seat member', value: '$600/mo', tone: 'blue' }, { label: 'Mastermind', value: '$900/mo', tone: 'blue' }],
            lines: ['Seat member and Mastermind run 90-day terms: $1,800 and $2,700. No setup fee; billed monthly in advance.', 'Mentors: Founding Six no fee for 24 months; mentors 7 to 24 $49 a month or $490 a year; after 24 seated and 10 measured pairings $79 a month or $790 a year; Featured $149 a month or $1,490 a year.', 'Pairings are unpaid between mentor and member. Paid client work runs through DashRite at 80/20. Nobody is paid for recruiting.'] };
        }
      }, {
        title: 'Seat availability', purpose: 'Each of the ten seats: open when a seated mentor has a place free, waitlist when every place is taken, closed when no mentor is seated.',
        fn: function (data, h) {
          var men = (data.mentors || []).filter(function (m) { return m.status === 'Active' && String(m.name || '').trim(); });
          var mem = (data.members || []).filter(function (r) { return r.status === 'Active'; });
          var lines = SEATS.map(function (s) {
            var ms = men.filter(function (m) { return m.seat === s || m.seat2 === s; });
            if (!ms.length) return s + ' · Closed';
            var cap = ms.reduce(function (a, m) { var c = h.num(m.capacity); return a + (c > 0 ? c : 0); }, 0);
            var used = mem.filter(function (r) { return r.seat === s && String(r.mentor || '').trim(); }).length;
            return s + ' · ' + (used < cap ? 'Open' : 'Waitlist') + ' (' + used + ' of ' + cap + ' places)';
          });
          var open = lines.filter(function (l) { return /Open/.test(l); }).length;
          return { chip: [open + ' open', open ? 'green' : 'amber'], lines: lines };
        }
      }, {
        title: 'Events P&L', purpose: 'Ticket revenue less costs for every gathering with figures entered, for Dash Books.',
        fn: function (data, h) {
          var ev = (data.events || []).filter(function (r) { return r.price !== '' && r.paying !== '' && r.price != null && r.paying != null && evCost(r) != null; });
          if (!ev.length) return { empty: 'Empty: no gathering has its ticket price, paying members and costs entered yet. Ticket revenue posts to 4040 as DM-EVT; venue, AV, streaming and captions to 6045.' };
          var tot = 0; var lines = ev.map(function (r) { var n = (+r.price) * (+r.paying) - evCost(r); tot += n; return (r.name || r.city || 'No city') + ' · net $' + n.toLocaleString('en-US'); });
          return { chip: ['Net $' + tot.toLocaleString('en-US'), tot >= 0 ? 'green' : 'red'], lines: lines };
        }
      }, {
        title: 'Mentor matching', purpose: 'Each active member against the active mentors who hold their seat and have a place free, least loaded first.',
        fn: function (data, h) {
          var norm = function (x) { return String(x || '').trim().toLowerCase(); };
          var mem = (data.members || []).filter(function (r) { return r.status === 'Active' && String(r.name || '').trim(); });
          if (!mem.length) return { empty: 'Empty: no active member on this page.' };
          var men = (data.mentors || []).filter(function (r) { return String(r.name || '').trim(); });
          if (!men.length) return { empty: 'Empty: no mentor on the Mentors list yet. Add each mentor with the seats they hold and how many members they can take.' };
          var holds = function (m, seat) { return !!seat && (m.seat === seat || m.seat2 === seat); };
          var load = function (m) { return mem.filter(function (x) { return norm(x.mentor) === norm(m.name); }).length; };
          var cap = function (m) { var c = h.num(m.capacity); return c > 0 ? c : 0; };
          var used = function (m) { return load(m) + ' of ' + cap(m) + ' places used'; };
          var open = [], done = [], nMatch = 0, nOpen = 0;
          mem.forEach(function (x) {
            var head = x.name + ' \u00b7 ' + (x.seat || 'no seat');
            if (String(x.mentor || '').trim()) {
              var m = men.filter(function (y) { return norm(y.name) === norm(x.mentor); })[0];
              if (!m) { nOpen++; open.push(head + ' \u00b7 names ' + x.mentor + ', who is not on the Mentors list'); return; }
              if (m.status !== 'Active') { nOpen++; open.push(head + ' \u00b7 ' + m.name + ' is paused'); return; }
              if (!holds(m, x.seat)) { nOpen++; open.push(head + ' \u00b7 ' + m.name + ' does not hold this seat'); return; }
              nMatch++; done.push(head + ' \u00b7 matched to ' + m.name + ' (' + used(m) + ')'); return;
            }
            nOpen++;
            if (!x.seat) { open.push(head + ' \u00b7 Blind \u00b7 no seat on the member record'); return; }
            var c = men.filter(function (m) { return m.status === 'Active' && holds(m, x.seat) && load(m) < cap(m); })
              .sort(function (a, b) { return load(a) / cap(a) - load(b) / cap(b) || String(a.name).localeCompare(String(b.name)); });
            open.push(head + ' \u00b7 unmatched \u00b7 ' + (c.length ? 'offer ' + c.slice(0, 2).map(function (m) { return m.name + ' (' + used(m) + ')'; }).join(' or ') : 'no mentor holding this seat has a place free'));
          });
          var free = men.filter(function (m) { return m.status === 'Active'; }).reduce(function (a, m) { return a + Math.max(0, cap(m) - load(m)); }, 0);
          return { chip: nOpen ? [nOpen + ' to match', 'amber'] : ['All matched', 'green'],
            tiles: [{ label: 'Matched', value: String(nMatch), tone: nMatch ? 'green' : 'grey' }, { label: 'To match', value: String(nOpen), tone: nOpen ? 'amber' : 'green' }, { label: 'Places free', value: String(free), tone: free ? 'blue' : 'red' }],
            lines: open.concat(done) };
        }
      }, {
        title: 'Session calendar', purpose: 'This month and next: sessions, commitments due, goal dates and office hours, each read from its own register.',
        fn: function (data, h) {
          var t = h.today(), months = [0, 1].map(function (i) { var m = new Date(t.getFullYear(), t.getMonth() + i, 1); return { y: m.getFullYear(), m: m.getMonth(), label: h.MON[m.getMonth()] + ' ' + m.getFullYear() }; });
          var inWin = function (iso) { var x = h.parseD(iso); return !!x && months.some(function (mm) { return x.getFullYear() === mm.y && x.getMonth() === mm.m; }); };
          var items = {}, all = [], add = function (iso, text) { if (!inWin(iso)) return; (items[iso] = items[iso] || []).push(text); all.push([iso, text]); };
          (data.sessions || []).forEach(function (r) { add(r.date, 'Session \u00b7 ' + (r.member || 'no member') + ' \u00b7 ' + (r.kind || 'session')); if (!r.kept) add(r.due, 'Due \u00b7 ' + (r.next || 'commitment') + ' \u00b7 ' + (r.member || 'no member')); });
          (data.goals || []).forEach(function (r) { if (!r.done) add(r.by, 'Goal date \u00b7 ' + (r.goal || 'goal') + ' \u00b7 ' + (r.member || 'no member')); });
          (data.hours || []).forEach(function (r) { add(r.date, 'Office hours \u00b7 ' + (r.seat || 'no seat') + ' \u00b7 ' + (r.topic || 'no topic')); });
          if (!all.length) return { empty: 'Empty: nothing dated this month or next. Log a session, a goal date or an office hour and it appears here.' };
          var now = all.filter(function (a) { return h.parseD(a[0]) >= t; }).sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
          var cnt = function (mm) { return all.filter(function (a) { var x = h.parseD(a[0]); return x.getFullYear() === mm.y && x.getMonth() === mm.m; }).length; };
          return { chip: [all.length + ' dated', 'blue'],
            tiles: [{ label: months[0].label, value: String(cnt(months[0])), tone: 'blue' }, { label: months[1].label, value: String(cnt(months[1])), tone: 'blue' }, { label: 'Ahead from today', value: String(now.length), tone: now.length ? 'green' : 'grey' }],
            cal: { months: months, items: items },
            lines: now.slice(0, 6).map(function (a) { return a[0] + ' \u00b7 ' + a[1]; }) };
        }
      }]
    }
  };
})();
