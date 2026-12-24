/* tests.js — practice papers: 8+, 11+ (paper style and on-screen adaptive), times tables check, phonics check, writing */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q, E = TT.engine;

  const pool = (subjects, yMin, yMax, exclude) => TT.skills.filter((s) => subjects.includes(s.subj) && s.y >= yMin && s.y <= yMax && !(exclude || []).some((x) => s.id.startsWith(x)));
  const genFrom = (r, skills, n, ctx, sec, prog) => {
    const out = [];
    let g = 0;
    const used = new Map(), seen = new Set(), usedSig = new Set(), maxPer = Math.max(2, Math.ceil(n / Math.max(1, skills.length)) + 1);
    while (out.length < n && g++ < n * 10) {
      const s = r.pick(skills);
      if ((used.get(s.id) || 0) >= maxPer) continue;
      const q = E.fresh(s, r, Object.assign({ typing: false }, ctx), prog, usedSig);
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
  const passageItems = (r, years, k, sec, prog) => {
    const ps = [...new Set(years)].flatMap((y) => TT.passagesFor(y)), sig = (p) => E.sig('r.p.y' + p.y, { passage: p });
    const seen = new Set(((prog && [1, 2, 3, 4, 5, 6].flatMap((y) => ((prog.sk['r.p.y' + y] || {}).q) || [])) || []));
    const fresh = ps.filter((p) => !seen.has(sig(p))), p = r.pick(fresh.length ? fresh : ps);
    return TT.passageQs(r, p, k).map((q) => ({ skillId: 'r.p.y' + p.y, q, sec }));
  };

  TT.WRITING = {
    8: ['Write a story that begins: "The door at the end of the corridor had always been locked. Until today..."', 'Describe your perfect day out. Use your senses: what can you see, hear, smell and taste?', 'Write a story about an animal that gets lost and finds its way home.', 'Write a letter to a friend telling them about an exciting thing that happened to you.', 'Write a story called "The Magic Shoes".', 'Describe a busy playground at break time.', 'Write instructions for how to look after a pet.', 'Write a story where the main character finds a tiny door at the bottom of the garden.'],
    11: ['Write a story that ends with the line: "And that was the last time anyone saw the lighthouse lit."', 'Describe a city street during a thunderstorm.', 'Write a persuasive letter to your local council asking for a new park.', 'Write a story about a character who must make a difficult choice.', 'Describe a place that is special to you and explain why.', 'Write a story called "The Message in the Bottle".', '"Children should be allowed to choose their own bedtime." Write an argument for or against.', 'Write a diary entry from the point of view of an explorer on the first day of an expedition.'],
  };
  TT.CHECKLIST = {
    8: ['Clear beginning, middle and end', 'Interesting words (adjectives, strong verbs)', 'Capital letters and full stops in the right places', 'Other punctuation used well (commas, ? ! or speech marks)', 'Joining words used (because, when, although, so)', 'Ideas grouped into parts or paragraphs', 'Common words spelt correctly', 'Stayed on the task', 'Shows what characters think or feel', 'A good ending'],
    11: ['Engaging opening that hooks the reader', 'Organised in clear paragraphs', 'Varied sentence openings and lengths', 'Ambitious, precise vocabulary', 'Figurative language (similes, metaphors, personification)', 'A wide range of punctuation used accurately', 'Accurate spelling', 'Shows rather than tells (feelings through actions and dialogue)', 'Consistent tense and viewpoint', 'A satisfying ending that links back'],
  };

  const T = (TT.TESTS = [
    { id: 'eight.maths', group: '8+ practice', name: '8+ Maths paper', desc: '20 questions, 25 minutes. You can go back and change answers.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 25, style: 'paper', build: (r, ctx) => genFrom(r, pool(['maths'], 2, 4), 20, { year: 3 }, 'Maths', ctx.prog) },
    { id: 'eight.english', group: '8+ practice', name: '8+ English paper', desc: 'A reading passage and spelling, punctuation and grammar. 25 minutes.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 25, style: 'paper', build: (r, ctx) => passageItems(r, [3, 4], 5, 'Reading', ctx.prog).concat(genFrom(r, pool(['grammar', 'spelling'], 2, 4).concat(pool(['reading'], 3, 4, ['r.p'])), 12, { year: 3, noAudio: true }, 'Spelling, punctuation and grammar', ctx.prog)) },
    { id: 'eight.reasoning', group: '8+ practice', name: '8+ Reasoning paper', desc: '15 verbal and non-verbal reasoning questions, 15 minutes.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 15, style: 'paper', build: (r, ctx) => genFrom(r, pool(['reasoning'], 2, 4), 15, { year: 3 }, 'Reasoning', ctx.prog) },
    { id: 'eight.writing', group: '8+ practice', name: '8+ Writing task', desc: 'Write on paper for 20 minutes, then a grown-up marks it with a checklist.', flag: 'eightPlus', minY: 2, maxY: 4, minutes: 20, style: 'writing', level: 8 },
    { id: 'ttc', group: 'Checks', name: 'Times tables check', desc: '25 questions, 6 seconds each, like the Year 4 multiplication check.', minY: 3, maxY: 6, minutes: 3, style: 'timed', perQ: 6, build: (r, ctx) => { const seen = new Set(), out = []; while (out.length < 25) { const a = r.int(2, 12), b = r.int(2, 12); if (seen.has(a + 'x' + b)) continue; seen.add(a + 'x' + b); out.push({ skillId: 'm.md.all', q: Q.num({ prompt: `${a} × ${b} = □`, big: `${a} × ${b} = □`, answer: a * b }), sec: 'Times tables' }); } return out; } },
    { id: 'phonics', group: 'Checks', name: 'Phonics check practice', desc: '40 words to read aloud to a grown-up: real words and alien words. The grown-up marks each one.', flag: 'phonicsCheck', minY: 0, maxY: 2, minutes: 10, style: 'parent', build: (r, ctx) => { const real = r.sample(TT.PHONICS_CHECK.real, 20), alien = r.sample(TT.PHONICS_CHECK.alien, 20); const sec1 = r.shuffle(real.slice(0, 10).map((w) => [w, 0]).concat(alien.slice(0, 10).map((w) => [w, 1]))); const sec2 = r.shuffle(real.slice(10).map((w) => [w, 0]).concat(alien.slice(10).map((w) => [w, 1]))); return sec1.concat(sec2).map(([w, a], i) => ({ skillId: 'ph.check', q: Q.read({ prompt: a ? 'Read this alien word to your grown-up.' : 'Read this word to your grown-up.', word: w, big: w, bigCls: 'readword' + (a ? ' alien' : ''), alien: !!a }), sec: i < 20 ? 'Section 1' : 'Section 2' })); } },
    { id: 'eleven.gl.maths', group: '11+ grammar school style', name: 'Maths (paper style)', desc: '25 multiple-choice and written questions, 30 minutes. You can go back.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 30, style: 'paper', build: (r, ctx) => genFrom(r, pool(['maths'], Math.min(ctx.year, 5) - 1, 6), 25, { year: 5 }, 'Maths', ctx.prog) },
    { id: 'eleven.gl.english', group: '11+ grammar school style', name: 'English (paper style)', desc: 'Comprehension, vocabulary, spelling and grammar. 30 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 30, style: 'paper', build: (r, ctx) => passageItems(r, [Math.min(ctx.year + 1, 5), Math.min(ctx.year + 1, 6)], 6, 'Reading', ctx.prog).concat(genFrom(r, pool(['grammar', 'spelling'], 3, 6).concat(pool(['reading'], 4, 6, ['r.p'])), 14, { year: 5, noAudio: true }, 'Vocabulary, spelling and grammar', ctx.prog)) },
    { id: 'eleven.gl.vr', group: '11+ grammar school style', name: 'Verbal reasoning (paper style)', desc: '25 questions, 20 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 20, style: 'paper', build: (r, ctx) => genFrom(r, TT.skills.filter((s) => s.subj === 'reasoning' && !TT.NVR_STRANDS.includes(s.strand) && s.y >= 3), 25, { year: 5 }, 'Verbal reasoning', ctx.prog) },
    { id: 'eleven.gl.nvr', group: '11+ grammar school style', name: 'Non-verbal reasoning (paper style)', desc: '20 questions, 15 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 15, style: 'paper', build: (r, ctx) => genFrom(r, TT.skills.filter((s) => TT.NVR_STRANDS.includes(s.strand)), 20, { year: 5 }, 'Non-verbal reasoning', ctx.prog) },
    { id: 'eleven.iseb', group: '11+ independent school style', name: 'On-screen adaptive test', desc: 'Like the ISEB Pre-Test: maths, English and reasoning, multiple choice. It gets harder when you get it right, and there is no going back. 40 minutes.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 40, style: 'adaptive', sections: [['Maths', ['maths'], 12], ['English', ['grammar', 'spelling', 'reading'], 12], ['Verbal reasoning', ['reasoning:vr'], 8], ['Non-verbal reasoning', ['reasoning:nvr'], 8]] },
    { id: 'eleven.writing', group: '11+ grammar school style', name: 'Creative writing task', desc: 'Write on paper for 30 minutes, then a grown-up marks it with a checklist.', flag: 'elevenPlus', minY: 4, maxY: 6, minutes: 30, style: 'writing', level: 11 },
  ]);
  TT.testById = Object.fromEntries(T.map((t) => [t.id, t]));

  TT.testsFor = function (child, now) {
    const y = TT.childYear(child, now), st = child.settings || {};
    return T.filter((t) => y >= t.minY && y <= t.maxY && (!t.flag || st[t.flag]));
  };

  /* adaptive picker: next question at a difficulty level (year) */
  TT.adaptiveNext = function (r, test, secIdx, level, prog, used) {
    const [name, subs] = test.sections[secIdx];
    const skills = TT.skills.filter((s) => subs.some((x) => (x === 'reasoning:vr' ? s.subj === 'reasoning' && !TT.NVR_STRANDS.includes(s.strand) : x === 'reasoning:nvr' ? TT.NVR_STRANDS.includes(s.strand) : s.subj === x)) && !s.id.startsWith('r.p'));
    let near = skills.filter((s) => s.y === level);
    for (let d = 1; !near.length && d < 6; d++) near = skills.filter((s) => Math.abs(s.y - level) <= d);
    for (let g = 0; g < 20; g++) {
      const s = r.pick(near);
      const q = E.fresh(s, r, { year: level, noAudio: true, typing: false }, prog, used || new Set());
      if (!q || Array.isArray(q) || q.type !== 'choice' || (q._rep && g < 15)) continue;
      return { skillId: s.id, q, sec: name, lvl: level };
    }
    return null;
  };
})();
