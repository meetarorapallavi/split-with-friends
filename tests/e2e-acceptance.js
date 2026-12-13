// Runs the checks in docs/ACCEPTANCE.md in a visible Edge window, typing and clicking like a person.
// Needs the app running at http://localhost:8000 and playwright-core available (see NODE_PATH).
// Each run writes new files; older results and screenshots are never overwritten.
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const URL = 'http://localhost:8000/';
const testsDir = __dirname;
const shotsDir = path.join(testsDir, 'screenshots');
fs.mkdirSync(shotsDir, { recursive: true });

const date = new Date().toLocaleDateString('en-CA'); // 2026-12-13
let tag = date, n = 1;
while (fs.existsSync(path.join(testsDir, 'results-' + tag + '.md'))) { n++; tag = date + '-run' + n; }
const resultsFile = path.join(testsDir, 'results-' + tag + '.md');

const results = [];
let shotNo = 0;

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: false, slowMo: 350 });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }); // phone size, fresh storage
  const page = await ctx.newPage();
  page.on('dialog', (d) => d.accept()); // the app's "are you sure?" boxes
  const money = (n) => '₹' + n.toLocaleString('en-IN');
  const body = async () => (await page.locator('#app').innerText()).replace(/\s+/g, ' ');
  const shot = async (name, pg) => {
    shotNo++;
    const f = tag + '-' + String(shotNo).padStart(2, '0') + '-' + name + '.png';
    await (pg || page).screenshot({ path: path.join(shotsDir, f), fullPage: true });
    return f;
  };
  // Saving is online now, so give the screen up to 10 seconds to show what we expect.
  const expectText = async (needles) => {
    let t = '', missing = needles;
    for (let i = 0; i < 40; i++) {
      t = await body();
      missing = needles.filter((x) => !t.includes(x));
      if (!missing.length) return;
      await page.waitForTimeout(250);
    }
    throw new Error('Did not see: ' + missing.join(' | ') + '   (page said: ' + t.slice(0, 300) + ')');
  };
  const check = async (id, title, fn) => {
    let status = 'PASS', detail = '', file = '';
    try { detail = (await fn()) || ''; } catch (e) { status = 'FAIL'; detail = e.message.split('\n')[0]; }
    try { file = await shot('check' + id); } catch (e) { /* ignore */ }
    results.push({ id, title, status, detail, file });
    console.log(status + '  ' + id + '. ' + title + (detail ? '  -- ' + detail : ''));
  };
  const typeInto = async (loc, text) => { await loc.click(); await loc.pressSequentially(text, { delay: 60 }); };
  const addExpense = async (what, amount) => {
    await page.getByRole('button', { name: /Add (first )?expense/ }).click();
    await typeInto(page.locator('[data-field="what"]'), what);
    await typeInto(page.locator('[data-field="amount"]'), String(amount));
  };

  await page.goto(URL);

  await check(1, 'Create a trip', async () => {
    await typeInto(page.locator('[data-field="name"]'), 'Goa');
    await typeInto(page.locator('[data-field="me"]'), 'Asha');
    for (const f of ['Ravi', 'Meera']) {
      await typeInto(page.locator('#friendInput'), f);
      await page.getByRole('button', { name: 'Add', exact: true }).click();
    }
    await page.getByRole('button', { name: 'Create trip' }).click();
    await expectText(['Goa', '3 friends', '₹0']);
    await page.waitForURL(/#\/trip\/[0-9a-f]{64}$/);
    console.log('TRIP_CODE=' + page.url().split('/trip/')[1]);
  });

  await check(2, 'Empty trip', async () => {
    await expectText(['No expenses yet', 'Add first expense']);
    if (await page.getByRole('button', { name: 'Settle up' }).count()) throw new Error('A "Settle up" button is showing on an empty trip');
  });

  await check(3, 'Add an expense', async () => {
    await addExpense('Hotel', 3000);
    await page.getByRole('button', { name: /^Asha/ }).click(); // payer
    await page.getByRole('button', { name: /Save ₹3,000 expense/ }).click();
    await expectText(['Hotel', '₹3,000', 'Total trip spent ₹3,000']);
    const tile = (await page.locator('.tile', { hasText: 'Asha' }).innerText()).replace(/\s+/g, ' ');
    if (!tile.includes('+₹2,000')) throw new Error('Asha tile says: ' + tile);
  });

  await check(4, 'The main example (Meera pays Asha 1200, Ravi pays Asha 600)', async () => {
    await addExpense('Dinner', 600);
    await page.getByRole('button', { name: /^Ravi/ }).click();
    await page.getByRole('button', { name: /Save ₹600 expense/ }).click();
    await page.getByRole('button', { name: 'Settle up' }).click();
    await page.waitForSelector('text=Who pays whom');
    const t = await body();
    const lines = await page.locator('.pay').allInnerTexts();
    const flat = lines.map((l) => l.replace(/\s+/g, ' '));
    const meera = flat.find((l) => /Meera pays Asha/.test(l) && l.includes('₹1,200'));
    const ravi = flat.find((l) => /Ravi pays Asha/.test(l) && l.includes('₹600'));
    if (!meera || !ravi) throw new Error('Settle-up shows: ' + flat.join(' || '));
    if (!t.includes('2 payments clear all debts')) throw new Error('Missing "2 payments clear all debts"');
    if (flat.length !== 2) throw new Error('Expected exactly 2 payments, saw ' + flat.length);
    return 'saw: ' + flat.join(' || ');
  });

  await check(5, 'Split between only some friends', async () => {
    await page.getByRole('button', { name: 'Back' }).click();
    await addExpense('Taxi', 900);
    await page.getByRole('button', { name: /^Ravi/ }).click();
    await page.locator('#splitList label', { hasText: 'Meera' }).click(); // untick Meera
    const rows = (await page.locator('#splitList li').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ').trim());
    const get = (name) => rows.find((r) => r.includes(name)) || '';
    if (!get('Asha').includes('₹450') || !get('Ravi').includes('₹450')) throw new Error('Rows: ' + rows.join(' | '));
    if (/₹/.test(get('Meera'))) throw new Error('Meera shows an amount: ' + get('Meera'));
    await shot('check5-before-save');
    await page.getByRole('button', { name: /Save ₹900 expense/ }).click();
    await expectText(['Taxi']);
    const tile = (await page.locator('.tile', { hasText: 'Meera' }).innerText()).replace(/\s+/g, ' ');
    if (!tile.includes('-₹1,200')) throw new Error('Meera tile says: ' + tile + ' (expected -₹1,200, unchanged)');
    return 'Asha ₹450, Ravi ₹450, Meera nothing; Meera still -₹1,200';
  });

  await check(6, 'The leftover rupee', async () => {
    await addExpense('Snacks', 100);
    const rows = (await page.locator('#splitList li').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ').trim());
    const amounts = rows.map((r) => Number((r.match(/₹(\d+)/) || [])[1]));
    const total = amounts.reduce((a, b) => a + b, 0);
    if (total !== 100 || amounts.slice().sort().join() !== [33, 33, 34].sort().join()) throw new Error('Shares: ' + rows.join(' | '));
    const label = await page.locator('#perPerson').innerText();
    if (!label.includes('about ₹33')) throw new Error('Label says: "' + label + '"');
    await page.getByRole('button', { name: /^Asha/ }).click();
    await page.getByRole('button', { name: /Save ₹100 expense/ }).click();
    await expectText(['Snacks']);
    return 'shares ' + amounts.join(' + ') + ' = ' + total + '; label "' + label + '"';
  });

  await check(7, 'Bad input is refused', async () => {
    const before = (await body()).match(/(\d+) entries/);
    await page.getByRole('button', { name: 'Add expense' }).click();
    const err = page.locator('#err');
    await page.getByRole('button', { name: /Save expense/ }).click();
    if (!/what it was for/i.test(await err.innerText())) throw new Error('No message for empty description');
    await typeInto(page.locator('[data-field="what"]'), 'Test');
    await typeInto(page.locator('[data-field="amount"]'), '0');
    await page.getByRole('button', { name: /Save expense/ }).click();
    if (!/more than ₹0/.test(await err.innerText())) throw new Error('No message for 0: "' + (await err.innerText()) + '"');
    await page.locator('[data-field="amount"]').fill('');
    await typeInto(page.locator('[data-field="amount"]'), '10.50');
    await page.getByRole('button', { name: /Save expense/ }).click();
    if (!/whole rupees/i.test(await err.innerText())) throw new Error('No message for paise: "' + (await err.innerText()) + '"');
    await shot('check7-paise-message');
    await page.getByRole('button', { name: 'Close' }).click();
    const after = (await body()).match(/(\d+) entries/);
    if (!before || !after || before[1] !== after[1]) throw new Error('Entry count changed: ' + (before && before[0]) + ' -> ' + (after && after[0]));
    return 'all three refused; still ' + after[0];
  });

  await check(8, 'Nothing is lost on refresh', async () => {
    const before = await body();
    await page.reload();
    await page.waitForSelector('text=Total trip spent');
    const after = await body();
    if (before !== after) throw new Error('Page changed after refresh.\nBefore: ' + before.slice(0, 200) + '\nAfter: ' + after.slice(0, 200));
    await expectText(['Goa', 'Hotel', 'Dinner', 'Taxi', 'Snacks', '₹4,600']);
    return 'identical after refresh, total ₹4,600';
  });

  const tripUrl = page.url();
  await check(9, 'The link works on another phone', async () => {
    const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 } }); // a second, separate phone
    const p2 = await ctx2.newPage();
    p2.on('dialog', (d) => d.accept());
    await p2.goto(tripUrl);
    await p2.waitForSelector('text=Who are you?');
    const names = await p2.locator('[data-action="pick-me"]').allInnerTexts();
    const listed = names.map((x) => x.trim().split('\n').pop().trim());
    if (listed.join() !== 'Asha,Ravi,Meera') throw new Error('Friends listed: ' + listed.join(', '));
    await shot('check9-who-are-you', p2);
    await p2.locator('[data-action="pick-me"]', { hasText: 'Ravi' }).click();
    await p2.waitForSelector('text=Total trip spent');
    const t2 = (await p2.locator('#app').innerText()).replace(/\s+/g, ' ');
    for (const needle of ['₹4,600', 'You owe ₹183', 'Hotel', 'Snacks']) if (!t2.includes(needle)) throw new Error('Second phone did not show: ' + needle);
    // Ravi adds an expense on the second phone ...
    await p2.getByRole('button', { name: /Add expense/ }).click();
    await p2.locator('[data-field="what"]').click(); await p2.locator('[data-field="what"]').pressSequentially('Chai', { delay: 60 });
    await p2.locator('[data-field="amount"]').click(); await p2.locator('[data-field="amount"]').pressSequentially('60', { delay: 60 });
    await p2.getByRole('button', { name: /Save ₹60 expense/ }).click();
    await p2.waitForSelector('text=Chai');
    await shot('check9-second-phone', p2);
    // ... and the first phone sees it
    await page.reload();
    await page.waitForSelector('text=Total trip spent');
    await expectText(['Chai', '₹4,660']);
    await ctx2.close();
    return 'second phone saw the same trip; its new expense appeared on the first phone (total ₹4,660)';
  });

  await check(10, 'A made-up link is refused', async () => {
    await page.goto(URL + '#/trip/' + '0'.repeat(64));
    await page.waitForSelector("text=couldn't find this trip");
    await expectText(["We couldn't find this trip"]);
    if ((await body()).includes('Goa')) throw new Error('Showed a trip for a made-up code');
    await page.goto(tripUrl); // go back to the real trip for cleanup
    await page.waitForSelector('text=Total trip spent');
  });

  // Clean up: remove the trip from this test phone through the app, like a user would.
  // (The test trip itself is deleted from the online database afterwards, by the person running the test.)
  let cleanup = 'ok';
  try {
    await page.getByRole('button', { name: 'Trip settings' }).click();
    await page.getByRole('button', { name: 'Remove from this phone' }).click();
    await page.waitForSelector('text=Create a trip');
    await expectText(['Create a trip']);
    await shot('cleanup-trip-deleted');
  } catch (e) { cleanup = 'FAILED: ' + e.message.split('\n')[0]; }
  console.log('Cleanup: ' + cleanup);
  await ctx.close();
  await browser.close();

  const pass = results.filter((r) => r.status === 'PASS').length;
  const md = ['# Acceptance test results: ' + tag, '',
    'App: ' + URL + ' (saving to the online database). Browser: Microsoft Edge (visible window, phone-sized 390×844, fresh storage), driven by real clicks and typing.',
    '', '**' + pass + ' of ' + results.length + ' passed.**', '',
    '| # | Check | Result | Notes | Screenshot |', '|---|---|---|---|---|']
    .concat(results.map((r) => '| ' + r.id + ' | ' + r.title + ' | ' + r.status + ' | ' + (r.detail || '').replace(/\|/g, '/') + ' | screenshots/' + r.file + ' |'))
    .concat(['', 'Cleanup (trip removed from the test phone through the app): ' + cleanup, '']).join('\n');
  fs.writeFileSync(resultsFile, md);
  console.log('Saved ' + resultsFile);
  process.exit(pass === results.length && cleanup === 'ok' ? 0 : 1);
})().catch((e) => { console.error('RUN ERROR', e); process.exit(2); });
