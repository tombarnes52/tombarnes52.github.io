// Browser walk-through with Playwright: setup, sessions, tests, parent area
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
  const shot = async (n) => page.screenshot({ path: path.join(OUT, `${W}-${n}.png`), fullPage: process.env.FULL === '1' });
  const click = async (sel) => { await page.locator(sel).first().click(); await page.waitForTimeout(120); };
  await page.waitForTimeout(400);
  await shot('01-welcome');
  for (const d of '12341234') await click(`.keypad [data-v="${d}"]`);
  await shot('02-addchild');
  const addChild = async (name, year, av) => { await page.fill('#cn', name); await page.selectOption('#cy', String(year)); await click(`[data-a=pickav][data-v="${av}"]`); await click('#cf button[type=submit]'); };
  await addChild('Ava', 1, '🦄');
  await addChild('Leo', 3, '🐯');
  await shot('03-children');
  await click('[data-a=setupdone]');
  await shot('04-profiles');

  // answer helper: answers the current practice question, correct with probability p
  const answer = async (p) => {
    return page.evaluate(async (p) => {
      const s = TT.ui.ses, it = s.items[s.i], q = it.q;
      const right = Math.random() < p;
      const clickA = (sel) => { const el = document.querySelector(sel); if (el) el.click(); return !!el; };
      if (q.type === 'choice') { const o = right ? q.answer : (q.options.find((x) => x.k !== q.answer) || {}).k; clickA(`[data-a=choose][data-k="${o}"]`); }
      else if (q.type === 'number') { const v = right ? String(q.answer) : String(Number(q.answer) + 1); for (const ch of v.replace('-', '')) { const b = [...document.querySelectorAll('[data-a=nkey]')].find((x) => x.dataset.v === ch); b && b.click(); } if (v.startsWith('-')) clickA('[data-a=nkey][data-v="−"]'); clickA('[data-a=ncheck]'); }
      else if (q.type === 'text') { const ti = document.getElementById('ti'); ti.value = right ? q.answer : q.answer + 'x'; clickA('[data-a=tcheck]'); }
      else if (q.type === 'tiles') { const want = right ? q.parts : q.parts.slice().reverse(); const used = []; for (const part of want) { const idx = q.tiles.findIndex((t, i) => t === part && !used.includes(i)); used.push(idx); document.querySelector(`[data-a=tile][data-t="${idx}"]`).click(); } clickA('[data-a=tilecheck]'); }
      else if (q.type === 'order') { const want = right ? q.items : q.items.slice().reverse(); for (const w of want) { const ix = q.shown.indexOf(w); document.querySelector(`.tilepool [data-a=order][data-i="${ix}"]`).click(); } clickA('[data-a=ordercheck]'); }
      else if (q.type === 'read') clickA(`[data-a=readmark][data-v="${right ? 'yes' : 'no'}"]`);
      return { type: q.type, skill: it.skillId, mode: it.mode, right };
    }, p);
  };
  const playSession = async (label, p, maxQ, shotsAt) => {
    const types = {};
    for (let n = 0; n < (maxQ || 40); n++) {
      const view = await page.evaluate(() => { if (TT.ui.view === 'lesson') document.querySelector('[data-a=lessongo]').click(); return TT.ui.view; });
      if (view !== 'play') break;
      const info = await page.evaluate(() => { const it = TT.ui.ses.items[TT.ui.ses.i]; return { t: it.q.type, s: it.skillId }; });
      if (shotsAt && (shotsAt.includes(n) || !types[info.t])) await shot(`${label}-q${String(n).padStart(2, '0')}-${info.s}`);
      types[info.t] = (types[info.t] || 0) + 1;
      const r = await answer(p);
      await page.waitForTimeout(150);
      const st = await page.evaluate(() => TT.ui.view === 'play' && TT.ui.ses.st);
      if (st && st.fb && st.fb.k === 'hint') { if (n < 6) await shot(`${label}-hint-${n}`); await answer(1); await page.waitForTimeout(150); }
      const st2 = await page.evaluate(() => TT.ui.view === 'play' && TT.ui.ses.st);
      if (st2 && st2.next) { if (n < 8) await shot(`${label}-wrong-${n}`); await click('[data-a=next]'); }
      else await page.waitForTimeout(1400);
    }
    return types;
  };

  // Ava (Year 1)
  await click('[data-a=pick]');
  await shot('05-ava-home');
  await click('.btn.big[data-a=practise]');
  const t1 = await playSession('ava1', 0.8, 40, [0, 3, 6, 9]);
  await shot('06-ava-done');
  console.log('Ava session 1 types', JSON.stringify(t1));
  await click('[data-a=home]');
  await shot('07-ava-home-after');
  // a maths-only session
  await click('[data-a=practise][data-s=maths]');
  const t2 = await playSession('ava-maths', 0.9, 40, [1, 5]);
  await click('[data-a=home]');
  await click('[data-a=practise][data-s=phonics]');
  const t3 = await playSession('ava-phonics', 0.7, 40, [0, 2, 4, 7]);
  await click('[data-a=home]');
  console.log('Ava maths', JSON.stringify(t2), 'phonics', JSON.stringify(t3));
  // stickers + tests
  await click('[data-a=stickers]'); await shot('08-stickers'); await click('[data-a=home]');
  await click('[data-a=tests]'); await shot('09-ava-tests');
  await click('[data-a=testintro][data-id=phonics]'); await click('[data-a=teststart]');
  await shot('10-phonics-check');
  for (let i = 0; i < 40; i++) { const v = await page.evaluate(() => TT.ui.view); if (v !== 'test') break; await click(`[data-a=readmark][data-v="${i % 5 ? 'yes' : 'no'}"]`); }
  await shot('11-phonics-done');
  await click('[data-a=tests]'); await click('[data-a=home]'); await click('[data-a=profiles]');

  // Leo (Year 3)
  await page.locator('[data-a=pick]').nth(1).click(); await page.waitForTimeout(150);
  await shot('12-leo-home');
  await click('.btn.big[data-a=practise]');
  const t4 = await playSession('leo1', 0.75, 40, [0, 2, 4, 6, 8, 10, 12, 14]);
  console.log('Leo session types', JSON.stringify(t4));
  await click('[data-a=home]');
  for (const sj of ['reasoning', 'reading', 'grammar', 'spelling']) { await click(`[data-a=practise][data-s=${sj}]`); await playSession('leo-' + sj, 0.8, 40, [0, 3]); await click('[data-a=home]'); }
  await click('[data-a=tests]'); await shot('13-leo-tests');
  await click('[data-a=testintro][data-id="eight.maths"]'); await click('[data-a=teststart]');
  await shot('14-8plus-maths');
  for (let i = 0; i < 20; i++) {
    const done = await page.evaluate(async () => {
      if (TT.ui.view !== 'test') return true;
      const s = TT.ui.ses, q = s.items[s.i].q;
      if (q.type === 'choice') { document.querySelector(`[data-a=choose][data-k="${q.answer}"]`).click(); document.querySelector('[data-a=tnext]').click(); }
      else if (q.type === 'number') { for (const ch of String(q.answer).replace('-', '')) [...document.querySelectorAll('[data-a=nkey]')].find((x) => x.dataset.v === ch).click(); document.querySelector('[data-a=ncheck]').click(); }
      else if (q.type === 'text') { document.getElementById('ti').value = q.answer; document.querySelector('[data-a=tcheck]').click(); }
      else document.querySelector('[data-a=tnext]').click();
      return false;
    });
    if (done) break;
    await page.waitForTimeout(60);
  }
  await shot('15-8plus-last');
  if (!(await page.locator('[data-x=yes]').count())) await click('[data-a=tfinish]'); await page.waitForTimeout(200); await click('[data-x=yes]'); await page.waitForTimeout(300);
  await shot('16-8plus-result');
  const res = await page.evaluate(() => TT.ui.result && TT.ui.result.res);
  console.log('8+ result', res && res.score + '/' + res.max);
  await click('[data-a=tests]');
  await click('[data-a=testintro][data-id=ttc]'); await click('[data-a=teststart]');
  await shot('17-ttc');
  await page.waitForTimeout(7000);
  await shot('18-ttc-after-timeout');
  await click('[data-a=quit]'); await click('[data-x=yes]');
  // writing task with PIN marking
  await click('[data-a=testintro][data-id="eight.writing"]'); await click('[data-a=teststart]'); await shot('19-writing');
  await click('[data-a=wfinish]'); for (const d of '1234') await click(`.keypad [data-v="${d}"]`);
  await page.locator('.check input').nth(0).check(); await page.locator('.check input').nth(2).check(); await page.locator('.check input').nth(5).check();
  await shot('20-wmark'); await click('#wm button[type=submit]'); await page.waitForTimeout(300);
  await click('[data-a=home]'); await click('[data-a=profiles]');

  // parent area
  await click('[data-a=parent]'); if (await page.locator('.keypad').count()) for (const d of '1234') await click(`.keypad [data-v="${d}"]`);
  await shot('21-parent-ava');
  await page.locator('details.subj').first().locator('summary').click();
  await shot('22-parent-maths-detail');
  await page.locator('[data-a=ptab]').nth(1).click(); await page.waitForTimeout(150);
  await shot('23-parent-leo');
  await click('[data-a=csettings]'); await shot('24-child-settings');
  await click('.top [data-a=ptab]');
  await page.locator('[data-a=ptab][data-t=family]').click(); await page.waitForTimeout(150);
  await shot('25-family');
  const store = await page.evaluate(() => ({ size: localStorage.getItem('tutor.v1').length, kids: TT.store.data.family.children.length, sessions: Object.values(TT.store.data.prog).map((p) => p.sessions.length), mastered: Object.values(TT.store.data.prog).map((p) => Object.values(p.sk).filter((r) => r.s === 'M' && !r.pl).length), placed: Object.values(TT.store.data.prog).map((p) => Object.values(p.sk).filter((r) => r.pl).length) }));
  console.log('store', JSON.stringify(store));
  // reload persists
  await page.reload(); await page.waitForTimeout(400);
  const after = await page.evaluate(() => ({ view: TT.ui.view, kids: TT.store.data.family.children.length }));
  console.log('after reload', JSON.stringify(after));
  console.log('ERRORS', errors.length ? '\n' + errors.join('\n') : 'none');
  await browser.close();
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
