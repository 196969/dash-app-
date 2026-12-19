/* Item 499 Pass R2 · db-live.js: a "Live from your Dash book" panel on each dashboard page. It reads only the derived summary the Dash Raptor
   publishes on this device (dash.book.pub.v1), and only while the book is not passphrase-protected. Nothing is typed; each figure names its rule. */
(function () {
  var F = {
    cash: ['Cash in the book', 'm', 'General-ledger cash less draws and the tax set-aside'], burn: ['Monthly burn', 'm', 'Live burn from the expense ledger'],
    runwayMo: ['Runway', 'mo', 'Cash divided by monthly burn'], revenue: ['Revenue to date', 'm', 'Revenue accounts in the ledger'], expenses: ['Expenses to date', 'm', 'Expense accounts in the ledger'],
    collected: ['Collected to date', 'm', 'Every receipt on a real invoice'], ar: ['Open receivables', 'm', 'Unpaid balance on open invoices'], openInvoices: ['Invoices open', 'n', 'Invoices with a balance due'],
    weighted: ['Weighted pipeline', 'm', 'Deal value times its probability'], openProposals: ['Proposals out', 'n', 'Estimates in the proposal state'], proposalValue: ['Value of proposals out', 'm', 'Sum of open proposal amounts'],
    leadsWorked: ['BD leads worked', 'n', 'Rows on the BD pipeline'], hotList: ['HOT list', 'n', 'Prospects on the hot list'],
    followDue: ['Follow-ups past due', 'n', 'Leads and proposals seven days after the last touch; invoices on the due date'], followMissing: ['Records with no next step', 'n', 'Open records without a next step or a date'], followOpen: ['Open records watched', 'n', 'Leads, proposals, unpaid invoices, deals and dated priorities'],
    delivered: ['Engagements delivered', 'n', 'Invoices with a delivery date'], valueDelivered: ['Value delivered', 'm', 'Amount on delivered invoices'], clients: ['Paying clients', 'n', 'Distinct customers with a paid invoice'], repeat: ['Repeat clients', 'n', 'Customers with two or more paid invoices'],
    headcount: ['Headcount', 'n', 'People marked active'], billableHours: ['Billable hours logged', 'h', 'Billable rows in the time log'], contracts: ['Active contracts', 'n', 'Contracts not past their end date'], contractsValue: ['Contract value', 'm', 'Sum of contract values'],
    quarterTarget: ['Q1 2027 target', 'm', 'Declared by the Chair in Tune the Seat'], q1Collected: ['Q1 2027 collected', 'm', 'Receipts dated 1 January to 31 March 2027']
  };
  var MAP = {
    '13-week-cash-flow': ['cash', 'burn', 'runwayMo', 'ar', 'followDue'], 'board-read': ['revenue', 'collected', 'cash', 'runwayMo', 'weighted', 'q1Collected'], 'brand-protection': ['contracts', 'contractsValue'],
    'capacity-and-utilisation': ['billableHours', 'headcount', 'delivered'], 'cbd-market-entry': ['leadsWorked', 'hotList', 'followDue'], 'cbd-partnership-and-channel': ['leadsWorked', 'openProposals', 'followDue'], 'cbd-referral-engine': ['clients', 'repeat', 'leadsWorked'],
    'ceo-operating-cadence': ['followDue', 'followMissing', 'q1Collected', 'quarterTarget', 'runwayMo'], 'ceo-psychological-safety': ['headcount'], 'ceo-scalability-readiness': ['headcount', 'billableHours', 'clients', 'runwayMo'],
    'cfo-forecast-accuracy': ['weighted', 'collected', 'q1Collected', 'quarterTarget'], 'cfo-margin-and-unit-economics': ['revenue', 'expenses', 'valueDelivered', 'billableHours'], 'cfo-working-capital': ['cash', 'ar', 'openInvoices', 'burn'],
    'client-health-and-retention': ['clients', 'repeat', 'delivered', 'followDue'], 'client-sales-and-margin': ['revenue', 'collected', 'clients', 'valueDelivered'], 'clo-contract-register': ['contracts', 'contractsValue'], 'clo-exposure-and-dispute': ['contracts', 'ar', 'openInvoices'], 'clo-intellectual-property': ['contracts'],
    'compliance-calendar': ['followDue', 'followMissing'], 'coo-order-to-cash': ['openProposals', 'delivered', 'openInvoices', 'ar', 'collected'], 'coo-process-control': ['followDue', 'followMissing', 'followOpen'], 'coo-resource-allocation': ['billableHours', 'headcount', 'followOpen'],
    'cso-pipeline-coverage': ['weighted', 'openProposals', 'proposalValue', 'quarterTarget'], 'cso-sales-enablement': ['openProposals', 'leadsWorked', 'followDue'], 'cso-territory-performance': ['leadsWorked', 'hotList', 'clients'],
    'cto-data-integrity-control': ['followMissing', 'followOpen'], 'cto-platform-health': [], 'cto-release-and-gate': [], 'cy2026-launch': ['revenue', 'collected', 'expenses', 'cash'], 'cy2027-plan': ['quarterTarget', 'q1Collected', 'weighted', 'runwayMo'],
    'dashboard-adoption': [], 'delivery-quality-and-rework': ['delivered', 'valueDelivered'], 'everlast-engagement': ['delivered', 'valueDelivered', 'collected'], 'executive-command': ['cash', 'runwayMo', 'ar', 'weighted', 'followDue', 'q1Collected'],
    'expense-and-burn': ['expenses', 'burn', 'runwayMo'], 'founders-72-council': ['runwayMo', 'followDue', 'clients'], 'fractionals-and-private-equity': ['openProposals', 'weighted'], 'hot-leads-market': ['hotList', 'leadsWorked', 'followDue'], 'inventory-order-round': [],
    'market-expansion-readiness': ['leadsWorked', 'clients', 'runwayMo'], 'partner-economics': ['revenue', 'collected', 'clients'], 'practice': ['revenue', 'collected', 'cash', 'clients', 'followDue'], 'proposal-and-win-loss': ['openProposals', 'proposalValue', 'clients'],
    'receivables-and-collections': ['ar', 'openInvoices', 'collected', 'followDue'], 'risk-register': ['runwayMo', 'followDue', 'contracts'], 'service-suite-performance': ['delivered', 'valueDelivered', 'clients', 'repeat'], 'social-and-brand-reach': ['leadsWorked', 'hotList'],
    'standalone-product': ['clients'], 'startup-cost-and-capitalisation': ['expenses', 'cash'], 'tax-provision-and-set-aside': ['revenue', 'expenses', 'cash'], 'training-and-enablement': ['headcount'], 'vendor-and-subscription': ['expenses', 'burn'], 'website-and-lead-capture': ['leadsWorked', 'hotList', 'followDue']
  };
  function money(n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function fmt(v, k) { if (v === null || v === undefined || !isFinite(Number(v))) return null; return k === 'm' ? money(v) : k === 'mo' ? Number(v).toFixed(1) + ' months' : k === 'h' ? Number(v).toLocaleString('en-US') + ' h' : Number(v).toLocaleString('en-US'); }
  function run() {
    var slug = (location.pathname.split('/').pop() || '').replace(/^db-/, '').replace(/\.html$/, ''); var keys = MAP[slug]; if (!keys) return;
    var B = null; try { B = JSON.parse(localStorage.getItem('dash.book.pub.v1')); } catch (e) { B = null; }
    var box = document.createElement('section'); box.id = 'dbLive'; box.setAttribute('aria-label', 'Live from your Dash book');
    box.style.cssText = 'max-width:1100px;margin:16px auto;padding:14px 16px;border:1px solid #B3C5D9;border-left:4px solid #3051A2;border-radius:12px;background:#fff;color:#132036;font-family:Inter,system-ui,sans-serif';
    var h = document.createElement('div'); h.style.cssText = 'font-weight:700;font-size:15px;margin-bottom:6px;text-wrap:balance'; h.textContent = 'Live from your Dash book'; box.appendChild(h);
    var note = document.createElement('div'); note.style.cssText = 'font-size:12px;color:#3a4a63;margin-bottom:8px;text-wrap:pretty';
    if (!keys.length) { note.textContent = 'This dashboard reads records Dash does not keep in its book yet, so everything below stays a dated snapshot.'; box.appendChild(note); }
    else if (!B) { note.innerHTML = ''; note.appendChild(document.createTextNode('No book on this device yet. Open Dash here once and these figures fill in from your book; a protected book shares nothing. ')); var a = document.createElement('a'); a.href = 'index.html'; a.textContent = 'Open Dash'; note.appendChild(a); box.appendChild(note); }
    else { note.textContent = 'Read ' + new Date(B.asOf).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) + ' from the summary Dash keeps of your book. The snapshot below is dated and does not change.'; box.appendChild(note);
      var g = document.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px';
      keys.forEach(function (k) { var d = F[k]; if (!d) return; var v = fmt(B[k], d[1]); var c = document.createElement('div'); c.style.cssText = 'padding:8px 10px;border:1px solid #dbe3ee;border-radius:10px;min-width:0';
        var l = document.createElement('div'); l.style.cssText = 'font-size:12px;color:#3a4a63'; l.textContent = d[0]; var n = document.createElement('div'); n.style.cssText = 'font-size:20px;font-weight:700;color:#132036'; n.textContent = v === null ? 'Not run' : v; var r = document.createElement('div'); r.style.cssText = 'font-size:11px;color:#59667d;text-wrap:pretty'; r.textContent = v === null ? 'Not declared in the book' : d[2];
        c.appendChild(l); c.appendChild(n); c.appendChild(r); g.appendChild(c); });
      box.appendChild(g); }
    var at = document.querySelector('.f72s'); var host = at ? (at.closest('header') || at.parentNode) : null;
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else document.body.insertBefore(box, document.body.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
