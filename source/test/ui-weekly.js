// Browser walk-through of the weekly spellings feature (local mode, no sync)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, 'shots');
fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.URL || 'http://localhost:8123/index.html';
const W = Number(process.env.W || 820), H = Number(process.env.H || 1100);
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push('CONSOLE ' + m.text()); });
  await page.goto(URL);
  const shot = async (n) => page.screenshot({ path: path.join(OUT, `wk-${W}-${n}.png`), fullPage: process.env.FULL === '1' });
  const click = async (sel) => { await page.locator(sel).first().click(); await page.waitForTimeout(150); };
  const view = () => page.evaluate(() => TT.ui.view);
  const parent = async () => { await click('[data-a=parent]'); if ((await view()) === 'pin') for (const d of '1234') await click(`.keypad [data-v="${d}"]`); };
  await page.waitForTimeout(400);
  for (const d of '12341234') await click(`.keypad [data-v="${d}"]`);
  const addChild = async (name, year, av) => { await page.fill('#cn', name); await page.selectOption('#cy', String(year)); await click(`[data-a=pickav][data-v="${av}"]`); await click('#cf button[type=submit]'); };
  await addChild('Ava', 3, '🦄');
  await addChild('Leo', 1, '🐯');
  await click('[data-a=setupdone]');

  // grown-up enters the list
  await click('[data-a=parent]');
  for (const d of '1234') await click(`.keypad [data-v="${d}"]`);
  await page.locator('#wkt').scrollIntoViewIfNeeded();
  await shot('01-parent-empty');
  await page.fill('#wkt', 'Because\nfriend, people\nsaid: Mum said it was time for tea.\nqueue\nwhole\n2. thought');
  await page.selectOption('#wkd', '5');
  await click('[data-a=wksave]');
  const saved = await page.evaluate(() => TT.store.data.family.children[0].wk);
  console.log('saved list', JSON.stringify(saved.words), 'day', saved.day);
  await page.locator('.wkgrid').scrollIntoViewIfNeeded();
  await shot('02-parent-list');

  // child side
  await click('[data-a=profiles]');
  await click('[data-a=pick]');
  await shot('03-home');
  await click('[data-a=wk]');
  await shot('04-wk');
  await click('[data-a=wkgo]');

  // play a practice session: right most of the time, sometimes wrong twice
  const modes = {};
  let guard = 0, shots = 0;
  while ((await view()) === 'wplay' && guard++ < 80) {
    const info = await page.evaluate(() => { const s = TT.ui.ses, q = s.items[s.i].q; return { mode: q.mode, type: q.type, peek: q.peek, hidden: !!s.st.hidden, lock: !!s.st.lock, next: !!s.st.next }; });
    modes[info.mode] = (modes[info.mode] || 0) + 1;
    if (info.next) { await click('[data-a=next]'); continue; }
    if (info.lock) { await page.waitForTimeout(1400); continue; }
    if (info.peek && !info.hidden) { if (shots < 1) { await shot('05-look'); shots++; } await click('[data-a=wkhide]'); continue; }
    const right = Math.random() < 0.7;
    await page.evaluate((right) => {
      const s = TT.ui.ses, q = s.items[s.i].q;
      const wrongWord = q.answer.length > 3 ? q.answer.slice(0, 2) + q.answer[3] + q.answer[2] + q.answer.slice(4) : q.answer + 'x';
      if (q.type === 'choice') { const o = right ? q.answer : q.options.find((x) => x.k !== q.answer && !(s.st.wrong || []).includes(x.k)).k; document.querySelector(`[data-a=choose][data-k="${o}"]`).click(); }
      else if (q.type === 'text') { const ti = document.getElementById('ti'); ti.value = right ? q.answer : wrongWord; ti.dispatchEvent(new Event('input')); document.querySelector('[data-a=tcheck]').click(); }
      else if (q.type === 'tiles') { const want = right ? q.parts : q.parts.slice().reverse(); const used = []; for (const part of want) { const idx = q.tiles.findIndex((t, i) => t === part && !used.includes(i)); used.push(idx); document.querySelector(`[data-a=tile][data-t="${idx}"]`).click(); } document.querySelector('[data-a=tilecheck]').click(); }
    }, right);
    await page.waitForTimeout(200);
    const fb = await page.evaluate(() => (TT.ui.ses.st.fb || {}).k);
    if (fb === 'bad' && !fs.existsSync(path.join(OUT, `wk-${W}-06-wrong.png`))) await shot('06-wrong');
  }
  console.log('practice modes seen', JSON.stringify(modes), 'ended on', await view());
  await shot('07-done');
  const after = await page.evaluate(() => { const c = TT.store.data.family.children[0], pr = TT.store.prog(c.id); return { wa: (pr.wa || []).length, sess: pr.sessions.length, sum: TT.weekly.summary(pr, c.wk) }; });
  console.log('attempts', after.wa, 'sessions', after.sess, 'learnt', after.sum.learnt, '/', after.sum.total);

  // practice test
  await click('[data-a=wk]');
  await click('[data-a=wktest]');
  await shot('08-test');
  let k = 0;
  while ((await view()) === 'wplay' && k++ < 20) {
    await page.evaluate((k) => { const s = TT.ui.ses, q = s.items[s.i].q; const ti = document.getElementById('ti'); ti.value = k === 2 ? q.answer.slice(1) : q.answer; document.querySelector('[data-a=tcheck]').click(); }, k);
    await page.waitForTimeout(150);
  }
  await shot('09-test-done');
  const res = await page.evaluate(() => { const c = TT.store.data.family.children[0], pr = TT.store.prog(c.id); return pr.tests.slice(-1)[0]; });
  console.log('test result', res.score + '/' + res.max, JSON.stringify(res.words));

  // younger child: tiles and choices, no typing
  await click('[data-a=wk]');
  await click('[data-a=home]');
  await click('[data-a=profiles]');
  await parent();
  await click('[data-a=ptab] >> nth=1');
  await page.fill('#wkt', 'the\nsaid\nwas');
  await click('[data-a=wksave]');
  await click('[data-a=profiles]');
  await click('[data-a=pick] >> nth=1');
  const homeBtn = await page.locator('.wkbtn').count();
  console.log('Leo home has weekly button', homeBtn === 1);
  await click('[data-a=wk]');
  await click('[data-a=wkgo]');
  const types = new Set();
  guard = 0;
  while ((await view()) === 'wplay' && guard++ < 60) {
    const info = await page.evaluate(() => { const s = TT.ui.ses, q = s.items[s.i].q; return { type: q.type, peek: q.peek, hidden: !!s.st.hidden, lock: !!s.st.lock, next: !!s.st.next }; });
    if (info.next) { await click('[data-a=next]'); continue; }
    if (info.lock) { await page.waitForTimeout(1400); continue; }
    if (info.peek && !info.hidden) { await click('[data-a=wkhide]'); continue; }
    types.add(info.type);
    if (info.type === 'tiles' && !fs.existsSync(path.join(OUT, `wk-${W}-10-tiles.png`))) await shot('10-tiles');
    await page.evaluate(() => { const s = TT.ui.ses, q = s.items[s.i].q; if (q.type === 'choice') document.querySelector(`[data-a=choose][data-k="${q.answer}"]`).click(); else { const used = []; for (const part of q.parts) { const idx = q.tiles.findIndex((t, i) => t === part && !used.includes(i)); used.push(idx); document.querySelector(`[data-a=tile][data-t="${idx}"]`).click(); } document.querySelector('[data-a=tilecheck]').click(); } });
    await page.waitForTimeout(200);
  }
  console.log('Leo question types', [...types].join(','), 'ended on', await view());

  // new week: old list kept, edit keeps the id
  await click('[data-a=wk]'); await click('[data-a=home]'); await click('[data-a=profiles]'); await parent(); await click('[data-a=ptab] >> nth=1');
  await click('[data-a=wkedit][data-m=new]');
  await page.fill('#wkt', 'door\nfloor\npoor');
  await click('[data-a=wksave]');
  const leo = await page.evaluate(() => { const c = TT.store.data.family.children.find((x) => x.name === 'Leo'); return { now: c.wk.words.map((x) => x.w), old: (c.wkOld || []).map((o) => o.words.map((x) => x.w).join('/')) }; });
  console.log('Leo new week', JSON.stringify(leo));
  await page.locator('.wkgrid').scrollIntoViewIfNeeded();
  await shot('11-parent-newweek');
  console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no page errors');
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
