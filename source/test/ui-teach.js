// Walk-through of the teaching steps: lesson before a new skill, "Show me how", worked feedback, another go
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), fs = require('fs'), assert = require('assert');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.URL || 'http://localhost:8123/index.html', W = Number(process.env.W || 820), H = Number(process.env.H || 1100);
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(URL); await p.waitForTimeout(400);
  const click = async (s) => { await p.locator(s).first().click(); await p.waitForTimeout(150); };
  const shot = (n) => p.screenshot({ path: path.join(OUT, `teach-${W}-${n}.png`), fullPage: true });
  for (const d of '12341234') await click(`.keypad [data-v="${d}"]`);
  await p.fill('#cn', 'Leo'); await p.selectOption('#cy', '3'); await click('[data-a=pickav]'); await click('#cf button[type=submit]'); await click('[data-a=setupdone]'); await click('[data-a=pick]');
  // place every topic at Year 3, then build a session on chosen skills
  const start = async (ids) => { await p.evaluate((ids) => {
    const E = TT.engine, c = TT.store.data.family.children[0], pr = TT.store.prog(c.id);
    for (const s of TT.SUBJECTS) for (const st of E.strandsCached(s.id)) E.placeStrand(pr, s.id, st, E.probeIndex(st, 3));
    const orig = E.buildSession; E.buildSession = () => { E.buildSession = orig; const r = TT.R(TT.mulberry(5)), used = new Set(); return { items: ids.map((id) => { const sk = TT.skillById[id]; let q; do { q = E.fresh(sk, r, { year: 3, typing: false }, pr, used); } while (!q); return { skillId: id, q, mode: 'learn', subj: sk.subj }; }), year: 3 }; };
    TT.ui.go ? TT.ui.go('home') : 0; }, ids); await click('[data-a=home], [data-a=practise]'); if (!(await p.evaluate(() => !!TT.ui.ses && !TT.ui.ses.over))) await click('[data-a=practise]'); };
  const wrong = () => p.evaluate(() => { const s = TT.ui.ses, q = s.items[s.i].q; if (q.type === 'choice') { const o = q.options.find((x) => x.k !== q.answer && !(s.st.wrong || []).includes(x.k)); document.querySelector(`[data-a=choose][data-k="${o.k}"]`).click(); } else { s.st.v = String(Number(q.answer) + 1); document.querySelector('[data-a=ncheck]').click(); } });
  const right = () => p.evaluate(() => { const s = TT.ui.ses, q = s.items[s.i].q; if (q.type === 'choice') document.querySelector(`[data-a=choose][data-k="${q.answer}"]`).click(); else { s.st.v = String(q.answer); document.querySelector('[data-a=ncheck]').click(); } });
  const view = () => p.evaluate(() => TT.ui.view);
  await start(['m.as.column3', 'm.md.t348', 's.y34.prefix', 'g.y3.class2', 'nvr.seq3', 'vr.numseq3']);
  assert.strictEqual(await view(), 'lesson'); await shot('1-lesson'); await click('[data-a=lessonshow]'); await shot('2-lesson-worked'); await click('[data-a=lessongo]');
  assert.strictEqual(await view(), 'play'); await wrong(); await p.waitForTimeout(100); await wrong(); await p.waitForTimeout(200); await shot('3-wrong-working');
  let st = await p.evaluate(() => ({ again: TT.ui.ses.items[TT.ui.ses.i + 2].mode, id: TT.ui.ses.items[TT.ui.ses.i + 2].skillId })); assert.deepStrictEqual(st, { again: 'again', id: 'm.as.column3' });
  await click('[data-a=next]'); assert.strictEqual(await view(), 'lesson'); await click('[data-a=lessongo]');
  await click('[data-a=how]'); await shot('4-show-me-how'); await right(); await p.waitForTimeout(200);
  const helped = await p.evaluate(() => { const c = TT.store.data.family.children[0]; return { h: TT.store.prog(c.id).sk['m.md.t348'].h.slice(-1)[0], stars: TT.ui.ses.stars }; }); assert.deepStrictEqual(helped, { h: 0.5, stars: 0 });
  await p.waitForTimeout(1500);
  const seen = []; for (let i = 0; i < 12; i++) { const v = await view(); const id = await p.evaluate(() => TT.ui.ses.items[TT.ui.ses.i].skillId + ':' + TT.ui.ses.items[TT.ui.ses.i].mode); if (v === 'done') break; seen.push(v + ' ' + id); if (v === 'lesson') { if (/s\.y34|nvr/.test(id)) { if (await p.locator('[data-a=lessonshow]').count()) await click('[data-a=lessonshow]'); await shot('5-lesson-' + id.split(':')[0]); } await click('[data-a=lessongo]'); continue; } if (/s\.y34|g\.y3|nvr/.test(id)) { await wrong(); await p.waitForTimeout(100); await wrong(); await p.waitForTimeout(150); await shot('6-wrong-' + id.split(':')[0]); await click('[data-a=next]'); } else { await right(); await p.waitForTimeout(1500); } }
  console.log(seen.join(' | '));
  // lessons are shown once only
  const again = await p.evaluate(() => { const c = TT.store.data.family.children[0]; return Object.keys(TT.store.prog(c.id).les).length; }); console.log('lessons seen', again, '| view', await view());
  console.log(errors.length ? 'ERRORS ' + errors.join(' | ') : 'ok   teaching steps, no page errors'); await b.close(); process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
