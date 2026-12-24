// The times tables trainer: facts, spacing, a simulated child, the Year 4 style check, and syncing
const assert = require('assert');
const TT = require('./load')(); const T = TT.tables, E = TT.engine, DAY = 864e5, t0 = Date.parse('2026-12-28T16:00');
assert.strictEqual(T.FACTS.length, 66); assert.strictEqual(new Set(T.FACTS.map((f) => f.k)).size, 66); assert.strictEqual(T.key(8, 7), '7x8');
// a child who knows some tables already: those are recognised fast; the rest are learnt a few at a time
function child(name, knows, learnRate, year, days) {
  const prog = E.newProgress(), r = TT.R(TT.mulberry(7)), skill = {}; let q = 0, maxNew = 0, form = 0, log = [];
  for (const f of T.FACTS) skill[f.k] = knows(f) ? 0.98 : 0.1;
  for (let d = 0; d < days; d++) {
    let now = t0 + d * DAY; const s = T.start({ table: 0 }); let x, prev = null, n = 0;
    while ((x = T.next(s, prog, r, now))) {
      assert(x.k !== prev, 'same fact twice running'); prev = x.k; n++; q++; if (x.form !== 'x') form++;
      const v = Function('return ' + x.text.replace(/ = .*/, '').replace('×', '*').replace('÷', '/').replace('□', x.answer))(); // check the sum itself
      if (x.form === 'g') assert.strictEqual(v, Number(x.text.split('= ')[1])); else assert.strictEqual(v, x.answer);
      const ok = r.f() < skill[x.k], ms = skill[x.k] > 0.8 ? 3000 + r.f() * 2000 : 6000 + r.f() * 5000;
      T.result(s, prog, x, ok, ms, year, (now += 8000));
      skill[x.k] = Math.min(0.98, skill[x.k] + learnRate * (1 - skill[x.k])); // seeing it helps
    }
    assert(n <= 24 && n >= 15, 'round length ' + n); maxNew = Math.max(maxNew, s.fresh.length);
    if (d % 7 === 6 || d === 0) log.push(T.summary(prog, now).known);
  }
  assert(maxNew <= 3); console.log(`     ${name}: known facts after day 1, then each week: ${log.join(', ')} of 66 (${Math.round(q / days)} questions a day)`);
  return { prog, log };
}
const a = child('Year 3, knows 2, 5 and 10', (f) => [2, 5, 10].some((t) => f.a === t || f.b === t), 0.22, 3, 42);
assert(a.log[1] >= 25 && a.log[a.log.length - 1] >= 50);
const b = child('Year 2, starting out', () => false, 0.15, 2, 42); assert(b.log[b.log.length - 1] >= 15);
const c = child('Year 4, knows them all', () => true, 0.2, 4, 21); assert(c.log[c.log.length - 1] >= 60);
console.log('ok   facts already known are recognised, new ones come at most three at a time');
assert(T.creditSkills(c.prog, t0 + 30 * DAY).length >= (T.summary(c.prog, t0).known === 66 ? 1 : 0));
// right but slow is not known; a miss drops it and brings it straight back
let p = E.newProgress(); T.answer(p, 7, 8, { ok: true, ms: 15000, year: 4 }, t0); assert.strictEqual(T.state(p.tt['7x8']), 'slow');
T.answer(p, 6, 7, { ok: true, ms: 2000, year: 4 }, t0); assert(T.known(p.tt['6x7'])); T.answer(p, 7, 6, { ok: false, ms: 2000, year: 4 }, t0 + DAY); assert(!T.known(p.tt['6x7']) && p.tt['6x7'].due <= t0 + DAY);
// everyday practice counts too
T.fromQuestion(p, { big: '36 ÷ 4 = □' }, { ok: true, ms: 3000, light: true }, t0); assert.strictEqual(p.tt['4x9'].n, 1); assert.strictEqual(T.fromQuestion(p, { big: '36 ÷ 5 = □' }, { ok: true }, t0), null); assert.strictEqual(T.fromQuestion(p, { big: '23 × 4 = □' }, { ok: true }, t0), null);
console.log('ok   slow answers, misses and everyday practice are handled');
for (let i = 0; i < 300; i++) { const l = T.check(TT.R(TT.mulberry(i))); assert.strictEqual(l.length, 25); assert.strictEqual(new Set(l.map(([x, y]) => T.key(x, y))).size, 25); assert(l.every(([x, y]) => x >= 2 && x <= 12 && y >= 2 && y <= 12)); }
console.log('ok   the times tables check always has 25 different facts');
const x = E.newProgress(), y = E.newProgress(); T.answer(x, 3, 4, { ok: true, ms: 2000 }, t0); T.answer(y, 3, 4, { ok: false }, t0 + 5); T.answer(y, 9, 9, { ok: true, ms: 900 }, t0);
const m = E.mergeProgress(x, y); assert.strictEqual(m.tt['3x4'].b, 0); assert(m.tt['9x9']); assert.strictEqual(JSON.stringify(E.mergeProgress(y, x).tt['3x4']), JSON.stringify(m.tt['3x4']));
console.log('ok   syncing keeps the latest answer for each fact\nall times tables tests passed');
