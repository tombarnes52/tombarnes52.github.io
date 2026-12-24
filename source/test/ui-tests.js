// Walk-through of the practice papers: full-length 8+/9+, Buckinghamshire pair, timed adaptive sections, written paper and marking
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path'), fs = require('fs'), assert = require('assert');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.URL || 'http://localhost:8123/index.html';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }), errors = [];
  const p = await (await b.newContext({ viewport: { width: 820, height: 1180 } })).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => errors.push(e.message));
  const click = async (s) => { await p.locator(s).first().click(); await p.waitForTimeout(120); }, shot = (n, full) => p.screenshot({ path: path.join(OUT, `pp-${n}.png`), fullPage: full !== false }), ev = (f, a) => p.evaluate(f, a);
  await p.goto(URL); await p.waitForTimeout(300);
  for (const d of '12341234') await click(`.keypad [data-v="${d}"]`);
  await p.fill('#cn', 'Leo'); await p.selectOption('#cy', '4'); await click('[data-a=pickav]'); await click('#cf button[type=submit]');
  await ev(() => { const E = TT.engine, c = TT.store.data.family.children[0]; c.settings.eightPlus = true; c.settings.elevenPlus = true; const pr = TT.store.prog(c.id); for (const s of TT.SUBJECTS) for (const st of E.strandsCached(s.id)) E.placeStrand(pr, s.id, st, E.probeIndex(st, 4)); });
  await click('[data-a=setupdone]'); await click('[data-a=pick]'); await click('[data-a=tests]'); await shot('0-list');
  const open = async (id) => { await ev(() => { TT.ui.view = 'tests'; TT.ui.p = {}; TT.ui.render(); }); await click(`[data-a=testintro][data-id="${id}"]`); await click('[data-a=teststart]'); };
  const fill = (rate) => ev((rate) => { const s = TT.ui.ses; s.items.forEach((it, j) => { const q = it.q, right = (j * 37) % 100 < rate; s.ans[j] = q.type === 'choice' ? (right ? q.answer : q.options.find((o) => o.k !== q.answer).k) : right ? String(q.answer) : '99999'; }); }, rate);
  const finish = async () => { await click('[data-a=tfinish]'); await click('[data-x=yes]'); };
  // a typed answer survives pressing Next without saving
  await open('jr.maths'); const nums = await ev(() => TT.ui.ses.items.findIndex((x) => x.q.type === 'number')); await click(`[data-a=tgo][data-j="${nums}"]`); await click('.keypad [data-v="7"]'); await click('[data-a=tnext]'); assert.strictEqual(await ev((j) => TT.ui.ses.ans[j], nums), '7'); await shot('1-jrmaths', false); await fill(70); await finish(); assert.strictEqual(await ev(() => TT.ui.view), 'testdone');
  await open('bucks.1'); await shot('2-bucks1', false); await fill(80); await finish(); assert(/Paper 2/.test(await p.locator('.banner.blue').first().textContent()));
  await open('bucks.2'); await click('[data-a=tgo][data-j="30"]'); await shot('3-bucks2', false); await fill(60); await finish(); await shot('4-bucksdone', false); assert(/Both papers together/.test(await p.locator('.banner.blue').first().textContent()));
  // adaptive with timed sections: run out of time in the first
  await open('short.online'); for (let i = 0; i < 3; i++) { await click('.opts .opt'); await click('[data-a=tconfirm]'); }
  assert.strictEqual(await ev(() => TT.ui.ses.sec), 0); await ev(() => { TT.ui.ses.secEnd = Date.now() - 10; }); await p.waitForTimeout(1300);
  let st = await ev(() => ({ sec: TT.ui.ses.sec, i: TT.ui.ses.i, n: TT.ui.ses.items.length, total: TT.ui.ses.total, name: TT.ui.ses.items[TT.ui.ses.i].sec })); assert.deepStrictEqual(st, { sec: 1, i: 3, n: 4, total: 29, name: 'Non-verbal reasoning' }); await shot('5-section', false);
  for (let i = 0; i < 40 && await ev(() => TT.ui.view === 'test'); i++) { await click('.opts .opt'); await click('[data-a=tconfirm]'); } assert.strictEqual(await ev(() => TT.ui.view), 'testdone'); assert.strictEqual(await ev(() => TT.ui.result.res.max), 29);
  // reading passages first, then adaptive
  await open('iseb.english'); st = await ev(() => ({ pre: TT.ui.ses.pre, total: TT.ui.ses.total, p: !!TT.ui.ses.items[0].q.passage })); assert(st.p && st.pre >= 8); await shot('6-iseb', false);
  for (let i = 0; i < 60 && await ev(() => TT.ui.view === 'test'); i++) { await click('.opts .opt'); await click('[data-a=tconfirm]'); } st = await ev(() => TT.ui.result.res); assert(st.max >= 36, 'only ' + st.max); console.log('ISEB English', JSON.stringify(st.by));
  // written comprehension and marking
  await open('jr.comp'); await shot('7-written'); await click('[data-a=writtendone]'); if (await ev(() => TT.ui.view === 'pin')) for (const d of '1234') await click(`.keypad [data-v="${d}"]`);
  assert.strictEqual(await ev(() => TT.ui.view), 'writtenmark'); const n = await p.locator('.wmk').count(); for (let i = 0; i < n; i++) await click(`[data-a=wmset][data-k="${i}"][data-m="${i % 3}"]`); await shot('8-marking'); await click('[data-a=wmsave]'); st = await ev(() => TT.store.prog(TT.ui.childId).tests.slice(-1)[0]); assert.strictEqual(st.max, n * 2); console.log('written', st.score + '/' + st.max);
  // spelling paper shows only where there is sound
  console.log('spelling paper offered:', await p.locator('[data-a=testintro][data-id="jr.spelling"]').count(), 'sound:', await ev(() => 'speechSynthesis' in window));
  console.log(errors.length ? 'ERRORS ' + errors.join(' | ') : 'ok   practice papers, no page errors'); await b.close(); process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message.slice(0, 500)); process.exit(1); });
