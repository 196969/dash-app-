// Item 586 · the known-answer sweep for every Dash product on dash-product.js. Read-only; runs the sample (nothing saved).
//   node sweep/product.js <base-url> <page> <answers.json>     exit 1 on any miss
// answers.json: { "screens": n, "needs": ["text", ...], "figures": {"label": "value or state"}, "rec": "a record title",
//   "add": {"screen": "id", "fields": {"name": "value"}}, "memberCannot": ["screen id"], "guestSees": n }
const { chromium } = require('playwright'); const fs = require('fs');
const [BASE0, PAGE, ANS] = process.argv.slice(2); const BASE = BASE0.replace(/\/+$/, ''); const A = JSON.parse(fs.readFileSync(ANS, 'utf8'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const miss = []; const ctx = await b.newContext({ viewport: { width: 1400, height: 900 } });
  await ctx.addInitScript("window.print=()=>{};");
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  await p.goto(BASE + '/' + PAGE + '?sample=1#today', { waitUntil: 'load' }); await p.waitForSelector('#nav button', { timeout: 20000 });
  const nav = await p.$$eval('#nav button', bs => bs.map(b => b.textContent.replace(/\d+$/, '').trim()));
  if (A.screens && nav.length !== A.screens) miss.push('rail has ' + nav.length + ' screens, wanted ' + A.screens + ': ' + nav.join(', '));
  const needs = await p.$$eval('.needs button .t', x => x.map(e => e.textContent));
  for (const n of A.needs || []) if (!needs.some(t => t.includes(n))) miss.push('Needs you lacks "' + n + '" (has: ' + needs.join(' | ') + ')');
  const tiles = await p.$$eval('.g4 .tile', x => x.map(e => e.innerText));
  for (const [k, v] of Object.entries(A.figures || {})) if (!tiles.some(t => t.includes(k) && String(v).split('|').some(x => t.includes(x)))) miss.push('figure ' + k + ' is not ' + v + ' (tiles: ' + tiles.join(' | ').slice(0, 300) + ')');
  // every screen opens, holds its address, and nothing throws
  for (let i = 0; i < nav.length; i++) { const bs = await p.$$('#nav button'); await bs[i].click(); await sleep(120);
    const h = await p.evaluate(() => location.hash); if (!h || h === '#') miss.push('screen ' + nav[i] + ' does not hold the address');
    const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (w > 2) miss.push('screen ' + nav[i] + ' scrolls sideways at 1400 px'); }
  // Jump to finds a record and opens its page
  if (A.rec) { await p.keyboard.press('Control+k'); await sleep(200); await p.keyboard.type(A.rec.slice(0, 12)); await sleep(200); await p.keyboard.press('Enter'); await sleep(300);
    const t = await p.textContent('#pageTitle'); if (!t.includes(A.rec)) miss.push('Jump to "' + A.rec + '" opened "' + t + '"');
    const h = await p.evaluate(() => location.hash); if (!/^#rec\//.test(h)) miss.push('a record page does not hold #rec/ in the address');
    await p.reload(); await p.waitForSelector('#nav button'); await sleep(300); if (!(await p.textContent('#pageTitle')).includes(A.rec)) miss.push('a reload does not return to the record'); }
  // add a record, then remove it with two clicks
  if (A.add) { await p.evaluate(s => { location.hash = s; }, A.add.screen); await sleep(250);
    const det = await p.$('details.edit'); if (!det) miss.push('no Add form on ' + A.add.screen); else {
      await p.evaluate(() => { document.querySelector('details.edit').open = true; });
      for (const [k, v] of Object.entries(A.add.fields)) { const f = await p.$('details.edit [name="' + k + '"]'); if (!f) { miss.push('add form lacks ' + k); continue; } const tag = await f.evaluate(e => e.tagName); if (tag === 'SELECT') await f.selectOption({ label: v }); else await f.fill(v); }
      await p.click('details.edit button[type=submit]'); await sleep(300);
      const t = await p.textContent('#pageTitle'); const first = Object.values(A.add.fields)[0]; if (!t.includes(first)) miss.push('after Add the page reads "' + t + '", wanted the new record');
      const rm = await p.$('.backbar .rm'); if (!rm) miss.push('no Remove on the new record'); else { await rm.click(); await sleep(150); const lab = await rm.textContent(); if (lab !== 'Confirm remove') miss.push('the first click did not arm Remove'); await rm.click(); await sleep(300);
        const still = await p.evaluate(n => [...document.querySelectorAll('main td button.linkbtn')].some(b => b.textContent.includes(n)), first); if (still) miss.push('the record is still listed after Remove'); } } }
  // stored state is a hidden input: the worst stored place falls back to Today
  for (const bad of ['rec/deal/zzzz', 'nonsense', '<script>', 'rec/' + 'x'.repeat(500)]) { await p.evaluate(v => { try { for (const k of Object.keys(localStorage)) if (/-place-/.test(k)) localStorage.setItem(k, v); } catch (e) {} }, bad);
    await p.goto(BASE + '/' + PAGE + '?sample=1', { waitUntil: 'load' }); await p.waitForSelector('#nav button'); const t = await p.textContent('#pageTitle'); if (!t) miss.push('stored place "' + bad.slice(0, 20) + '" left a blank page'); }
  // roles: a member cannot open the held screens; a guest reads nothing
  await p.goto(BASE + '/' + PAGE + '?sample=1#today', { waitUntil: 'load' }); await p.waitForSelector('#demoNote select');
  await p.selectOption('#demoNote select', 'member'); await sleep(200);
  const navM = await p.$$eval('#nav button', bs => bs.map(b => b.textContent.replace(/\d+$/, '').trim()));
  for (const s of A.memberCannot || []) if (navM.includes(s)) miss.push('a member sees ' + s);
  await p.selectOption('#demoNote select', 'guest'); await sleep(200);
  const navG = await p.$$eval('#nav button', bs => bs.length); if (A.guestSees != null && navG !== A.guestSees) miss.push('a guest sees ' + navG + ' screens, wanted ' + A.guestSees);
  // phone width
  await p.selectOption('#demoNote select', 'owner'); await p.setViewportSize({ width: 390, height: 840 }); await sleep(200);
  for (const s of ['today', A.add ? A.add.screen : 'today', 'privacy']) { await p.evaluate(x => { location.hash = x; }, s); await sleep(200); const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (w > 2) miss.push(s + ' scrolls sideways at 390 px (' + w + ' px)'); }
  // labels on every control, and axe in both themes
  const unl = await p.evaluate(() => [...document.querySelectorAll('input,select,textarea')].filter(e => e.type !== 'hidden' && e.style.display !== 'none' && !e.getAttribute('aria-label') && !(e.id && document.querySelector('label[for="' + e.id + '"]'))).length);
  if (unl) miss.push(unl + ' controls without a label');
  try { const axe = require.resolve('axe-core/axe.min.js', { paths: [process.cwd(), require('path').join(__dirname, '..')] }); for (const th of ['dark', 'light']) { await p.setViewportSize({ width: 1400, height: 900 }); await p.evaluate(t => { if (window.DashShell) DashShell.theme(t); }, th); await p.addScriptTag({ path: axe });
      const v = await p.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.filter(x => ['serious', 'critical'].includes(x.impact)).map(x => x.id + ' ' + x.nodes.length)); if (v.length) miss.push('axe (' + th + '): ' + v.join(', ')); } } catch (e) { miss.push('axe not run: ' + e.message.slice(0, 80)); }
  if (errs.length) miss.push('page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(PAGE + ': ' + (miss.length ? miss.length + ' misses\n  ' + miss.join('\n  ') : 'all known answers met (' + nav.length + ' screens, ' + needs.length + ' needs, ' + tiles.length + ' figures)'));
  await b.close(); process.exit(miss.length ? 1 : 0);
})();
