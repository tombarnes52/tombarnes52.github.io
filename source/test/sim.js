// Simulates daily practice for several weeks to check adaptation, check-ins, fluency and reports
const TT = require('./load')(['core.js', 'engine.js', 'maths.js', 'phonics.js', 'spelling.js', 'grammar.js', 'reading.js', 'reasoning.js', 'tests.js', 'weekly.js']);
const E = TT.engine, DAY = 864e5;
function run(name, year, ability, speedMs, days) {
  const start = new Date('2026-12-01T16:00:00').getTime();
  const child = { id: name, name, year, yearSetAt: start, settings: { autoRead: year <= 1, typing: year >= 3 } };
  const prog = E.newProgress();
  const r = TT.R(TT.mulberry(name.length * 99));
  const stats = { sessions: 0, q: 0, adaptUp: 0, adaptDown: 0, checks: 0, jumps: 0, slowFlags: 0 };
  for (let d = 0; d < days; d++) {
    const now = start + d * DAY;
    const ses = E.buildSession(child, prog, { r, now, ctx: { noAudio: false, typing: child.settings.typing } });
    const s = { id: 's' + d, items: ses.items, i: 0, log: [] };
    const ctx = { year: TT.childYear(child, now), child };
    stats.checks += s.items.filter((x) => x.mode === 'check').length;
    for (s.i = 0; s.i < s.items.length; s.i++) {
      const it = s.items[s.i], sk = TT.skillById[it.skillId];
      // probability right depends on skill year vs ability (ability = year the child is really at)
      const p = Math.max(0.1, Math.min(0.97, 0.85 - 0.35 * (sk.y - ability)));
      const score = r.f() < p ? 1 : r.f() < 0.5 ? 0.5 : 0;
      const ms = speedMs * (0.7 + r.f() * 0.6);
      const ev = E.answer(prog, it, score, s.id, now + s.i * 30000, ms, 0);
      if (ev.jumped) stats.jumps++;
      if (ev.slow) stats.slowFlags++;
      s.log.push({ skillId: it.skillId, score, ms });
      const ad = E.adapt(s, prog, r, ctx);
      if (ad === 'up') stats.adaptUp++; else if (ad === 'down') stats.adaptDown++;
      stats.q++;
    }
    prog.sessions.push({ id: s.id, d: E.dayKey(now), t: now, u: now, ms: 600000, n: s.items.length, c: s.log.filter((x) => x.score >= 1).length, st: 5 });
    E.snapshot(prog, child, now);
    stats.sessions++;
  }
  const end = start + days * DAY;
  const rep = E.report(prog, child, 7, end);
  const lv = {}; for (const subj of E.enabledSubjects(child, end)) lv[subj] = E.subjectLevel(prog, subj, year);
  console.log(`\n${name} (Year ${year}, really at Year ${ability}, ~${speedMs / 1000}s per answer), ${days} days`);
  console.log(' ', JSON.stringify(stats));
  console.log('  working levels', JSON.stringify(lv));
  console.log('  mastered', Object.values(prog.sk).filter((x) => x.s === 'M' && !x.pl).length, 'placed', Object.values(prog.sk).filter((x) => x.pl).length, 'events', JSON.stringify(prog.ev.reduce((a, e) => ((a[e.k] = (a[e.k] || 0) + 1), a), {})));
  console.log('  report: days', rep.days, 'q', rep.q, 'acc', Math.round((100 * rep.c) / rep.q) + '%', 'ups', rep.ups.length, 'jumps', rep.jumps.length, 'nearly', rep.nearly.length, 'slow', rep.slow.map((x) => x.s.id + ' ' + Math.round(x.med) + 'ms').join(', '), 'hard', rep.hard.length);
  console.log('  trend', JSON.stringify(rep.trend));
  console.log('  weekly', E.weekly(prog, 6, end).map((w) => `${w.label}: ${w.ups} up, ${w.acc == null ? '-' : Math.round(w.acc * 100) + '%'}`).join(' | '));
  const tt = prog.sk['m.md.t348'] || prog.sk['m.md.t2510']; if (tt) console.log('  times tables rec', JSON.stringify({ s: tt.s, n: tt.n, sp: tt.sp, slow: !!tt.slow }));
  const merged = E.mergeProgress(prog, JSON.parse(JSON.stringify(prog)));
  console.log('  merge keeps ev/snap/ck', merged.ev.length === prog.ev.length, merged.snap.length === prog.snap.length, JSON.stringify(merged.ck) === JSON.stringify(prog.ck));
}
run('Ahead', 3, 4, 4000, 42);   // Year 3 child working above year, quick
run('AtLevel', 1, 1, 9000, 42);   // Year 1 child at year, slower with number facts
run('Struggler', 3, 2, 7000, 28); // behind
