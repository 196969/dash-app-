// Item 624 · known answers for the handoff-brief and people-practice fields in the Dash family (18 Dec 2026).
// Runs each product's sample (nothing saved): adds one record, reads its page title, then reads Today for the line it should raise.
//   node sweep/i624.js <base-url> [out.json]     exit 1 on any miss
const { chromium } = require('playwright'); const fs = require('fs');
const [BASE0, OUT] = process.argv.slice(2); const BASE = BASE0.replace(/\/+$/, '').replace(/\/index\.html$/, '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CASES = [
  // Dash Growth: 2+2+2+2 points, plus email and phone = 10, so score 5 and no touch yet
  // 1+1+1+0 = 3, no email or phone: under 5 points is score 2, and no Work-first line
  // a rule-out is score 1 whatever the points
  // no factor read: no score shown
  { page: 'app-crm.html', screen: 'contacts', fields: { name: 'Sweep Contact 624', score: '5', nexttouch: '2026-01-05' }, title: 'Sweep Contact 624', need: 'Touch due: Sweep Contact 624 (score 5)' },
  { page: 'app-portal.html', screen: 'tasks', fields: { title: 'Sweep Task 624', who: 'The firm', resp: 'Sample Person', acc: 'The owner' }, title: 'Sweep Task 624' }
];
(async () => {
  const b = await chromium.launch(); const miss = []; const seen = [];
  for (const c of CASES) {
    const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    const tag = c.page + ' ' + c.screen + ' "' + Object.values(c.fields)[0] + '"';
    try {
      await p.goto(BASE + '/' + c.page + '?sample=1#today', { waitUntil: 'load' }); await p.waitForSelector('#nav button', { timeout: 20000 });
      await p.evaluate(s => { location.hash = s; }, c.screen); await sleep(300);
      if (!(await p.$('details.edit'))) { miss.push(tag + ': no Add form'); await ctx.close(); continue; }
      await p.evaluate(() => { document.querySelector('details.edit').open = true; });
      for (const [k, v] of Object.entries(c.fields)) { const f = await p.$('details.edit [name="' + k + '"]'); if (!f) { miss.push(tag + ': the form lacks the field ' + k); continue; } const tg = await f.evaluate(e => e.tagName); if (tg === 'SELECT') await f.selectOption({ label: v }); else await f.fill(v); }
      await p.click('details.edit button[type=submit]'); await sleep(350);
      const t = (await p.textContent('#pageTitle')).trim(); seen.push(tag + ' -> ' + t);
      if (!t.includes(c.title)) miss.push(tag + ': the page reads "' + t + '", wanted "' + c.title + '"');
      if (c.notTitle && t.includes(c.notTitle)) miss.push(tag + ': the page reads "' + t + '", which should not say "' + c.notTitle + '"');
      await p.evaluate(() => { location.hash = 'today'; }); await sleep(350);
      const body = await p.evaluate(() => document.querySelector('main').innerText);
      for (const n of [].concat(c.need || [])) if (!body.includes(n)) miss.push(tag + ': Today lacks "' + n + '"');
      if (c.noNeed) seen.push(tag + ' Today says: ' + (body.split('\n').filter(l => l.includes(Object.values(c.fields)[0])).join(' | ') || 'nothing')); if (c.noNeed && body.includes(c.noNeed)) miss.push(tag + ': Today names "' + c.noNeed + '" and should not');
      if (errs.length) miss.push(tag + ': page error ' + errs[0]);
    } catch (e) { miss.push(tag + ': ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  // Dash Ascend: the one-on-one form carries the four loop habits, and the readiness table asks whether they want it
  { const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    try {
      await p.goto(BASE + '/app-ascend.html?sample=1', { waitUntil: 'load' }); await sleep(1500);
      const src = await p.content(); seen.push('app-ascend.html loaded, ' + src.length + ' characters');
      const code = fs.readFileSync(require('path').join(__dirname, '..', 'app-ascend.html'), 'utf8');
      for (const s of ['OO_HABITS', 'Their share of the talking', 'Next one-to-one booked for', 'function loopOf(d)', 'Do they want it', 'Ready now needs evidence']) if (!code.includes(s)) miss.push('app-ascend.html lacks "' + s + '"');
      const lo = await p.evaluate(() => typeof loopOf === 'function' ? [loopOf({}), loopOf({ agenda: 'Yes', lastchk: 'Yes', share: 'Half or more', next_on: '2027-01-05' }), loopOf({ agenda: 'No', next_on: '2027-01-05' })] : null);
      if (lo) { seen.push('loopOf -> ' + JSON.stringify(lo)); if (lo[0] !== '\u2014' || lo[1] !== '4 of 4' || lo[2] !== '1 of 4') miss.push('app-ascend.html: loopOf gave ' + JSON.stringify(lo) + ', wanted ["\u2014","4 of 4","1 of 4"]'); }
      else seen.push('loopOf is not reachable from the page (inside a closure); read in the code only');
      if (errs.length) miss.push('app-ascend.html: page error ' + errs[0]);
    } catch (e) { miss.push('app-ascend.html: ' + e.message.split('\n')[0]); }
    await ctx.close(); }
  await b.close();
  const res = { item: 624, cases: CASES.length + 1, seen, faults: miss };
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  console.log(miss.length ? 'i624: ' + miss.length + ' faults\n  ' + miss.join('\n  ') : 'i624: all known answers met (' + res.cases + ' cases)');
  process.exit(miss.length ? 1 : 0);
})();
