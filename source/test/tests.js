// Practice tests: every paper builds, fits what it says, avoids repeats, and what is missed comes back in practice
const assert = require('assert');
const TT = require('./load')(); const E = TT.engine, DAY = 864e5, t0 = Date.parse('2026-12-28T16:00');
let bad = 0;
for (const t of TT.TESTS.filter((x) => x.build)) for (let k = 0; k < 25; k++) {
  const year = t.minY + (k % (t.maxY - t.minY + 1)), child = { id: 'x', year, yearSetAt: t0, settings: {} }, prog = E.newProgress(), r = TT.R(TT.mulberry(k + 1));
  const its = t.build(r, { year, prog, child }), sigs = new Set(its.map((it) => E.sig(it.skillId, it.q) + '|' + it.q.prompt));
  if (t.count && its.length !== t.count) { bad++; console.log('FAIL', t.id, 'has', its.length, 'not', t.count); }
  if (its.length < 10) { bad++; console.log('FAIL', t.id, 'only', its.length); }
  if (sigs.size !== its.length) { bad++; console.log('FAIL', t.id, 'repeats a question', its.length - sigs.size); }
  if (its.some((x) => !TT.skillById[x.skillId] || !x.q)) { bad++; console.log('FAIL', t.id, 'unknown skill'); }
}
console.log(bad ? bad + ' problems' : `ok   ${TT.TESTS.filter((x) => x.build).length} papers build at every year they are offered`);
// two papers running do not share questions or the passage
{ const child = { id: 'x', year: 3, yearSetAt: t0, settings: {} }, prog = E.newProgress(), r = TT.R(TT.mulberry(4)); let same = 0; const seen = new Set();
  for (let k = 0; k < 4; k++) for (const it of TT.testById['eight.english'].build(r, { year: 3, prog, child })) { const s = E.sig(it.skillId, it.q); if (k && seen.has(s) && !it.q.passage) same++; E.seen(prog, it); seen.add(s); }
  console.log(`ok   four 8+ English papers in a row: ${same} repeated questions`); assert(same <= 2); }
// missed skills come back until right twice
{ const child = { id: 'x', year: 3, yearSetAt: t0, settings: { typing: true } }, prog = E.newProgress(), r = TT.R(TT.mulberry(9));
  for (const s of E.enabledSubjects(child, t0)) for (const st of E.strandsCached(s)) E.placeStrand(prog, s, st, E.probeIndex(st, 3), t0);
  const res = [['m.as.column3', false, true], ['g.y3.aan', false, true], ['vr.alpha3', true, true], ['m.fr.equiv', false, false], ['m.st.mean', false, true]].map(([skillId, ok, answered]) => ({ skillId, ok, answered }));
  const out = E.applyTest(prog, child, 'eight.maths', res, 'T1', t0);
  assert.strictEqual(out.focus.slice().sort().join(), 'g.y3.aan,m.as.column3'); assert.strictEqual(out.later.join(), 'm.st.mean'); assert(!prog.sk['m.fr.equiv'] || prog.sk['m.fr.equiv'].pl);
  let days = 0, asked = 0;
  while (E.focusList(prog, t0 + days * DAY).length && days < 10) { days++; const now = t0 + days * DAY, ses = E.buildSession(child, prog, { r, now }); const f = ses.items.filter((x) => x.mode === 'focus'); asked += f.length; assert(f.length <= 4); ses.items.forEach((it, i) => E.answer(prog, it, it.mode === 'focus' && days === 1 ? 0 : 1, 's' + days, now + i, 4000, 0)); }
  assert.strictEqual(days, 3); assert.strictEqual(asked, 6);
  const m = E.mergeProgress(prog, Object.assign(E.newProgress(), { focus: [{ id: 'm.as.column3', t: t0, u: t0, ok: 0, miss: 1 }] })); assert.strictEqual(E.focusList(m, t0 + 4 * DAY).length, 0);
  console.log('ok   missed skills come back until right twice; blank and not-yet-taught ones do not'); }
if (bad) process.exit(1);
console.log('all practice test checks passed');
