/* tests.js — practice papers: 8+, 11+ (paper style and on-screen adaptive), times tables check, phonics check, writing */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q, E = TT.engine;

  const pool = (subjects, yMin, yMax, exclude) => TT.skills.filter((s) => subjects.includes(s.subj) && s.y >= yMin && s.y <= yMax && !(exclude || []).some((x) => s.id.startsWith(x)));
  /* turn a number question into multiple choice, with wrong answers that come from likely slips */
  const toMC = (TT.toMC = function (r, q) {
    if (q.type !== 'number') return q;
    const a = Number(q.answer), dp = (String(a).split('.')[1] || '').length, st = Math.pow(10, -dp), fix = (x) => Number(x.toFixed(Math.max(dp, 2) + 1)), big = Math.abs(a);
    const near = [a + st, a - st, a + 2 * st, a - 2 * st], ten = [a + 10 * st, a - 10 * st], place = big >= 20 || dp ? [a * 10, a / 10] : [], rev = !dp && big >= 12 && big < 1000 ? [Number(String(big).split('').reverse().join(''))] : [];
    const hund = big >= 200 ? [a + 100, a - 100] : [], dbl = [a * 2].concat(a % 2 ? [] : [a / 2]);
    const txt = (x) => TT.answerText(Object.assign({}, q, { answer: x })), ok = (x) => Number.isFinite(x) && fix(x) !== a && (a < 0 || q.neg || x >= 0) && (x !== 0 || big < 6) && String(fix(x)).replace(/^\d+\.?/, '').length <= dp;
    // slips children really make: taking the smaller digit from the larger, forgetting to carry, one times table row out
    const m = String(q.prompt || '').match(/(\d+) ([−+×]) (\d+)/), slip = [];
    if (m && !dp) {
      const x = m[1], y = m[3], n = Math.max(x.length, y.length), X = x.padStart(n, '0'), Y = y.padStart(n, '0'), dg = (f) => Number([...X].map((d, k) => f(Number(d), Number(Y[k]))).join(''));
      if (m[2] === '−') slip.push(dg((c, d) => Math.abs(c - d))); if (m[2] === '+') slip.push(dg((c, d) => (c + d) % 10));
      if (m[2] === '×') slip.push(Number(x) * (Number(y) + 1), Number(x) * (Number(y) - 1), (Number(x) + 1) * Number(y), Number(x) + Number(y));
    }
    // choose how many wrong answers sit below the right one, so that it isn't always in the middle
    const all = []; for (const l of [slip, big < 12 && !dp ? near : [], ten, rev.concat(hund), near, place, dbl, [a + 5 * st, a - 5 * st, a + 3 * st, a - 3 * st, a + 20 * st, a - 20 * st]]) for (const x of r.shuffle(l)) if (ok(x) && !all.includes(fix(x))) all.push(fix(x));
    const lo = all.filter((x) => x < a), hi = all.filter((x) => x > a), k = Math.max(4 - hi.length, Math.min(lo.length, r.int(0, 4))), picked = lo.slice(0, Math.max(0, k)).concat(hi.slice(0, 4 - Math.max(0, k)));
    if (picked.length < 3) return null;
    const out = Q.mc(r, Object.assign({}, q, { correct: txt(a), wrong: picked.map(txt), n: 5, sort: 'num', cls: 'words' }));
    out.src = q; return out.options.length >= 4 ? out : null;
  });
  // o.mc: everything as multiple choice; o.typed: mostly questions with a typed answer
  const genFrom = (r, skills, n, ctx, sec, prog, o) => {
    o = o || {};
    const out = [];
    let g = 0;
    const used = new Map(), seen = new Set(), usedSig = new Set(), maxPer = Math.max(2, Math.ceil(n / Math.max(1, skills.length)) + 1);
    while (out.length < n && g++ < n * 20) {
      const s = r.pick(skills);
      if ((used.get(s.id) || 0) >= maxPer) continue;
      let q = E.fresh(s, r, Object.assign({ typing: false }, ctx), prog, usedSig);
      if (o.typed && q && q.type === 'choice' && r.chance(0.6)) continue;
      if (o.mc && q && !Array.isArray(q)) { const rep = q._rep; q = toMC(r, q); if (q && q.type !== 'choice') continue; if (q && rep) q._rep = rep; }
      if (!q || Array.isArray(q) || q._rep) continue;
      if (q.type === 'tiles' || q.type === 'order') continue;
      const sig = [q.prompt, q.ph, q.big, q.sub, q.vis, q.options && q.options.map((o) => o.t).join(',')].join('|');
      if (seen.has(sig)) continue;
      seen.add(sig);
      used.set(s.id, (used.get(s.id) || 0) + 1);
      out.push({ skillId: s.id, q, sec });
    }
    return out;
  };
  // prefer a passage the child has not read lately
  const passageItems = (TT.passageItems = (r, years, k, sec, prog) => {
    const ps = [...new Set(years)].flatMap((y) => TT.passagesFor(y)), sig = (p) => E.sig('r.p.y' + p.y, { passage: p });
    const seen = new Set(((prog && [1, 2, 3, 4, 5, 6].flatMap((y) => ((prog.sk['r.p.y' + y] || {}).q) || []).concat(prog.ps || [])) || []));
    const fresh = ps.filter((p) => !seen.has(sig(p))), p = r.pick(fresh.length ? fresh : ps);
    return TT.passageQs(r, p, k).map((q) => ({ skillId: 'r.p.y' + p.y, q, sec }));
  });

  const VR = (lo, hi) => TT.skills.filter((s) => ((s.subj === 'reasoning' && !TT.NVR_STRANDS.includes(s.strand)) || /^r\.v\.(syn|ant|opp|meaning)/.test(s.id)) && s.y >= lo && s.y <= hi);
  const NVR = (lo, hi) => TT.skills.filter((s) => TT.NVR_STRANDS.includes(s.strand) && s.y >= lo && s.y <= hi);
  const byYear = (l) => l.map((x, i) => [x, i]).sort((a, b) => TT.skillById[a[0].skillId].y - TT.skillById[b[0].skillId].y || a[1] - b[1]).map((x) => x[0]); // papers get harder as they go
  const twoPassages = (r, years, sec, prog) => { const a = passageItems(r, years, 9, sec, prog); for (let g = 0; g < 30; g++) { const b = passageItems(r, years, 9, sec, prog); if (b[0].q.passage.title !== a[0].q.passage.title) return a.concat(b); } return a; };
  /* questions that make sense without the options, for papers where the child writes the answer */
  TT.openQuestion = (q) => !/^(Which of these|Which is|Which fact|Which line|Which best|Which word best)|NOT|\.\.\.$|example of|what technique/i.test(q);

  TT.WRITING = {
    9: ['Write a story that begins: "Nobody believed me when I told them what was under the bridge."', 'Describe a busy market. What can you see, hear, smell and touch?', 'You wake up one morning and you are the size of an ant. Write what happens next.', 'Write a letter to your head teacher asking for one change at school. Give three good reasons.', 'Write a story called "The Last Page".', 'Describe an old person you know, or one you make up, so that the reader feels they have met them.', 'Write a story in which somebody keeps a promise that turns out to be difficult.', 'Write about a day when everything went wrong.', 'Describe a storm arriving at the seaside.', 'Write instructions for looking after an unusual pet.'],
    8: ['Write a story that begins: "The door at the end of the corridor had always been locked. Until today..."', 'Describe your perfect day out. Use your senses: what can you see, hear, smell and taste?', 'Write a story about an animal that gets lost and finds its way home.', 'Write a letter to a friend telling them about an exciting thing that happened to you.', 'Write a story called "The Magic Shoes".', 'Describe a busy playground at break time.', 'Write instructions for how to look after a pet.', 'Write a story where the main character finds a tiny door at the bottom of the garden.'],
    11: ['Write a story that ends with the line: "And that was the last time anyone saw the lighthouse lit."', 'Describe a city street during a thunderstorm.', 'Write a persuasive letter to your local council asking for a new park.', 'Write a story about a character who must make a difficult choice.', 'Describe a place that is special to you and explain why.', 'Write a story called "The Message in the Bottle".', '"Children should be allowed to choose their own bedtime." Write an argument for or against.', 'Write a diary entry from the point of view of an explorer on the first day of an expedition.'],
  };
  TT.CHECKLIST = {
    9: ['Clear beginning, middle and end, in paragraphs', 'Plans first, and stays on the task', 'Sentences start in different ways', 'Some long sentences and some short ones', 'Strong, exact verbs and adjectives', 'Joining words (although, because, while, so that)', 'Full stops and capital letters all correct', 'Speech marks, commas and other punctuation used well', 'Common words spelt correctly, and brave tries at harder ones', 'Shows what characters think and feel', 'At least one simile or other picture in words', 'An ending that finishes the story properly'],
    8: ['Clear beginning, middle and end', 'Interesting words (adjectives, strong verbs)', 'Capital letters and full stops in the right places', 'Other punctuation used well (commas, ? ! or speech marks)', 'Joining words used (because, when, although, so)', 'Ideas grouped into parts or paragraphs', 'Common words spelt correctly', 'Stayed on the task', 'Shows what characters think or feel', 'A good ending'],
    11: ['Engaging opening that hooks the reader', 'Organised in clear paragraphs', 'Varied sentence openings and lengths', 'Ambitious, precise vocabulary', 'Figurative language (similes, metaphors, personification)', 'A wide range of punctuation used accurately', 'Accurate spelling', 'Shows rather than tells (feelings through actions and dialogue)', 'Consistent tense and viewpoint', 'A satisfying ending that links back'],
  };

  const T = (TT.TESTS = [
    { id: 'eight.maths', group: '8+ short papers', name: '8+ Maths paper', desc: '20 questions, 25 minutes. You can go back and change answers.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 25, style: 'paper', build: (r, ctx) => genFrom(r, pool(['maths'], 2, 4), 20, { year: 3 }, 'Maths', ctx.prog) },
    { id: 'eight.english', group: '8+ short papers', name: '8+ English paper', desc: 'A reading passage and spelling, punctuation and grammar. 25 minutes.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 25, style: 'paper', build: (r, ctx) => passageItems(r, [3, 4], 5, 'Reading', ctx.prog).concat(genFrom(r, pool(['grammar', 'spelling'], 2, 4).concat(pool(['reading'], 3, 4, ['r.p'])), 12, { year: 3, noAudio: true }, 'Spelling, punctuation and grammar', ctx.prog)) },
    { id: 'eight.reasoning', group: '8+ short papers', name: '8+ Reasoning paper', desc: '15 verbal and non-verbal reasoning questions, 15 minutes.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 15, style: 'paper', build: (r, ctx) => genFrom(r, pool(['reasoning'], 2, 4), 15, { year: 3 }, 'Reasoning', ctx.prog) },
    { id: 'eight.writing', group: '8+ short papers', name: '8+ Writing task', desc: 'Write on paper for 20 minutes, then a grown-up marks it with a checklist.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 20, style: 'writing', level: 8 },
    // the same parts and timings that Magdalen College School, Oxford publishes for entry at 8+ and 9+ (checked December 2026)
    { id: 'jr.spelling', group: '8+ and 9+ full-length papers', name: 'Spelling (15 minutes)', desc: '20 words read aloud. Type each one.', flag: 'eightPlus', minY: 2, maxY: 5, minutes: 15, style: 'paper', count: 20, audio: true, build: (r, ctx) => { const pre = ctx.year <= 2 ? ['s.y2.cew'] : ctx.year === 3 ? ['s.y2.cew', 's.y34.list'] : ctx.year === 4 ? ['s.y34.list'] : ['s.y34.list', 's.y56.list'], sk = TT.skills.filter((s) => pre.some((p) => s.id.startsWith(p))), out = [], seen = new Set(); for (let g = 0; out.length < 20 && g < 2000; g++) { const s = r.pick(sk), w = r.pick(s.words || []); if (!w || w.length < 4 || seen.has(w)) continue; seen.add(w); const sent = TT.SPELL_SENT[w] || (TT.SPELL_SENT_MORE || {})[w] || ''; out.push({ skillId: s.id, q: Q.text({ prompt: 'Listen and spell the word.', say: `${w}. ${sent ? sent + ' ' : ''}${w}.`, speak: w, answer: w, spell: true, caseSensitive: /[A-Z]/.test(w) }), sec: 'Spelling' }); } return byYear(out); } },
    { id: 'jr.writing', group: '8+ and 9+ full-length papers', name: 'Composition (30 minutes)', desc: 'Write on paper, then a grown-up marks it with a checklist.', flag: 'eightPlus', minY: 2, maxY: 5, minutes: 30, style: 'writing', level: 9 },
    { id: 'jr.comp', group: '8+ and 9+ full-length papers', name: 'Comprehension (35 minutes)', desc: 'Two passages. Write the answers on paper in full sentences, then a grown-up marks them.', flag: 'eightPlus', minY: 2, maxY: 5, minutes: 35, style: 'written', years: (y) => [Math.min(y, 5), Math.min(y + 1, 6)] },
    { id: 'jr.maths', group: '8+ and 9+ full-length papers', name: 'Maths (45 minutes)', desc: '32 questions, mostly with typed answers. They get harder as you go.', flag: 'eightPlus', minY: 2, maxY: 5, minutes: 45, style: 'paper', count: 32, build: (r, ctx) => byYear(genFrom(r, pool(['maths'], Math.max(1, ctx.year - 1), ctx.year + 1), 32, { year: ctx.year }, 'Maths', ctx.prog, { typed: true })) },
    { id: 'jr.vr', group: '8+ and 9+ full-length papers', name: 'Verbal reasoning (50 minutes)', desc: '45 questions with words, letters, numbers and codes.', flag: 'eightPlus', minY: 2, maxY: 5, minutes: 50, style: 'paper', count: 45, build: (r, ctx) => byYear(genFrom(r, VR(2, Math.max(4, ctx.year + 1)), 45, { year: ctx.year }, 'Verbal reasoning', ctx.prog)) },
    { id: 'ttc', group: 'Checks', name: 'Times tables check', desc: '25 questions, 6 seconds each, like the Year 4 multiplication check.', minY: 3, maxY: 6, minutes: 3, style: 'timed', perQ: 6, build: (r) => TT.tables.check(r).map(([a, b]) => ({ skillId: 'm.md.all', q: Q.num({ prompt: `${a} × ${b} = □`, big: `${a} × ${b} = □`, answer: a * b }), sec: 'Times tables' })) },
    { id: 'phonics', group: 'Checks', name: 'Phonics check practice', desc: '40 words to read aloud to a grown-up: real words and alien words. The grown-up marks each one.', flag: 'phonicsCheck', minY: 0, maxY: 2, minutes: 10, style: 'parent', build: (r, ctx) => { const real = r.sample(TT.PHONICS_CHECK.real, 20), alien = r.sample(TT.PHONICS_CHECK.alien, 20); const sec1 = r.shuffle(real.slice(0, 10).map((w) => [w, 0]).concat(alien.slice(0, 10).map((w) => [w, 1]))); const sec2 = r.shuffle(real.slice(10).map((w) => [w, 0]).concat(alien.slice(10).map((w) => [w, 1]))); return sec1.concat(sec2).map(([w, a], i) => ({ skillId: 'ph.check', q: Q.read({ prompt: a ? 'Read this alien word to your grown-up.' : 'Read this word to your grown-up.', word: w, big: w, bigCls: 'readword' + (a ? ' alien' : ''), alien: !!a }), sec: i < 20 ? 'Section 1' : 'Section 2' })); } },
    // Buckinghamshire Secondary Transfer Test: two multiple-choice papers of about 45 minutes; verbal counts for half, maths and non-verbal a quarter each
    { id: 'bucks.1', group: 'Buckinghamshire 11+ (grammar schools)', name: 'Paper 1: verbal skills (45 minutes)', desc: 'Comprehension, technical English and verbal reasoning. All multiple choice.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 45, style: 'paper', pair: 'bucks.2', build: (r, ctx) => { const hi = ctx.year >= 6 ? 6 : 5; return twoPassages(r, [ctx.year, Math.min(ctx.year + 1, 6)], 'Comprehension', ctx.prog).concat(genFrom(r, pool(['grammar', 'spelling'], 3, hi), 15, { year: ctx.year, noAudio: true }, 'Technical English', ctx.prog, { mc: true }), genFrom(r, VR(3, 6), 24, { year: ctx.year }, 'Verbal reasoning', ctx.prog, { mc: true })); } },
    { id: 'bucks.2', group: 'Buckinghamshire 11+ (grammar schools)', name: 'Paper 2: maths and non-verbal skills (45 minutes)', desc: '25 maths questions and 25 on shapes, patterns and cubes. All multiple choice.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 45, style: 'paper', count: 50, pair: 'bucks.1', build: (r, ctx) => genFrom(r, pool(['maths'], 3, ctx.year >= 6 ? 6 : 5), 25, { year: ctx.year }, 'Maths', ctx.prog, { mc: true }).concat(genFrom(r, NVR(3, 6), 25, { year: ctx.year }, 'Non-verbal and spatial', ctx.prog, { mc: true })) },
    { id: 'eleven.gl.maths', group: '11+ short papers', name: 'Maths (paper style)', desc: '25 multiple-choice and written questions, 30 minutes. You can go back.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 30, style: 'paper', build: (r, ctx) => genFrom(r, pool(['maths'], Math.min(ctx.year, 5) - 1, 6), 25, { year: 5 }, 'Maths', ctx.prog) },
    { id: 'eleven.gl.english', group: '11+ short papers', name: 'English (paper style)', desc: 'Comprehension, vocabulary, spelling and grammar. 30 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 30, style: 'paper', build: (r, ctx) => passageItems(r, [Math.min(ctx.year + 1, 5), Math.min(ctx.year + 1, 6)], 6, 'Reading', ctx.prog).concat(genFrom(r, pool(['grammar', 'spelling'], 3, 6).concat(pool(['reading'], 4, 6, ['r.p'])), 14, { year: 5, noAudio: true }, 'Vocabulary, spelling and grammar', ctx.prog)) },
    { id: 'eleven.gl.vr', group: '11+ short papers', name: 'Verbal reasoning (paper style)', desc: '25 questions, 20 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 20, style: 'paper', build: (r, ctx) => genFrom(r, TT.skills.filter((s) => s.subj === 'reasoning' && !TT.NVR_STRANDS.includes(s.strand) && s.y >= 3), 25, { year: 5 }, 'Verbal reasoning', ctx.prog) },
    { id: 'eleven.gl.nvr', group: '11+ short papers', name: 'Non-verbal reasoning (paper style)', desc: '20 questions, 15 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 15, style: 'paper', build: (r, ctx) => genFrom(r, TT.skills.filter((s) => TT.NVR_STRANDS.includes(s.strand)), 20, { year: 5 }, 'Non-verbal reasoning', ctx.prog) },
    { id: 'eleven.iseb', group: '11+ online tests', name: 'On-screen adaptive test', desc: 'Like the ISEB Pre-Test: maths, English and reasoning, multiple choice. It gets harder when you get it right, and there is no going back. 40 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 40, style: 'adaptive', sections: [['Maths', ['maths'], 12], ['English', ['grammar', 'spelling', 'reading'], 12], ['Verbal reasoning', ['reasoning:vr'], 8], ['Non-verbal reasoning', ['reasoning:nvr'], 8]] },
    // the ISEB Common Pre-Test: four adaptive tests of 40, 40, 25 and 30 minutes
    { id: 'iseb.maths', group: 'ISEB Pre-Test, full length', name: 'Mathematics (40 minutes)', desc: 'On-screen, multiple choice. Gets harder or easier as you go. No going back.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 40, style: 'adaptive', sections: [['Mathematics', ['maths'], 36]] },
    { id: 'iseb.english', group: 'ISEB Pre-Test, full length', name: 'English (40 minutes)', desc: 'Two reading passages, then spelling, punctuation, grammar and vocabulary.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 40, style: 'adaptive', passages: 2, sections: [['English', ['grammar', 'spelling', 'reading'], 30]] },
    { id: 'iseb.vr', group: 'ISEB Pre-Test, full length', name: 'Verbal reasoning (25 minutes)', desc: 'Word meanings, links, codes and logic.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 25, style: 'adaptive', sections: [['Verbal reasoning', ['reasoning:vr'], 30]] },
    { id: 'iseb.nvr', group: 'ISEB Pre-Test, full length', name: 'Non-verbal reasoning (30 minutes)', desc: 'Patterns, codes, grids, cubes, nets and folding.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 30, style: 'adaptive', sections: [['Non-verbal reasoning', ['reasoning:nvr'], 32]] },
    // the online part of Magdalen College School's 11+: 20, 10 and 10 minutes, adaptive
    { id: 'short.online', group: '11+ online tests', name: 'Short online test (40 minutes)', desc: 'Maths for 20 minutes, then non-verbal and verbal reasoning for 10 minutes each, like the online part at Magdalen College School, Oxford.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 40, style: 'adaptive', sections: [['Maths', ['maths'], 20, 20], ['Non-verbal reasoning', ['reasoning:nvr'], 12, 10], ['Verbal reasoning', ['reasoning:vr'], 14, 10]] },
    { id: 'eleven.writing', group: '11+ short papers', name: 'Creative writing task', desc: 'Write on paper for 30 minutes, then a grown-up marks it with a checklist.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 30, style: 'writing', level: 11 },
  ]);
  TT.testById = Object.fromEntries(T.map((t) => [t.id, t]));

  TT.testsFor = function (child, now) {
    const y = TT.childYear(child, now), st = child.settings || {};
    return T.filter((t) => y >= t.minY && y <= t.maxY && (!t.flag || st[t.flag]));
  };

  /* a written comprehension paper: two passages and the questions that can be answered in a sentence */
  TT.writtenPaper = function (r, test, year, prog) {
    const its = twoPassages(r, test.years(year), 'Reading', prog), out = [];
    for (const t of [...new Set(its.map((x) => x.q.passage.title))]) {
      const p = TT.PASSAGES.find((x) => x.title === t), qs = p.qs.filter((q) => TT.openQuestion(q[0]));
      out.push({ passage: p, qs: qs.map(([q, a, , look]) => ({ q, a, look })) });
    }
    return out;
  };
  /* the two Buckinghamshire papers together: verbal half, maths and non-verbal a quarter each (percent, not the official score) */
  TT.bucksScore = function (tests) {
    const last = (id) => tests.filter((t) => t.test === id).slice(-1)[0], a = last('bucks.1'), b = last('bucks.2');
    if (!a || !b) return null;
    const p = (x) => (x && x[1] ? x[0] / x[1] : 0), m = p(b.by.Maths), n = p(b.by['Non-verbal and spatial']), v = a.score / a.max;
    return { verbal: Math.round(100 * v), maths: Math.round(100 * m), nonverbal: Math.round(100 * n), total: Math.round(100 * (v * 0.5 + m * 0.25 + n * 0.25)) };
  };

  /* adaptive picker: next question at a difficulty level (year) */
  TT.adaptiveNext = function (r, test, secIdx, level, prog, used) {
    const [name, subs] = test.sections[secIdx];
    const skills = TT.skills.filter((s) => subs.some((x) => (x === 'reasoning:vr' ? s.subj === 'reasoning' && !TT.NVR_STRANDS.includes(s.strand) : x === 'reasoning:nvr' ? TT.NVR_STRANDS.includes(s.strand) : s.subj === x)) && !s.id.startsWith('r.p'));
    let near = skills.filter((s) => s.y === level);
    for (let d = 1; near.length < 5 && d < 6; d++) near = skills.filter((s) => Math.abs(s.y - level) <= d);
    for (let g = 0; g < 60; g++) {
      const s = r.pick(near);
      if (used && ((used.last === s.id && near.length > 1) || (g < 30 && ((used.by || {})[s.id] || 0) >= 4))) continue;
      const q0 = E.fresh(s, r, { year: level, noAudio: true, typing: false }, prog, used || new Set()), q = q0 && !Array.isArray(q0) ? toMC(r, q0) : null;
      if (q && q0._rep) q._rep = q0._rep;
      if (!q || Array.isArray(q) || q.type !== 'choice' || (q._rep && g < 50)) continue;
      if (used) { used.last = s.id; used.by = used.by || {}; used.by[s.id] = (used.by[s.id] || 0) + 1; }
      return { skillId: s.id, q, sec: name, lvl: level };
    }
    return null;
  };
})();
