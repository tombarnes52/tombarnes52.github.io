/* engine.js — skills registry, levelling, sessions, placement */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT;

  TT.SUBJECTS = [
    { id: 'maths', name: 'Maths', short: 'Maths', on: (y) => true },
    { id: 'phonics', name: 'Phonics', short: 'Phonics', on: (y) => y <= 2 },
    { id: 'spelling', name: 'Spelling', short: 'Spelling', on: (y) => y >= 1 },
    { id: 'grammar', name: 'Grammar and punctuation', short: 'Grammar', on: (y) => y >= 1 },
    { id: 'reading', name: 'Reading and words', short: 'Reading', on: (y) => true },
    { id: 'reasoning', name: 'Reasoning', short: 'Reasoning', on: (y) => y >= 3 },
  ];
  TT.subjectById = Object.fromEntries(TT.SUBJECTS.map((s) => [s.id, s]));

  TT.skills = [];
  TT.skillById = {};
  TT.skill = function (d) {
    if (TT.skillById[d.id]) throw new Error('duplicate skill ' + d.id);
    d.order = TT.skills.length;
    TT.skills.push(d);
    TT.skillById[d.id] = d;
    return d;
  };

  const E = (TT.engine = {});
  const DAY = 86400000;
  const REVIEW = [1, 3, 7, 16, 35, 70].map((d) => d * DAY);

  E.strands = function (subj) {
    const map = new Map();
    for (const s of TT.skills) if (s.subj === subj) { if (!map.has(s.strand)) map.set(s.strand, []); map.get(s.strand).push(s); }
    return [...map.entries()].map(([name, list]) => ({ name, skills: list.slice().sort((a, b) => a.y - b.y || a.order - b.order) }));
  };
  E._strandCache = {};
  E.strandsCached = function (subj) { return E._strandCache[subj] || (E._strandCache[subj] = E.strands(subj)); };
  E.strandOf = function (skill) { return E.strandsCached(skill.subj).find((s) => s.name === skill.strand); };

  TT.childYear = function (child, now) {
    now = now || Date.now();
    let y = child.year;
    const set = new Date(child.yearSetAt || now);
    let next = new Date(set.getMonth() >= 8 ? set.getFullYear() + 1 : set.getFullYear(), 8, 1);
    while (next.getTime() <= now) { y++; next = new Date(next.getFullYear() + 1, 8, 1); }
    return Math.min(y, 6);
  };

  E.newProgress = () => ({ sk: {}, sessions: [], tests: [], writing: [], plS: {}, ev: [], snap: [], ck: {}, v: 1, fx: 1 });
  E.rec = (prog, id) => prog.sk[id];
  E.isM = (rec) => !!rec && rec.s === 'M';

  E.frontier = function (prog, strand) {
    for (let i = 0; i < strand.skills.length; i++) if (!E.isM(prog.sk[strand.skills[i].id])) return { skill: strand.skills[i], idx: i };
    return null;
  };
  E.strandLevel = function (prog, strand) {
    const f = E.frontier(prog, strand);
    return f ? f.skill.y : strand.skills[strand.skills.length - 1].y + 1;
  };
  E.subjectLevel = function (prog, subj, year) {
    const ss = E.strandsCached(subj);
    if (!ss.length) return null;
    const lv = ss.map((s) => Math.min(E.strandLevel(prog, s), 7));
    lv.sort((a, b) => a - b);
    return lv[Math.floor((lv.length - 1) / 2)];
  };
  E.subjectStats = function (prog, subj) {
    const list = TT.skills.filter((s) => s.subj === subj);
    const m = list.filter((s) => E.isM(prog.sk[s.id])).length;
    return { total: list.length, mastered: m };
  };

  E.enabledSubjects = function (child, now) {
    const y = TT.childYear(child, now);
    const st = (child.settings && child.settings.subjects) || {};
    return TT.SUBJECTS.filter((s) => (st[s.id] != null ? st[s.id] : s.on(y))).map((s) => s.id);
  };

  E.weights = function (y) {
    if (y <= 0) return { maths: 0.45, phonics: 0.4, reading: 0.15, spelling: 0.05, grammar: 0.05, reasoning: 0.1 };
    if (y <= 1) return { maths: 0.4, phonics: 0.3, spelling: 0.15, reading: 0.1, grammar: 0.08, reasoning: 0.1 };
    if (y <= 2) return { maths: 0.38, phonics: 0.15, spelling: 0.17, reading: 0.14, grammar: 0.12, reasoning: 0.12 };
    return { maths: 0.35, spelling: 0.15, grammar: 0.14, reading: 0.16, reasoning: 0.2, phonics: 0.05 };
  };

  /* record an answer; returns events */
  /* number facts must be quick as well as right before they count as mastered (seconds per answer) */
  E.FLUENT = { 'm.as.bonds10': 6, 'm.as.within20': 8, 'm.as.bonds20': 8, 'm.md.dblhalf': 6, 'm.md.t2510': 6, 'm.md.d2510': 8, 'm.md.t348': 6, 'm.md.d348': 8, 'm.md.all': 6, 'm.md.div12': 8 };
  E.median = (a) => { if (!a || !a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  // true = quick enough, false = right but slow, null = not enough timed answers yet
  E.fluent = function (skillId, rec, allow) {
    const lim = E.FLUENT[skillId];
    if (!lim) return true;
    const sp = (rec.sp || []).slice(-5);
    if (sp.length < 3) return null;
    return E.median(sp) <= (lim + (allow || 0)) * 1000;
  };
  E.log = function (prog, k, skillId, x, now) {
    prog.ev = prog.ev || [];
    const t = now || Date.now();
    prog.ev.push(Object.assign({ id: t.toString(36) + Math.random().toString(36).slice(2, 6), t, u: t, k, s: skillId }, x || {}));
    if (prog.ev.length > 400) prog.ev = prog.ev.slice(-400);
  };
  E.record = function (prog, skillId, score, sid, now, mode, ms, allow) {
    now = now || Date.now();
    const sk = TT.skillById[skillId];
    let rec = prog.sk[skillId];
    if (!rec) rec = prog.sk[skillId] = { n: 0, h: [], s: 'L', ss: 0, ls: null, t: 0, ok: 0 };
    const ev = {};
    rec.n++; rec.t = now;
    if (score >= 1) rec.ok++;
    if (ms && score >= 1) rec.sp = (rec.sp || []).concat(Math.min(Math.round(ms), 60000)).slice(-6);
    if (rec.ls !== sid) { rec.ss++; rec.ls = sid; }
    rec.h.push(score);
    if (rec.h.length > 12) rec.h = rec.h.slice(-12);
    if (rec.s === 'M') {
      // review of a mastered skill
      if (score >= 1) { rec.rv = Math.min((rec.rv || 0) + 1, REVIEW.length - 1); rec.due = now + REVIEW[rec.rv]; rec.miss = 0; }
      else {
        rec.miss = (rec.miss || 0) + 1;
        rec.rv = Math.max((rec.rv || 0) - 1, 0);
        rec.due = now + DAY;
        if (rec.miss >= 2) { rec.s = 'L'; rec.h = rec.h.slice(-3); rec.miss = 0; rec.pl = false; ev.demoted = skillId; E.log(prog, 'down', skillId, null, now); }
      }
      return ev;
    }
    const h = rec.h;
    const last = h.slice(-10), sum = last.reduce((a, b) => a + b, 0);
    const fast = h.length >= 3 && h.length <= 5 && h.slice(-3).every((x) => x >= 1) && !rec.wasStruggle;
    if (fast || (sum >= 8 && rec.ss >= 2)) {
      const fl = E.fluent(skillId, rec, allow);
      if (fl === false) { if (!rec.slow) { rec.slow = now; E.log(prog, 'slow', skillId, null, now); ev.slow = skillId; } return ev; }
      if (fl === null) return ev;
      rec.s = 'M'; rec.m = now; rec.rv = 0; rec.due = now + 2 * DAY; rec.miss = 0; rec.pl = false; rec.strug = 0; rec.slow = 0;
      ev.mastered = skillId; ev.fast = fast;
      E.log(prog, 'up', skillId, null, now);
      return ev;
    }
    // struggling? step back one skill in the strand
    if (h.length >= 6) { // six answers since it was last stepped back or started, not six ever
      const l6 = h.slice(-6), mean = l6.reduce((a, b) => a + b, 0) / 6;
      if (mean < 0.45 && (!rec.strug || now - rec.strug > DAY / 2)) {
        rec.strug = now; rec.wasStruggle = true;
        const strand = sk && E.strandOf(sk);
        if (strand) {
          const i = strand.skills.findIndex((s) => s.id === skillId);
          if (i > 0) {
            const prev = strand.skills[i - 1];
            const pr = prog.sk[prev.id];
            if (E.isM(pr)) { pr.s = 'L'; pr.h = []; pr.pl = false; pr.t = now; ev.stepBack = prev.id; E.log(prog, 'back', prev.id, { from: skillId }, now); }
          }
        }
        ev.struggle = skillId;
        if (!ev.stepBack) E.log(prog, 'hard', skillId, null, now);
      }
    }
    return ev;
  };

  /* An older version could step a child back again after one right answer, so levels slid down.
     This undoes those extra steps once: a step back from a skill that had itself just been stepped back. */
  E.repair = function (prog, now) {
    if (prog.fx) return 0;
    prog.fx = 1; now = now || Date.now();
    const ev = (prog.ev || []).slice().sort((a, b) => a.t - b.t), open = {}, wrong = [];
    let n = 0;
    for (const e of ev) {
      const from = e.k === 'back' ? e.from : e.k === 'hard' ? e.s : null;
      if (from && open[from]) wrong.push(e);
      if (e.k === 'back' || e.k === 'down') open[e.s] = 1;
      if (e.k === 'up' || e.k === 'jump') delete open[e.s];
    }
    for (const e of wrong) {
      const f = prog.sk[e.k === 'back' ? e.from : e.s], p = prog.sk[e.s];
      if (f) { f.strug = 0; f.wasStruggle = false; }
      if (e.k === 'back' && p && p.s === 'L' && !ev.some((x) => x.k === 'up' && x.s === e.s && x.t > e.t)) { Object.assign(p, { s: 'M', rv: 0, miss: 0, strug: 0, due: now + DAY, t: now }); n++; }
      e.k = 'void'; e.u = now;
    }
    return n;
  };

  /* placement: put the frontier of a strand at index idx (earlier skills count as known) */
  E.placeStrand = function (prog, subj, strand, idx, now) {
    now = now || Date.now();
    strand.skills.forEach((s, i) => {
      if (i < idx && !E.isM(prog.sk[s.id])) {
        prog.sk[s.id] = Object.assign(prog.sk[s.id] || { n: 0, h: [], ss: 0, ls: null, t: now, ok: 0 }, { s: 'M', pl: true, slow: 0, m: now, rv: 0, due: now + 3 * DAY + Math.floor(Math.random() * 4) * DAY });
      }
    });
    prog.plS[subj + '|' + strand.name] = now;
  };
  E.probeIndex = function (strand, year) {
    let idx = strand.skills.findIndex((s) => s.y >= year);
    if (idx < 0) idx = strand.skills.length - 1;
    return idx;
  };
  E.applyPlacement = function (prog, item, correct, now) {
    const strand = E.strandsCached(item.subj).find((s) => s.name === item.strand);
    if (!strand) return;
    const idx = correct ? item.probeIdx : Math.max(0, item.probeIdx - 2);
    E.placeStrand(prog, item.subj, strand, idx, now);
  };

  E.gen = function (skill, r, ctx) {
    for (let tries = 0; tries < 4; tries++) {
      try {
        const q = skill.gen(r, ctx);
        if (q) return q;
      } catch (e) { if (typeof console !== 'undefined') console.warn('gen failed', skill.id, e); }
    }
    return null;
  };

  /* a short fingerprint of a question, so the same one isn't shown twice.
     Passages (question groups) are identified by their title. */
  const hash = (x) => { let h = 5381; x = String(x); for (let i = 0; i < x.length; i++) h = ((h * 33) ^ x.charCodeAt(i)) >>> 0; return h.toString(36); };
  E.sig = function (skillId, q) {
    if (Array.isArray(q)) q = q[0];
    if (q.passage) return hash('p|' + q.passage.title);
    const a = q.type === 'choice' ? q.options.find((o) => o.k === q.answer) || {} : q.type === 'order' ? { t: q.items.join() } : { t: q.answer != null ? q.answer : q.word };
    return hash([skillId, q.prompt, q.ph, q.big, q.sub, q.vis, a.t, a.h].join('|'));
  };
  /* a question the child has not had this session, and not lately either; when a skill has run out of
     new ones, the one seen longest ago. rec.q holds the last few fingerprints for each skill. */
  E.fresh = function (skill, r, ctx, prog, used) {
    const rec = prog && prog.sk[skill.id], recent = ((rec && rec.q) || []).concat(skill.passages && prog && prog.ps ? prog.ps.filter((x) => !((rec && rec.q) || []).includes(x)) : []);
    let best = null, bestAge = -1;
    for (let i = 0; i < 24; i++) {
      const q = E.gen(skill, r, ctx);
      if (!q) continue;
      const h = E.sig(skill.id, q);
      if (used && used.has(h)) { if (!best) { best = q; bestAge = -1; } continue; }
      const at = recent.lastIndexOf(h), age = at < 0 ? Infinity : recent.length - at;
      if (age > bestAge) { best = q; bestAge = age; }
      if (age === Infinity) break;
    }
    if (best && used) used.add(E.sig(skill.id, best));
    // nothing left that hasn't been used in this session: only allow it if the caller has no choice
    if (best && bestAge === -1) best._rep = true;
    return best;
  };
  E.seen = function (prog, item) {
    if (!item.q) return;
    const h = E.sig(item.skillId, item.q), rec = prog.sk[item.skillId];
    if (item.q.passage) prog.ps = (prog.ps || []).filter((x) => x !== h).concat(h).slice(-40); // passages read anywhere, tests included
    if (!rec) return;
    rec.q = (rec.q || []).filter((x) => x !== h).concat(h).slice(item.grp ? -30 : -14);
  };

  function weightedPick(r, list) {
    const tot = list.reduce((a, b) => a + b.w, 0);
    let x = r.f() * tot;
    for (const it of list) { x -= it.w; if (x <= 0) return it; }
    return list[list.length - 1];
  }

  const asItems = (q, base) => (Array.isArray(q) ? q.map((qq, i) => Object.assign({}, base, { q: qq, grp: base.skillId + ':' + (base.gk || 0), gi: i, gn: q.length })) : [Object.assign({}, base, { q })]);

  /* build a session: opts {subj, n, now, r} */
  E.buildSession = function (child, prog, opts) {
    opts = opts || {};
    const now = opts.now || Date.now();
    const r = opts.r || TT.R();
    const year = TT.childYear(child, now);
    const n = opts.n || (child.settings && child.settings.n) || (year <= 1 ? 12 : 16);
    const subjects = opts.subj ? [opts.subj] : E.enabledSubjects(child, now);
    const ctx = Object.assign({ year, child }, opts.ctx || {});
    const items = [], used = new Set();
    let gk = 0;

    // 1. placement probes for strands not yet placed
    const maxPlace = opts.subj ? n : Math.min(10, n);
    for (const subj of subjects) {
      for (const strand of E.strandsCached(subj)) {
        if (prog.plS[subj + '|' + strand.name]) continue;
        const firstY = strand.skills[0].y;
        if (year <= firstY) { E.placeStrand(prog, subj, strand, 0, now); continue; }
        if (items.length >= maxPlace) continue;
        const idx = E.probeIndex(strand, year);
        const skill = strand.skills[idx];
        const q = E.fresh(skill, r, ctx, prog, used);
        if (!q) continue;
        const qq = Array.isArray(q) ? q[q.length - 1] : q;
        if (Array.isArray(q)) items.push(...asItems(q, { skillId: skill.id, mode: 'place', subj, strand: strand.name, probeIdx: idx, gk: gk++ }));
        else items.push({ skillId: skill.id, q: qq, mode: 'place', subj, strand: strand.name, probeIdx: idx });
      }
    }
    let left = n - items.length;
    if (left <= 0) return { items: items.slice(0, Math.max(n, items.length)), year, placement: true };

    // 1b. check-ins: every topic area (strand) gets one every two weeks, a couple per session.
    //     Two questions two skills ahead; both right first time = jump ahead.
    if (!items.length && opts.checkins !== false) {
      prog.ck = prog.ck || {};
      const maxStrands = opts.subj ? 3 : 2;
      const due = [];
      for (const subj of subjects) for (const st of E.strandsCached(subj)) {
        const key = subj + '|' + st.name, placedAt = prog.plS[key];
        if (!placedAt || now - placedAt < 10 * DAY || now - (prog.ck[key] || 0) < 14 * DAY) continue;
        const f = E.frontier(prog, st);
        if (!f) continue;
        const j = Math.min(f.idx + 2, st.skills.length - 1);
        if (j <= f.idx || st.skills[j].y > year + 2) continue;
        due.push({ subj, st, key, f, j, w: prog.ck[key] || 0 });
      }
      due.sort((a, b) => a.w - b.w || r.f() - 0.5);
      for (const d of due.slice(0, maxStrands)) {
        const sk = d.st.skills[d.j];
        const q1 = E.fresh(sk, r, ctx, prog, used), q2 = E.fresh(sk, r, ctx, prog, used);
        if (!q1 || !q2 || Array.isArray(q1) || Array.isArray(q2)) continue;
        [q1, q2].forEach((q, k) => items.push({ skillId: sk.id, q, mode: 'check', subj: d.subj, strand: d.st.name, ckIdx: d.j, ckFrom: d.f.idx, ckPair: k }));
        prog.ck[d.key] = now;
      }
      left = n - items.length;
    }
    // 1c. skills missed in a practice test come back, a few each time
    const fromTest = [];
    if (!items.some((x) => x.mode === 'place')) {
      for (const f of E.focusList(prog, now)) {
        if (fromTest.length >= Math.min(FOCUS_PER, Math.ceil(left / 4))) break;
        const s = TT.skillById[f.id];
        if (!subjects.includes(s.subj) || now - f.u < 3600000 && f.ok) continue;
        const q = E.fresh(s, r, ctx, prog, used);
        if (q && !Array.isArray(q) && !q._rep) fromTest.push({ skillId: s.id, q, mode: 'focus', subj: s.subj });
      }
      left -= fromTest.length;
    }
    // 2. reviews that are due
    const due = [];
    for (const subj of subjects) for (const s of TT.skills) if (s.subj === subj) { const rec = prog.sk[s.id]; if (E.isM(rec) && rec.due <= now && !fromTest.some((x) => x.skillId === s.id)) due.push({ s, d: rec.due }); }
    due.sort((a, b) => a.d - b.d);
    const nRev = Math.min(due.length, Math.round(left * (opts.reviewShare || 0.22)));
    const reviews = [];
    for (const d of due.slice(0, nRev)) { const q = E.fresh(d.s, r, ctx, prog, used); if (q && !q._rep) reviews.push(...asItems(q, { skillId: d.s.id, mode: 'review', subj: d.s.subj, gk: gk++ })); }
    left -= reviews.length;

    // 2b. a reading passage every couple of days (from the child's current reading level)
    const passage = [];
    if (!opts.subj && subjects.includes('reading') && left >= 6 && now - (prog.lp || 0) > 1.4 * DAY) {
      const st = E.strandsCached('reading').find((x) => x.skills.some((s) => s.passages));
      if (st && prog.plS['reading|' + st.name]) {
        const f = E.frontier(prog, st), skill = f ? f.skill : st.skills[st.skills.length - 1];
        if (skill.passages && skill.y <= year + 2) { const q = E.fresh(skill, r, ctx, prog, used); if (q && !q._rep) passage.push(...asItems(q, { skillId: skill.id, mode: 'learn', subj: 'reading', gk: gk++ })); }
      }
      left -= passage.length;
    }

    // 3. learning at the frontier
    const W = E.weights(year);
    const cands = [];
    for (const subj of subjects) {
      const strands = E.strandsCached(subj);
      for (const strand of strands) {
        if (!prog.plS[subj + '|' + strand.name]) continue;
        const f = E.frontier(prog, strand);
        if (!f) continue;
        if (f.skill.y > year + 2 || (passage.length && f.skill.passages)) continue;
        const rec = prog.sk[f.skill.id];
        let w = (opts.subj ? 1 : W[subj] || 0.1) / strands.length;
        w *= 1 + 0.6 * Math.max(0, year - f.skill.y);
        if (f.skill.y > year) w *= 0.6;
        if (rec && rec.strug && now - rec.strug < 2 * DAY) w *= 0.6;
        if (rec && rec.t && now - rec.t < 3600000) w *= 0.8;
        cands.push({ w, skill: f.skill, strand, idx: f.idx });
      }
    }
    const learn = [];
    if (cands.length) {
      const nFocus = Math.max(1, Math.ceil(left / 3));
      const pool = cands.slice();
      const focus = [];
      while (focus.length < nFocus && pool.length) { const c = weightedPick(r, pool); focus.push(c); pool.splice(pool.indexOf(c), 1); }
      let i = 0;
      while (learn.length < left && focus.length && i < 200) {
        const c = focus[i % focus.length];
        let skill = c.skill;
        const rec = prog.sk[skill.id];
        // occasional stretch item from the next skill
        if (rec && rec.n >= 3 && r.chance(0.12) && c.strand.skills[c.idx + 1]) skill = c.strand.skills[c.idx + 1];
        const q = E.fresh(skill, r, ctx, prog, used);
        i++;
        // one passage per skill per session is plenty; and drop a skill once its questions run out
        if (q && q._rep) { const at = focus.indexOf(c); focus.splice(at, 1); if (!focus.length && pool.length) { const n2 = weightedPick(r, pool); focus.push(n2); pool.splice(pool.indexOf(n2), 1); } continue; }
        if (q) learn.push(...asItems(q, { skillId: skill.id, mode: skill === c.skill ? 'learn' : 'stretch', subj: skill.subj, gk: gk++ }));
        if (Array.isArray(q) && focus.length > 1) focus.splice(focus.indexOf(c), 1);
      }
      // keep focus-skill items together in small runs, but runs of different skills interleaved
    }
    // merge: placement first, then learning with reviews sprinkled in (groups kept together)
    const blocks = [];
    const toBlocks = (list) => { const out = []; for (const it of list) { if (it.grp && out.length && out[out.length - 1][0].grp === it.grp) out[out.length - 1].push(it); else out.push([it]); } return out; };
    const lb = toBlocks(learn), rb = toBlocks(reviews);
    if (passage.length) lb.splice(Math.ceil(lb.length / 2), 0, passage);
    let li = 0;
    rb.forEach((b) => { const at = Math.min(lb.length, li + 1 + Math.floor(r.f() * 3)); lb.splice(at, 0, b); li = at + 1; });
    fromTest.forEach((x, i) => lb.splice(Math.min(lb.length, 1 + i * 3), 0, [x]));
    for (const b of lb) blocks.push(...b);
    const all = items.concat(blocks);
    // trim to n but never cut a group in half
    const out = [];
    for (const it of all) { if (out.length >= n && !(it.grp && out.length && out[out.length - 1].grp === it.grp)) break; out.push(it); }
    return { items: out, year };
  };

  /* ---------- practice tests steer practice ----------
     prog.focus = [{ id: skill, t, u, ok, miss, from, x }]: skills missed in a test. Each comes back in later practice
     until it is right first time twice in a row (then x is set, and the entry is kept so sync can't revive it). */
  const FOCUS_NEED = 2, FOCUS_PER = 4, FOCUS_DAYS = 45;
  E.FOCUS_NEED = FOCUS_NEED;
  E.focusList = (prog, now) => (prog.focus || []).filter((f) => !f.x && (now || Date.now()) - f.t < FOCUS_DAYS * DAY && TT.skillById[f.id]).sort((a, b) => (b.miss || 1) - (a.miss || 1) || a.u - b.u);
  /* results = [{ skillId, ok, answered }]; returns { focus: [ids], later: [ids], right, wrong } */
  E.applyTest = function (prog, child, testId, results, sid, now) {
    now = now || Date.now();
    const year = TT.childYear(child, now), by = {}, out = { focus: [], later: [], right: 0, wrong: 0 };
    if (testId === 'ttc') return out; // the times tables check feeds the times tables trainer instead
    for (const x of results) {
      const sk = TT.skillById[x.skillId];
      if (!sk || !x.answered) continue;
      const g = (by[sk.id] = by[sk.id] || { sk, ok: 0, miss: 0 });
      if (x.ok) { g.ok++; out.right++; } else { g.miss++; out.wrong++; }
    }
    prog.focus = prog.focus || [];
    for (const { sk, ok, miss } of Object.values(by)) {
      const strand = E.strandOf(sk), f = strand && E.frontier(prog, strand), idx = strand ? strand.skills.findIndex((s) => s.id === sk.id) : 0;
      // within reach: up to a year ahead, or already met, or no more than three skills past where the child is working
      const reach = sk.y <= year || !!prog.sk[sk.id] || !f || (idx <= f.idx + 3 && sk.y <= year + 1);
      const rec = prog.sk[sk.id], timed = !!E.FLUENT[sk.id];
      if (reach && !timed && !sk.check) { for (let i = 0; i < ok; i++) E.record(prog, sk.id, 1, sid, now, 'test'); if (rec) for (let i = 0; i < miss; i++) E.record(prog, sk.id, 0, sid, now, 'test'); }
      if (!miss) continue;
      if (!reach) { out.later.push(sk.id); continue; }
      if (sk.passages) continue; // passages come round every couple of days anyway
      out.focus.push(sk.id);
      const old = prog.focus.find((e) => e.id === sk.id), entry = { id: sk.id, t: now, u: now, ok: 0, miss, from: testId };
      if (old) { delete old.x; Object.assign(old, entry); } else prog.focus.push(entry);
    }
    if (prog.focus.length > 80) prog.focus = prog.focus.slice(-80);
    return out;
  };
  function focusAnswer(prog, item, score, now) {
    const f = (prog.focus || []).find((e) => e.id === item.skillId && !e.x);
    if (!f || !(item.mode === 'focus' || item.mode === 'again')) return;
    f.u = now;
    if (score >= 1) { f.ok = (f.ok || 0) + 1; if (f.ok >= FOCUS_NEED) f.x = now; } else if (score === 0) f.ok = 0;
  }

  /* answer an item; score 1 first try, 0.5 after hint, 0 wrong */
  E.answer = function (prog, item, score, sid, now, ms, allow) {
    const ev = answer1(prog, item, score, sid, now, ms, allow);
    E.seen(prog, item);
    focusAnswer(prog, item, score, now || Date.now());
    if (TT.tables && item.q && score !== 0.5) TT.tables.fromQuestion(prog, item.q, { ok: score >= 1, ms, light: true, year: 4 }, now);
    if (item.q && item.q.passage) prog.lp = Math.max(prog.lp || 0, now || Date.now());
    return ev;
  };
  function answer1(prog, item, score, sid, now, ms, allow) {
    now = now || Date.now();
    if (item.mode === 'check') {
      const key = item.subj + '|' + item.strand;
      prog.ckp = prog.ckp || {};
      if (score < 1) { delete prog.ckp[key]; return {}; }
      if (item.ckPair === 0) { prog.ckp[key] = sid; return E.record(prog, item.skillId, score, sid, now, 'learn', ms, allow); }
      if (prog.ckp[key] !== sid) return E.record(prog, item.skillId, score, sid, now, 'learn', ms, allow);
      delete prog.ckp[key];
      const strand = E.strandsCached(item.subj).find((x) => x.name === item.strand);
      if (strand) {
        strand.skills.forEach((k, i) => {
          if (i >= item.ckFrom && i < item.ckIdx && !E.isM(prog.sk[k.id])) prog.sk[k.id] = Object.assign(prog.sk[k.id] || { n: 0, h: [], ss: 0, ls: null, ok: 0 }, { s: 'M', pl: true, m: now, t: now, rv: 0, due: now + 3 * DAY, slow: 0 });
        });
        E.log(prog, 'jump', item.skillId, { strand: item.strand, subj: item.subj }, now);
      }
      const ev = E.record(prog, item.skillId, score, sid, now, 'learn', ms, allow);
      ev.jumped = item.strand;
      return ev;
    }
    if (item.mode === 'place') {
      E.applyPlacement(prog, item, score >= 1, now);
      const rec = prog.sk[item.skillId] || (prog.sk[item.skillId] = { n: 0, h: [], s: 'L', ss: 0, ls: null, t: 0, ok: 0 });
      if (!E.isM(rec)) { rec.n++; rec.h.push(score); rec.t = now; if (rec.ls !== sid) { rec.ss++; rec.ls = sid; } if (score >= 1) rec.ok++; if (ms && score >= 1) rec.sp = (rec.sp || []).concat(Math.min(Math.round(ms), 60000)).slice(-6); }
      return {};
    }
    return E.record(prog, item.skillId, score, sid, now, item.mode, ms, allow);
  }

  /* teaching: show a skill's lesson the first time a child meets it in practice */
  E.needsLesson = function (prog, it) {
    if (!it || !['learn', 'stretch', 'focus'].includes(it.mode) || !(TT.LESSONS || {})[it.skillId]) return false;
    if ((prog.les || {})[it.skillId]) return false;
    const rec = prog.sk[it.skillId];
    return !rec || !rec.n;
  };
  E.lessonSeen = function (prog, id, now) { prog.les = prog.les || {}; prog.les[id] = now || Date.now(); };
  // after a mistake, bring in another question of the same kind a moment later (at most once per skill, three per session)
  E.another = function (ses, prog, r, ctx) {
    const it = ses.items[ses.i];
    if (!it || it.grp || !['learn', 'stretch', 'review', 'focus'].includes(it.mode)) return false;
    ses.again = ses.again || {};
    if (ses.again[it.skillId] || Object.keys(ses.again).length >= 3) return false;
    if (ses.items.slice(ses.i + 1, ses.i + 4).some((x) => x.skillId === it.skillId)) return false;
    const used = new Set(ses.items.map((x) => E.sig(x.skillId, x.q)));
    const q = E.fresh(TT.skillById[it.skillId], r, ctx, prog, used);
    if (!q || q._rep || Array.isArray(q)) return false;
    ses.again[it.skillId] = 1;
    ses.items.splice(Math.min(ses.items.length, ses.i + 2), 0, { skillId: it.skillId, q, mode: 'again', subj: it.subj });
    return true;
  };

  /* keep the session's entry up to date after every answer, so closing the app early loses nothing */
  E.saveSession = function (prog, entry) {
    for (let i = prog.sessions.length - 1; i >= 0 && i >= prog.sessions.length - 20; i--) if (prog.sessions[i].id === entry.id) { prog.sessions[i] = entry; return; }
    prog.sessions.push(entry);
  };

  /* adjust the rest of a session after each answer:
     3 right first time in a row on a skill → the next question for it moves up to the next skill;
     2 wrong in a row → slip in one easier question from the skill before */
  E.adapt = function (ses, prog, r, ctx) {
    const it = ses.items[ses.i];
    if (!it || it.grp || !['learn', 'stretch', 'review'].includes(it.mode)) return null;
    ses.bumped = ses.bumped || {}; ses.scaf = ses.scaf || {};
    const log = (ses.log || []).filter((x) => x.skillId === it.skillId);
    const sk = TT.skillById[it.skillId], strand = E.strandOf(sk);
    if (!strand) return null;
    const idx = strand.skills.findIndex((x) => x.id === sk.id);
    const rest = ses.items.slice(ses.i + 1);
    const nextSame = rest.findIndex((x) => x.skillId === it.skillId && !x.grp);
    const used = new Set(ses.items.map((x) => E.sig(x.skillId, x.q)));
    const l2r = log.slice(-2), rec = prog.sk[it.skillId] || { h: [] };
    const ready = E.isM(rec) || (l2r.length === 2 && l2r.every((x) => x.score >= 1) && rec.h.slice(-4).length >= 4 && rec.h.slice(-4).every((x) => x >= 1));
    if (it.mode !== 'review' && ready && nextSame >= 0 && !ses.bumped[it.skillId]) {
      const nx = strand.skills[idx + 1];
      if (nx && nx.y <= (ctx.year || 0) + 2) {
        const q = E.fresh(nx, r, ctx, prog, used);
        if (q && !q._rep && !Array.isArray(q)) { ses.items[ses.i + 1 + nextSame] = { skillId: nx.id, q, mode: 'stretch', subj: nx.subj }; ses.bumped[it.skillId] = 1; return 'up'; }
      }
    }
    const l2 = log.slice(-2);
    if (l2.length === 2 && l2.every((x) => x.score === 0) && idx > 0 && !ses.scaf[it.skillId]) {
      const pv = strand.skills[idx - 1];
      const q = E.fresh(pv, r, ctx, prog, used);
      if (q && !q._rep && !Array.isArray(q)) { ses.items.splice(ses.i + 1, 0, { skillId: pv.id, q, mode: 'scaffold', subj: pv.subj }); ses.scaf[it.skillId] = 1; return 'down'; }
    }
    return null;
  };

  E.lastCheck = (prog, subj) => Math.max(0, ...Object.entries(prog.ck || {}).filter(([k]) => k.startsWith(subj + '|')).map(([, v]) => v));
  /* weekly snapshot of working levels, for trends */
  E.weekKey = (t) => { const d = new Date(t); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); return E.dayKey(d.getTime()); };
  E.snapshot = function (prog, child, now) {
    now = now || Date.now();
    const w = E.weekKey(now), lv = {};
    for (const subj of E.enabledSubjects(child, now)) lv[subj] = E.subjectLevel(prog, subj, TT.childYear(child, now));
    const m = Object.values(prog.sk).filter((x) => x.s === 'M').length;
    prog.snap = prog.snap || [];
    const last = prog.snap[prog.snap.length - 1];
    const entry = { id: w, w, t: now, u: now, lv, m };
    if (last && last.w === w) prog.snap[prog.snap.length - 1] = entry; else prog.snap.push(entry);
    if (prog.snap.length > 80) prog.snap = prog.snap.slice(-80);
  };
  /* how secure a skill is now (0–1): recent accuracy, fading with time since last practised */
  E.strength = function (rec, now) {
    if (!rec || !rec.h || !rec.h.length) return rec && rec.s === 'M' ? 0.8 : 0;
    let w = 1, a = 0, b = 0;
    for (let i = rec.h.length - 1; i >= 0; i--) { a += w * rec.h[i]; b += w; w *= 0.75; }
    const acc = a / b;
    if (rec.s !== 'M') return acc;
    const half = REVIEW[Math.min(rec.rv || 0, REVIEW.length - 1)] * 2;
    return acc * (0.55 + 0.45 * Math.exp(-((now || Date.now()) - (rec.t || 0)) / half));
  };
  /* parent report for the last `days` days */
  E.report = function (prog, child, days, now) {
    now = now || Date.now();
    const from = now - days * DAY;
    const ses = prog.sessions.filter((x) => x.t >= from);
    const ev = (prog.ev || []).filter((x) => x.t >= from);
    const q = ses.reduce((a, x) => a + (x.n || 0), 0), c = ses.reduce((a, x) => a + (x.c || 0), 0);
    const nearly = [], slow = [];
    for (const id in prog.sk) {
      const r = prog.sk[id], k = TT.skillById[id];
      if (!k || r.s === 'M') continue;
      if (r.slow) slow.push({ s: k, med: E.median((r.sp || []).slice(-5)) });
      else if (r.n >= 4 && r.h.slice(-6).reduce((a, b) => a + b, 0) / Math.min(6, r.h.length) >= 0.75) nearly.push({ s: k });
    }
    const y = TT.childYear(child, now), trend = {};
    const old = (prog.snap || []).filter((x) => x.t <= now - 27 * DAY).slice(-1)[0];
    for (const subj of E.enabledSubjects(child, now)) trend[subj] = { now: E.subjectLevel(prog, subj, y), then: old && old.lv ? old.lv[subj] : null };
    return { days: new Set(ses.map((x) => x.d)).size, sessions: ses.length, q, c, ms: ses.reduce((a, x) => a + Math.min(x.ms || 0, 3600000), 0),
      ups: ev.filter((x) => x.k === 'up'), jumps: ev.filter((x) => x.k === 'jump'), downs: ev.filter((x) => x.k === 'down' || x.k === 'back'), nearly, slow, hard: E.struggling(prog), trend };
  };
  E.weekly = function (prog, weeks, now) {
    now = now || Date.now();
    const out = [];
    const start = new Date(E.weekKey(now) + 'T00:00:00').getTime();
    for (let i = weeks - 1; i >= 0; i--) {
      const a = start - i * 7 * DAY, b = a + 7 * DAY;
      const ses = prog.sessions.filter((x) => x.t >= a && x.t < b);
      const q = ses.reduce((s, x) => s + (x.n || 0), 0), c = ses.reduce((s, x) => s + (x.c || 0), 0);
      const ups = (prog.ev || []).filter((x) => x.t >= a && x.t < b && (x.k === 'up' || x.k === 'jump')).length;
      out.push({ a, label: new Date(a).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), q, acc: q ? c / q : null, ups });
    }
    return out;
  };

  E.dayKey = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  E.streak = function (prog, now) {
    now = now || Date.now();
    const days = new Set(prog.sessions.map((s) => s.d));
    let n = 0, t = now;
    if (!days.has(E.dayKey(t))) t -= DAY;
    while (days.has(E.dayKey(t))) { n++; t -= DAY; }
    return n;
  };
  E.stars = (prog) => prog.sessions.reduce((a, s) => a + (s.st || 0), 0) + (prog.tests || []).reduce((a, t) => a + (t.st || 0), 0);
  E.STICKERS = ['🦊', '🐢', '🦉', '🐙', '🦄', '🚀', '🌈', '🐳', '🦖', '🐝', '🌻', '🍉', '🐧', '🦁', '🎈', '🪐', '🐞', '🦋', '🐬', '🍩', '🌋', '🛸', '🐼', '🦒', '🎸', '🏰', '🦜', '🌟', '🐠', '🥝', '🦔', '🐨', '⚽', '🎨', '🧁', '🚂', '🦩', '🐸', '🍄', '🐯'];
  E.STICKER_EVERY = 30;

  /* struggling skills list for parents */
  E.struggling = function (prog) {
    const out = [];
    for (const id in prog.sk) {
      const rec = prog.sk[id], s = TT.skillById[id];
      if (!s || E.isM(rec) || rec.n < 5) continue;
      const l = rec.h.slice(-8), mean = l.reduce((a, b) => a + b, 0) / l.length;
      if (mean < 0.6) out.push({ s, mean, n: rec.n });
    }
    return out.sort((a, b) => a.mean - b.mean);
  };
  E.recentMastered = function (prog, days, now) {
    now = now || Date.now();
    const out = [];
    for (const id in prog.sk) { const rec = prog.sk[id], s = TT.skillById[id]; if (s && E.isM(rec) && !rec.pl && rec.m && now - rec.m < days * DAY) out.push({ s, m: rec.m }); }
    return out.sort((a, b) => b.m - a.m);
  };

  // the part of a progress record that happened after time t0
  E.since = function (p, t0) {
    const out = Object.assign({}, p, { r0: t0 }), obj = (o, f) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => f(v)));
    out.sk = obj(p.sk, (x) => (x.t || 0) > t0);
    for (const k of ['sessions', 'tests', 'writing', 'ev', 'snap', 'wa', 'focus']) if (p[k]) out[k] = p[k].filter((x) => (x.t || 0) > t0);
    for (const k of ['plS', 'ck', 'les']) if (p[k]) out[k] = obj(p[k], (v) => v > t0);
    if (p.tt) out.tt = obj(p.tt, (x) => (x.t || 0) > t0);
    return out;
  };
  /* merge two progress objects (sync) */
  E.mergeProgress = function (a, b) {
    if (a) E.repair(a); if (b) E.repair(b);
    if (!a) return b; if (!b) return a;
    // a reset on one device wins: anything from before it is dropped from the other copy
    const r0 = Math.max(a.r0 || 0, b.r0 || 0);
    if (r0 && (a.r0 || 0) !== (b.r0 || 0)) { if ((a.r0 || 0) < r0) a = E.since(a, r0); else b = E.since(b, r0); }
    const out = E.newProgress(); if (r0) out.r0 = r0;
    const ids = new Set(Object.keys(a.sk || {}).concat(Object.keys(b.sk || {})));
    for (const id of ids) {
      const x = (a.sk || {})[id], y = (b.sk || {})[id];
      out.sk[id] = !x ? y : !y ? x : (y.t || 0) > (x.t || 0) ? y : (x.t || 0) > (y.t || 0) ? x : (y.n || 0) > (x.n || 0) ? y : x;
    }
    const uni = (l1, l2) => { const m = new Map(); for (const it of (l1 || []).concat(l2 || [])) { const prev = m.get(it.id); if (!prev || (it.u || 0) > (prev.u || 0)) m.set(it.id, it); } return [...m.values()].sort((p, q) => (p.t || 0) - (q.t || 0) || (String(p.id) < String(q.id) ? -1 : 1)); };
    out.sessions = uni(a.sessions, b.sessions);
    out.tests = uni(a.tests, b.tests);
    out.writing = uni(a.writing, b.writing);
    out.plS = Object.assign({}, b.plS || {}, a.plS || {});
    out.ev = uni(a.ev, b.ev);
    if (out.ev.length > 400) out.ev = out.ev.slice(-400);
    out.snap = uni(a.snap, b.snap);
    if (a.wa || b.wa) { out.wa = uni(a.wa, b.wa); if (out.wa.length > 3000) out.wa = out.wa.slice(-3000); }
    if (a.les || b.les) { out.les = {}; for (const k of new Set(Object.keys(a.les || {}).concat(Object.keys(b.les || {})))) out.les[k] = Math.max((a.les || {})[k] || 0, (b.les || {})[k] || 0); }
    if (a.tt || b.tt) { out.tt = {}; for (const k of new Set(Object.keys(a.tt || {}).concat(Object.keys(b.tt || {})))) { const x = (a.tt || {})[k], y = (b.tt || {})[k]; out.tt[k] = !x ? y : !y ? x : (y.t || 0) > (x.t || 0) ? y : (x.t || 0) > (y.t || 0) ? x : (y.n || 0) > (x.n || 0) ? y : x; } }
    if (a.focus || b.focus) out.focus = uni(a.focus, b.focus);
    if (a.ps || b.ps) { const [o, n] = (a.lp || 0) > (b.lp || 0) ? [b, a] : [a, b]; out.ps = (o.ps || []).filter((x) => !(n.ps || []).includes(x)).concat(n.ps || []).slice(-40); }
    if (a.lp || b.lp) out.lp = Math.max(a.lp || 0, b.lp || 0);
    out.ck = {};
    for (const k of new Set(Object.keys(a.ck || {}).concat(Object.keys(b.ck || {})))) out.ck[k] = Math.max((a.ck || {})[k] || 0, (b.ck || {})[k] || 0);
    if (out.sessions.length > 2000) out.sessions = out.sessions.slice(-2000);
    return out;
  };
})();
