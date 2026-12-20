// Item 646: custom fields in Dash Raptor, and the Files panel on a record (with a stand-in for the storage service).
// node sweep/i646.js http://localhost:8644/
const { chromium } = require('playwright'); const fs = require('fs');
const base = process.argv[2] || 'http://localhost:8644/'; const F = [], ok = (c, m) => { if (!c) F.push(m); };
(async () => {
  const b = await chromium.launch();
  // 1 custom fields on the Raptor sample
  { const p = await b.newPage({ viewport: { width: 1360, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
    await p.route('https://fonts.googleapis.com/**', r => r.fulfill({ status: 200, body: '' }));
    await p.route('https://dash-api-steel.vercel.app/**', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"accounts":{"enabled":false}}' }));
    await p.goto(base + 'app-raptor.html?sample=1'); await p.waitForTimeout(1000);
    await p.evaluate(async () => { location.hash = 'settings'; await new Promise(r => setTimeout(r, 300));
      Array.from(document.querySelectorAll('button')).find(x => x.textContent === 'Add a field').click(); await new Promise(r => setTimeout(r, 50));
      const n = document.querySelector('[aria-label="Field 1 name"]'); n.value = 'Region'; n.dispatchEvent(new Event('input'));
      const t = document.querySelector('[aria-label="Field 1 type"]'); t.value = 'select'; t.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 50));
      const o = document.querySelector('[aria-label="Field 1 choices"]'); o.value = 'North, South'; o.dispatchEvent(new Event('input'));
      Array.from(document.querySelectorAll('button')).find(x => x.textContent === 'Save settings').click(); await new Promise(r => setTimeout(r, 300)); });
    const form = await p.evaluate(async () => { location.hash = 'deals'; await new Promise(r => setTimeout(r, 300)); const add = Array.from(document.querySelectorAll('#main button')).find(x => /^New deal|^Add a deal|^New/.test(x.textContent.trim())); if (!add) return 'no add button'; add.click(); await new Promise(r => setTimeout(r, 300)); const lab = Array.from(document.querySelectorAll('label')).find(l => l.textContent.trim() === 'Region'); if (!lab) return 'no Region field'; const el = document.getElementById(lab.getAttribute('for')); return Array.from(el.options).map(o => o.textContent).join('|'); });
    ok(/North\|South/.test(form), 'custom fields: the Region choice list is not on the deal form (' + form + ')');
    ok(!errs.length, 'raptor: page errors ' + errs.join(' | ')); await p.close(); }
  // 2 the Files panel, with a stand-in storage
  { const p = await b.newPage(); const KIT = fs.readFileSync(__dirname + '/../dash-shell.js', 'utf8');
    await p.goto(base + 'links.html'); await p.setContent('<!doctype html><body><div id="x"></div></body>'); await p.addScriptTag({ content: KIT });
    const r = await p.evaluate(async () => {
      const calls = []; const files = [{ name: '1700000000000-proposal.pdf', id: 'a', metadata: { size: 204800 } }];
      const bucket = { list: (path) => { calls.push(['list', path]); return Promise.resolve({ data: files.slice(), error: null }); }, upload: (path, f) => { calls.push(['upload', path]); files.push({ name: path.split('/').pop(), id: 'b', metadata: { size: f.size } }); return Promise.resolve({ error: null }); }, remove: (ps) => { calls.push(['remove', ps[0]]); return Promise.resolve({ error: null }); }, createSignedUrl: (path) => { calls.push(['sign', path]); return Promise.resolve({ data: { signedUrl: 'about:blank' } }); } };
      const client = { storage: { from: (b) => { calls.push(['bucket', b]); return bucket; } } };
      const ro = DashShell.filesCard({ client, company: 'c1', product: 'crm', kind: 'deal', id: 'd1', canWrite: false, canRemove: false }); document.body.appendChild(ro);
      await new Promise(r => setTimeout(r, 50));
      const roText = ro.innerText, roButtons = Array.from(ro.querySelectorAll('button')).map(x => x.textContent), roInput = !!ro.querySelector('input[type=file]');
      const rw = DashShell.filesCard({ client, company: 'c1', product: 'crm', kind: 'deal', id: 'd1', canWrite: true, canRemove: true }); document.body.appendChild(rw);
      await new Promise(r => setTimeout(r, 50));
      const big = new File([new Uint8Array(10485761)], 'big.pdf'); const inp = rw.querySelector('input[type=file]'); const dt = new DataTransfer(); dt.items.add(big); inp.files = dt.files; inp.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 50));
      const bigMsg = rw.innerText;
      const sm = new File(['hello'], 'Contract #3 (final).pdf'); const dt2 = new DataTransfer(); dt2.items.add(sm); inp.files = dt2.files; inp.dispatchEvent(new Event('change')); await new Promise(r => setTimeout(r, 80));
      return { roText, roButtons, roInput, bigMsg, calls };
    });
    ok(/proposal\.pdf · 200 KB/.test(r.roText), 'files: the list does not show the name and size');
    ok(r.roButtons.join() === 'Open' && !r.roInput, 'files: a reader sees Add or Remove (' + r.roButtons.join() + ')');
    ok(r.calls.some(c => c[0] === 'bucket' && c[1] === 'dash-files') && r.calls.some(c => c[0] === 'list' && c[1] === 'c1/crm/deal/d1'), 'files: wrong bucket or path');
    ok(/over 10 MB/.test(r.bigMsg) && !r.calls.some(c => c[0] === 'upload' && /big\.pdf/.test(c[1])), 'files: an 11 MB file was not refused');
    const up = r.calls.filter(c => c[0] === 'upload').map(c => c[1]);
    ok(up.length === 1 && /^c1\/crm\/deal\/d1\/\d+-Contract 3 final\.pdf$/.test(up[0]), 'files: the upload path is wrong ' + up.join());
    await p.close(); }
  await b.close();
  console.log(F.length ? 'i646: ' + F.length + ' fault(s)\n' + F.join('\n') : 'i646: 0 faults (custom field on the deal form, Files lists with size, reader cannot add or remove, 10 MB limit, safe upload path)'); process.exit(F.length ? 1 : 0);
})();
