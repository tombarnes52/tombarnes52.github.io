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
// adaptive tests: enough different questions at every level, all multiple choice
for (const t of TT.TESTS.filter((x) => x.sections)) for (let k = 0; k < 6; k++) {
  const r = TT.R(TT.mulberry(k + 40)), used = new Set(), prog = E.newProgress(), seen = new Set(), sk = {}; let lvl = 4 + (k % 3), n = 0, rep = 0;
  t.sections.forEach((sec, i) => { for (let q = 0; q < sec[2]; q++) { const it = TT.adaptiveNext(r, t, i, lvl, prog, used); if (!it) { bad++; console.log('FAIL', t.id, 'ran out'); return; } n++; if (it.q.type !== 'choice' || it.q.options.length < 2) { bad++; console.log('FAIL', t.id, it.skillId, 'not multiple choice'); } const s = E.sig(it.skillId, it.q.src || it.q); if (seen.has(s)) rep++; seen.add(s); sk[it.skillId] = (sk[it.skillId] || 0) + 1; lvl = Math.max(3, Math.min(6, lvl + (r.f() < 0.6 ? 1 : -1))); } });
  if (rep > 1) { bad++; console.log('FAIL', t.id, 'repeats', rep, 'of', n); }
  if (Math.max(...Object.values(sk)) > Math.max(5, n / 4)) { bad++; console.log('FAIL', t.id, 'leans on one kind of question', JSON.stringify(sk)); }
}
// number questions turned into multiple choice: right answer present once, options all different
{ const r = TT.R(TT.mulberry(77)); let n = 0; for (const s of TT.skills.filter((x) => x.subj === 'maths' && x.y >= 3)) for (let i = 0; i < 60; i++) { const q = s.gen(r, { year: 5 }); if (!q || q.type !== 'number') continue; const m = TT.toMC(r, q); if (!m) continue; n++; const right = m.options.find((o) => o.k === m.answer).t, ts = m.options.map((o) => String(o.t)); if (String(right) !== String(TT.answerText(q)) || new Set(ts).size !== ts.length || ts.some((x) => /NaN|undefined|\d\.\d{4}/.test(x))) { bad++; console.log('FAIL toMC', s.id, q.prompt, ts.join(' / ')); } }
  console.log(`ok   ${n} maths questions turned into multiple choice`); }
// written comprehension papers
for (let k = 0; k < 40; k++) { const w = TT.writtenPaper(TT.R(TT.mulberry(k)), TT.testById['jr.comp'], 2 + (k % 4), E.newProgress()); if (w.length !== 2 || w.some((x) => x.qs.length < 3 || x.qs.some((q) => !q.a))) { bad++; console.log('FAIL written paper', w.map((x) => x.passage.title + ' ' + x.qs.length)); } }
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
