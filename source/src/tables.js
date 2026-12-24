/* tables.js — the times tables trainer: remembers every fact on its own (7 × 8 and 8 × 7 are one fact),
   brings weak ones back sooner, and only counts a fact as known when it is right and quick. No screen code here. */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, E = TT.engine, DAY = 864e5;
  const T = (TT.tables = {});

  // the order schools teach them: 2, 10, 5 (Year 2), 3, 4, 8 (Year 3), then the rest (Year 4)
  T.STAGES = [[2, 10, 5], [3, 4, 8], [11, 6, 9, 12, 7]];
  T.NUMS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const MULT = [2, 10, 5, 3, 4, 11, 9, 6, 8, 7, 12];
  T.key = (a, b) => (a <= b ? a + 'x' + b : b + 'x' + a);
  T.FACTS = []; // in teaching order
  { const have = new Set(); for (const stage of T.STAGES) for (const m of MULT) for (const t of stage) { const k = T.key(t, m); if (!have.has(k)) { have.add(k); T.FACTS.push({ k, a: Math.min(t, m), b: Math.max(t, m), t }); } } }
  T.byKey = Object.fromEntries(T.FACTS.map((f) => [f.k, f]));

  /* rec = { b: box 0-5, n: times asked, ok, t: last asked, due, sp: last speeds in ms, m: when it was first known } */
  const WAIT = [0, 1, 2, 4, 9, 21]; // days until a fact comes back, by box
  T.KNOWN = 3;
  T.limit = (year) => (year <= 2 ? 8 : year === 3 ? 7 : 6); // seconds that count as quick (the Year 4 check allows 6)
  T.rec = (prog, k) => (prog.tt || {})[k];
  T.known = (rec) => !!rec && rec.b >= T.KNOWN;
  T.state = (rec) => (!rec || !rec.n ? 'new' : rec.b >= T.KNOWN ? 'known' : rec.slow ? 'slow' : rec.b >= 1 ? 'nearly' : 'learning');

  /* how = { ok, ms, year, light } ; light = it came up somewhere else in the app, so it only nudges the box */
  T.answer = function (prog, a, b, how, now) {
    now = now || Date.now();
    if (!T.byKey[T.key(a, b)]) return null;
    prog.tt = prog.tt || {};
    const k = T.key(a, b), r = prog.tt[k] || (prog.tt[k] = { b: 0, n: 0, ok: 0, t: 0, due: 0, sp: [] });
    const first = !r.n, was = r.b, quick = how.ok && (how.ms == null ? how.quick !== false : how.ms <= T.limit(how.year == null ? 4 : how.year) * 1000);
    r.n++; r.t = now;
    if (how.ok) { r.ok++; if (how.ms) r.sp = (r.sp || []).concat(Math.min(Math.round(how.ms), 60000)).slice(-4); }
    if (how.ok && quick) {
      r.slow = 0;
      // already knew it: straight to "known"; otherwise one step up, at most once a day once it has left box 1
      if (first && !how.light) r.b = T.KNOWN;
      else if (r.b < 1 || now - (r.up || 0) > DAY / 2) { r.b = Math.min(5, r.b + 1); }
      if (r.b !== was) r.up = now;
      r.due = Math.max(r.due > now && how.light ? r.due : 0, now + WAIT[r.b] * DAY - DAY / 4);
    } else if (how.ok) { r.slow = 1; r.b = Math.max(1, Math.min(r.b, 2)); r.due = now + DAY * 0.75; }
    else { r.slow = 0; r.b = how.light ? Math.max(0, r.b - 1) : Math.max(0, Math.min(r.b - 2, 1)); r.due = now; }
    if (r.b >= T.KNOWN && !r.m) r.m = now;
    return { k, first, quick, up: r.b > was, known: r.b >= T.KNOWN && was < T.KNOWN, lost: r.b < T.KNOWN && was >= T.KNOWN };
  };
  /* times tables met in everyday practice and in tests count too */
  T.fromQuestion = function (prog, q, how, now) {
    const m = String((q && (q.big || q.prompt)) || '').match(/^(\d+) ([×÷]) (\d+) = □$/);
    if (!m) return null;
    const x = Number(m[1]), y = Number(m[3]), a = m[2] === '×' ? x : x / y;
    return T.answer(prog, a, y, how, now);
  };

  T.summary = function (prog, now) {
    now = now || Date.now();
    const s = { total: T.FACTS.length, known: 0, learning: 0, slow: 0, fresh: 0, due: 0, weak: [], slowList: [], tables: {} };
    for (const t of T.NUMS) s.tables[t] = { known: 0, total: T.NUMS.length };
    for (const f of T.FACTS) {
      const r = T.rec(prog, f.k), st = T.state(r);
      if (st === 'known') { s.known++; for (const t of new Set([f.a, f.b])) s.tables[t].known++; } else if (st === 'new') s.fresh++; else { s.learning++; if (st === 'slow') { s.slow++; s.slowList.push(f); } else s.weak.push(f); }
      if (r && r.n && r.due <= now) s.due++;
    }
    return s;
  };
  /* when every fact in a table skill is known, the matching skill in everyday practice is mastered too */
  const GROUPS = { 'm.md.t2510': [2, 5, 10], 'm.md.t348': [3, 4, 8], 'm.md.all': T.NUMS };
  T.creditSkills = function (prog, now) {
    now = now || Date.now(); const out = [];
    for (const id in GROUPS) {
      const rec = prog.sk[id]; if (!TT.skillById[id] || E.isM(rec)) continue;
      if (!T.FACTS.every((f) => !(GROUPS[id].includes(f.a) || GROUPS[id].includes(f.b)) || T.known(T.rec(prog, f.k)))) continue;
      prog.sk[id] = Object.assign(rec || { n: 0, h: [], ss: 0, ls: null, ok: 0 }, { s: 'M', m: now, t: now, rv: 1, due: now + 7 * DAY, miss: 0, pl: false, strug: 0, slow: 0 });
      E.log(prog, 'up', id, null, now); out.push(id);
    }
    return out;
  };

  /* a short round: weak and due facts, with up to three facts that are being learnt */
  T.start = (o) => Object.assign({ n: 0, max: 20, done: {}, again: [], fresh: [], last: null, table: 0 }, o);
  T.next = function (s, prog, r, now) {
    now = now || Date.now();
    if (s.n >= s.max && !(s.again.length && s.n < s.max + 4)) return null;
    const pool = T.FACTS.filter((f) => !s.table || f.a === s.table || f.b === s.table), rec = (f) => T.rec(prog, f.k), free = (f) => !s.done[f.k] && f.k !== s.last;
    let f = null, why = '';
    const i = s.again.findIndex((x) => x.at <= s.n && x.k !== s.last);
    if (i >= 0) { f = T.byKey[s.again[i].k]; s.again.splice(i, 1); why = 'again'; }
    if (!f && s.n >= s.max) return null;
    const due = pool.filter((x) => rec(x) && rec(x).n && rec(x).due <= now && free(x)).sort((x, y) => rec(x).b - rec(y).b || rec(x).due - rec(y).due);
    const fresh = s.fresh.length < 3 ? pool.filter((x) => (!rec(x) || !rec(x).n) && free(x)) : [];
    if (!f && fresh.length && (s.n % 3 === 0 || !due.length)) { f = fresh[0]; why = 'new'; }
    if (!f && due.length) { f = due[r.int(0, Math.min(2, due.length - 1))]; why = 'due'; }
    if (!f && fresh.length) { f = fresh[0]; why = 'new'; }
    if (!f) { // nothing waiting: keep going with the least sure ones, then any
      const met = pool.filter((x) => rec(x) && rec(x).n && x.k !== s.last), left = met.filter(free);
      const l = (left.length ? left : met).sort((x, y) => (s.done[x.k] || 0) - (s.done[y.k] || 0) || rec(x).b - rec(y).b); if (!l.length) return null;
      f = l[r.int(0, Math.min(3, l.length - 1))]; why = 'extra';
    }
    s.last = f.k; s.n++; s.done[f.k] = (s.done[f.k] || 0) + 1;
    const flip = r.chance(0.5), a = flip ? f.b : f.a, b = flip ? f.a : f.b, kn = T.known(rec(f));
    const form = kn && why !== 'again' ? r.pick(['x', 'x', 'd', 'g']) : 'x';
    return { k: f.k, a, b, why, form, answer: form === 'x' ? a * b : b, text: form === 'd' ? `${a * b} ÷ ${a} = □` : form === 'g' ? `${a} × □ = ${a * b}` : `${a} × ${b} = □` };
  };
  /* call after each answer; ok = right first time */
  T.result = function (s, prog, q, ok, ms, year, now) {
    const before = T.rec(prog, q.k), firstEver = !before || !before.n;
    const res = T.answer(prog, q.a, q.b, { ok, ms, year }, now);
    if (firstEver && !(ok && res.quick) && !s.fresh.includes(q.k)) s.fresh.push(q.k);
    // a miss, or a fact being learnt, comes round again soon in the same round
    if (!ok) s.again.push({ k: q.k, at: s.n + 2 }, { k: q.k, at: s.n + 6 });
    else if (!res.quick && q.why !== 'again') s.again.push({ k: q.k, at: s.n + 4 });
    if (s.again.length > 8) s.again = s.again.slice(0, 8);
    return res;
  };

  /* the times tables check: 25 questions, more of the 6, 7, 8, 9 and 12 times tables, no fact asked twice */
  T.check = function (r) {
    const LIM = { 2: [0, 2], 3: [1, 3], 4: [1, 3], 5: [1, 3], 6: [2, 4], 7: [2, 4], 8: [2, 4], 9: [2, 4], 10: [0, 2], 11: [1, 3], 12: [2, 4] };
    for (let g = 0; g < 200; g++) {
      const n = Object.fromEntries(T.NUMS.map((t) => [t, LIM[t][0]])); let sum = Object.values(n).reduce((a, b) => a + b, 0);
      while (sum < 25) { const t = r.pick(T.NUMS); if (n[t] < LIM[t][1]) { n[t]++; sum++; } }
      const seen = new Set(), out = [];
      for (const t of r.shuffle(T.NUMS)) for (let i = 0, tries = 0; i < n[t] && tries < 80; tries++) { const m = r.int(2, 12), k = T.key(t, m); if (!seen.has(k)) { seen.add(k); out.push([t, m]); i++; } }
      if (out.length === 25) return r.shuffle(out);
    }
    return r.shuffle(T.FACTS).slice(0, 25).map((f) => [f.a, f.b]);
  };
})();
