// Closing the app half-way through a practice must not lose the stars, streak or session (local mode)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const URL = process.env.URL || 'http://localhost:8123/index.html';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: 820, height: 1100 } });
  let p = await c.newPage(); await p.goto(URL); await p.waitForTimeout(400);
  const click = async (s) => { await p.locator(s).first().click(); await p.waitForTimeout(120); };
  for (const d of '12341234') await click(`.keypad [data-v="${d}"]`);
  await p.fill('#cn', 'Test'); await p.selectOption('#cy', '1'); await click('[data-a=pickav]'); await click('#cf button[type=submit]'); await click('[data-a=setupdone]'); await click('[data-a=pick]'); await click('[data-a=practise]');
  let k = 0;
  for (let i = 0; i < 60 && k < 6; i++) {
    const r = await p.evaluate(() => { const s = TT.ui.ses, q = s.items[s.i].q; if (document.querySelector('[data-a=lessongo]')) { document.querySelector('[data-a=lessongo]').click(); return 'lesson'; } if (s.st.lock) return 'lock'; if (q.type === 'choice') { document.querySelector(`[data-a=choose][data-k="${q.answer}"]`).click(); return 1; } if (q.type === 'number') { s.st.v = String(q.answer); document.querySelector('[data-a=ncheck]').click(); return 1; } if (q.type === 'tiles' || q.type === 'text' || q.type === 'order') { s.items.splice(s.i, 1); TT.ui.render(); return q.type; } return q.type; });
    if (r === 1) k++;
    await p.waitForTimeout(r === 'lock' ? 700 : 150);
  }
  const before = await p.evaluate(() => TT.ui.ses.stars); await p.waitForTimeout(500); await p.close();
  p = await c.newPage(); await p.goto(URL); await p.waitForTimeout(500);
  const after = await p.evaluate(() => { const id = TT.store.data.family.children[0].id, pr = TT.store.prog(id); return { stars: TT.engine.stars(pr), streak: TT.engine.streak(pr), sessions: pr.sessions.length }; });
  const ok = before > 0 && after.stars >= before && after.streak === 1 && after.sessions === 1;
  console.log(ok ? 'ok   closing mid-practice keeps stars and streak' : 'FAIL closing mid-practice', before, JSON.stringify(after));
  await b.close(); process.exit(ok ? 0 : 1);
})();
