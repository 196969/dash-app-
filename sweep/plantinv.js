// Item 544 · plants one paid invoice through the app's own writers: New invoice (the n key), Send invoice, then Record payment on the Invoices screen.
// The firm book opens at zero on 1 December 2026, so a step that needs revenue writes its own (Items 421 and 424: a plant is proof only when written through a writer).
// usage: const plantInvoice = require('./plantinv.js'); const r = await plantInvoice(page, { client: 'Planted Client', rate: 1000 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
module.exports = async function plantInvoice(p, opt) {
  const o = Object.assign({ client: 'Planted Client', rate: 1000 }, opt || {});
  await p.evaluate(() => { location.hash = 'invoices'; }); await sleep(1500);
  await p.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
  await p.keyboard.press('n'); await sleep(700);
  const dlg = p.locator('.dialog').filter({ hasText: 'New invoice' });
  if (await dlg.count() !== 1) throw new Error('plantinv: the n key did not open the New invoice form');
  const fill = async (loc, v) => { await loc.fill(String(v)); await loc.dispatchEvent('change'); await sleep(250); };
  await fill(dlg.locator('input[aria-label="Client"]'), o.client);
  let rates = dlg.locator('input[aria-label="Enter a value"]');
  if (await rates.count() === 0) { await dlg.locator('button', { hasText: 'Blank line' }).click(); await sleep(300); rates = dlg.locator('input[aria-label="Enter a value"]'); }
  const n = await rates.count();
  for (let k = n - 1; k >= 1; k--) { await dlg.locator('button[aria-label="Close"]').nth(k).click(); await sleep(200); }
  const qty = dlg.locator('input[aria-label="Terms"]').nth(1);
  if (await qty.count()) await fill(qty, '1');
  await fill(dlg.locator('input[aria-label="Enter a value"]').first(), o.rate);
  await dlg.locator('button', { hasText: 'Send invoice' }).click(); await sleep(900);
  const inv = await p.evaluate(c => { const rows = [...document.querySelectorAll('main tr')].filter(r => r.textContent.includes(c)); return rows.length; }, o.client);
  if (!inv) throw new Error('plantinv: the sent invoice for ' + o.client + ' is not on the Invoices screen');
  const row = p.locator('main tr').filter({ hasText: o.client }).first();
  await row.locator('button', { hasText: 'Record payment' }).click(); await sleep(700);
  const pay = p.locator('.dialog').filter({ hasText: 'Record payment' });
  if (await pay.count() !== 1) throw new Error('plantinv: Record payment did not open the payment form');
  await pay.locator('button', { hasText: 'Record payment' }).click(); await sleep(1200);
  const label = await row.locator('button').last().textContent().catch(() => '');
  return { client: o.client, rate: o.rate, after: String(label || '').trim() };
};
