// Levels: one struggle steps back one skill only, and a right answer after that never drops a child further
const assert = require('assert');
const TT = require('./load')(); const E = TT.engine, DAY = 864e5;
const st = E.strandsCached('maths')[0], [a, b, c] = st.skills.slice(2, 5).map((s) => s.id), t0 = Date.parse('2026-12-01T16:00');
let p = E.newProgress(); E.placeStrand(p, 'maths', st, 4, t0);
let ev; for (let i = 0; i < 6; i++) ev = E.record(p, c, 0, 's1', t0 + i);
assert.strictEqual(ev.stepBack, b); assert.strictEqual(p.sk[b].s, 'L'); assert.strictEqual(p.sk[a].s, 'M');
for (let i = 0; i < 5; i++) { ev = E.record(p, b, i ? 1 : 0, 's2', t0 + DAY + i); assert(!ev.stepBack && !ev.struggle, 'stepped back again too soon'); }
assert.strictEqual(p.sk[a].s, 'M'); console.log('ok   one struggle steps back one skill, not more');
// simulated children end up near their real level, in every subject
for (const [year, ab] of [[1, 1], [2, 2], [3, 3], [5, 5]]) {
  let low = 0, tot = 0;
  for (let k = 0; k < 6; k++) {
    const child = { id: 'x', year, yearSetAt: t0, settings: { typing: year >= 3 } }, prog = E.newProgress(), r = TT.R(TT.mulberry(50 + k));
    for (let d = 0; d < 35; d++) { const now = t0 + d * DAY; E.buildSession(child, prog, { r, now }).items.forEach((it, i) => { const y = TT.skillById[it.skillId].y, pr = Math.max(0.1, Math.min(0.97, 0.85 - 0.35 * (y - ab))); E.answer(prog, it, r.f() < pr ? 1 : r.f() < 0.5 ? 0.5 : 0, 's' + d, now + i * 3e4, 4000, 0); }); }
    for (const s of E.enabledSubjects(child, t0)) { tot++; if (E.subjectLevel(prog, s, year) < year) low++; }
  }
  console.log(`     Year ${year}: ${tot - low} of ${tot} subject levels at or above the child's real year`); assert(low / tot <= 0.2, 'levels slide down');
}
// the one-time repair
p = E.newProgress(); delete p.fx; E.placeStrand(p, 'maths', st, 4, t0);
Object.assign(p.sk[b], { s: 'L', h: [1] }); Object.assign(p.sk[a], { s: 'L', h: [] }); p.sk[c] = { n: 9, s: 'L', h: [0, 0, 0, 0, 0, 0], t: t0 };
p.ev = [{ id: '1', t: t0 + 1, k: 'back', s: b, from: c }, { id: '2', t: t0 + 2, k: 'back', s: a, from: b }];
assert.strictEqual(E.repair(p, t0 + 9), 1); assert.strictEqual(p.sk[a].s, 'M'); assert.strictEqual(p.sk[b].s, 'L'); assert.strictEqual(E.repair(p), 0);
console.log('ok   wrongly lowered levels are put back once, real step-backs are kept\nall level tests passed');
