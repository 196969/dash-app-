// Item 624 · known answers for the handoff-brief and people-practice fields in the Dash family (18 Dec 2026).
// Runs each product's sample (nothing saved): adds one record, reads its page title, then reads Today for the line it should raise.
//   node sweep/i624.js <base-url> [out.json]     exit 1 on any miss
const { chromium } = require('playwright'); const fs = require('fs');
const [BASE0, OUT] = process.argv.slice(2); const BASE = BASE0.replace(/\/+$/, '').replace(/\/index\.html$/, '');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const CASES = [
  // Dash Growth: 2+2+2+2 points, plus email and phone = 10, so score 5 and no touch yet
  { page: 'app-growth.html', screen: 'prospects', fields: { name: 'Sweep Owner 624', email: 'owner624@sample.test', phone: '555-0100', dmf: '2 · Owner or chief executive', ownf: '2 · Confirmed', revf: '2 · Inside your range, published', sigf: '2 · Two or more, or one in the last 90 days' }, title: 'Sweep Owner 624 · score 5', need: 'Work first, score 5 and no touch yet: Sweep Owner 624' },
  // 1+1+1+0 = 3, no email or phone: under 5 points is score 2, and no Work-first line
  { page: 'app-growth.html', screen: 'prospects', fields: { name: 'Sweep Low 624', dmf: '1 · Another senior leader', ownf: '1 · Likely', revf: '1 · Unpublished or estimated', sigf: '0 · None found' }, title: 'Sweep Low 624 · score 2', noNeed: 'Work first, score 5 and no touch yet: Sweep Low 624' },
  // a rule-out is score 1 whatever the points
  { page: 'app-growth.html', screen: 'prospects', fields: { name: 'Sweep Out 624', email: 'out624@sample.test', phone: '555-0101', ruleout: 'Competitor', dmf: '2 · Owner or chief executive', ownf: '2 · Confirmed', revf: '2 · Inside your range, published', sigf: '2 · Two or more, or one in the last 90 days' }, title: 'Sweep Out 624 · score 1', noNeed: 'Work first, score 5 and no touch yet: Sweep Out 624' },
  // no factor read: no score shown
  { page: 'app-growth.html', screen: 'prospects', fields: { name: 'Sweep Unread 624' }, title: 'Sweep Unread 624', notTitle: 'score' },
  { page: 'app-mentorship.html', screen: 'sessions', fields: { date: '2026-12-18', topic: 'Sweep session 624', actions: 'Member sends the plan by Friday', agenda: 'Yes' }, title: 'Sweep session 624', need: 'Send the actions in writing: Sweep session 624' },
  { page: 'app-legal.html', screen: 'succession', fields: { role: 'Sweep Role 624', successor: 'Sample Person', ready: 'Ready now', interest: 'No', cycles: '3' }, title: 'Sweep Role 624', need: ['Ready now with no evidence: Sample Person for Sweep Role 624', 'Named successor does not want the role: Sweep Role 624', 'Named 3 rounds without moving up: Sample Person'] },
  { page: 'app-legal.html', screen: 'raci', fields: { kind: 'RACI · project', name: 'Sweep Project 624', activity: 'Write the plan', acc: 'The owner' }, title: 'Sweep Project 624 · Write the plan', need: 'No one responsible: Sweep Project 624 · Write the plan' },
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
      for (const s of ['Agenda agreed beforehand', 'Their share of the talking', 'Next one-on-one booked for', 'function loopOf(d)', 'Do they want it', 'Ready now needs evidence']) if (!code.includes(s)) miss.push('app-ascend.html lacks "' + s + '"');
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
