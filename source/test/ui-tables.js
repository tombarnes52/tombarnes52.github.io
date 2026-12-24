// Walk-through of the times tables trainer
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), fs = require('fs'), assert = require('assert');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.URL || 'http://localhost:8123/index.html';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), errors = [];
  for (const [W, H] of [[820, 1180], [390, 844]]) {
    const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => errors.push(e.message));
    const click = async (s) => { await p.locator(s).first().click(); await p.waitForTimeout(120); }, shot = (n) => p.screenshot({ path: path.join(OUT, `tt-${W}-${n}.png`), fullPage: true });
    await p.goto(URL); await p.waitForTimeout(300);
    for (const d of '12341234') await click(`.keypad [data-v="${d}"]`);
    await p.fill('#cn', 'Leo'); await p.selectOption('#cy', '3'); await click('[data-a=pickav]'); await click('#cf button[type=submit]'); await click('[data-a=setupdone]'); await click('[data-a=pick]');
    await shot('0-home'); await click('[data-a=tables]'); await shot('1-start'); await click('[data-a=ttstart]');
    const cur = () => p.evaluate(() => ({ v: TT.ui.view, k: TT.ui.ses.q && TT.ui.ses.q.k, ans: TT.ui.ses.q && TT.ui.ses.q.answer, n: TT.ui.ses.n, why: TT.ui.ses.q && TT.ui.ses.q.why }));
    let i = 0, c, wrongs = 0; const seen = [];
    while ((c = await cur()).v === 'ttplay' && i < 40) {
      seen.push(c.k); const right = i % 5 !== 3; if (i === 1) { await p.locator('[data-v="1"]').click(); await shot('2-play'); await p.locator('[data-v="⌫"]').click(); }
      for (const d of String(right ? c.ans : c.ans + 1)) if (i % 2) await p.keyboard.press(d); else await p.locator(`.keypad [data-v="${d}"]`).click();
      if (i % 2) await p.keyboard.press('Enter'); else await p.locator('[data-v="✓"]').click();
      if (!right) { wrongs++; await p.waitForTimeout(80); if (wrongs === 1) await shot('3-wrong'); await click('[data-a=ttgo]'); } else await p.waitForFunction((n) => TT.ui.view !== 'ttplay' || TT.ui.ses.n !== n, c.n);
      i++;
    }
    assert.strictEqual(c.v, 'ttdone'); await shot('4-done');
    const st = await p.evaluate(() => { const c = TT.store.data.family.children[0], pr = TT.store.prog(c.id), s = pr.sessions.slice(-1)[0]; return { known: TT.tables.summary(pr).known, facts: Object.keys(pr.tt).length, n: s.n, st: s.st, tt: s.tt, stars: TT.engine.stars(pr) }; });
    assert(st.tt && st.n === i && st.known > 5 && st.stars === st.st); console.log(W, 'answers', i, JSON.stringify(st));
    // leaving half way keeps what was done
    await click('[data-a=ttstart]'); await p.keyboard.press('1'); await p.keyboard.press('Enter'); await p.waitForTimeout(100); await click('[data-a=quit]'); assert.strictEqual(await p.evaluate(() => TT.ui.view), 'ttdone'); await click('[data-a=home]');
    await click('[data-a=tables]'); await click('[data-a=ttpick][data-t="7"]'); await click('[data-a=ttcell][data-x="7"][data-y="8"]'); await shot('5-one-table'); await click('[data-a=ttstart]'); assert(/^7x|x7$/.test((await cur()).k));
    await p.reload(); await p.waitForTimeout(300); assert.strictEqual(await p.evaluate(() => Object.keys(TT.store.prog(TT.store.data.family.children[0].id).tt).length >= 10), true);
    await p.evaluate(() => { TT.ui.p = { tab: TT.store.data.family.children[0].id }; TT.ui.view = 'parent'; TT.ui.render(); }); await shot('6-report');
    await p.close();
  }
  console.log(errors.length ? 'ERRORS ' + errors.join(' | ') : 'ok   times tables trainer, no page errors'); await b.close(); process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message.slice(0, 400)); process.exit(1); });
