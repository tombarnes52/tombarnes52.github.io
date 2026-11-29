/* weekly.js — the school's weekly spelling list: a grown-up types the words in, the child practises them and sits a mock test */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q;
  const W = (TT.weekly = {});
  const DAY = 864e5;
  W.TEST_ID = 'wspell';
  W.MAX_WORDS = 30;
  W.DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  // shown in the grown-ups' test history; deliberately not in TT.TESTS, so it is not listed with the practice papers
  TT.testById[W.TEST_ID] = { id: W.TEST_ID, name: 'Weekly spelling test (practice)', group: 'Weekly spellings', desc: '' };

  // Words that keep a capital letter. Anything else is stored in lower case, because tablets
  // capitalise the first letter of each line and the school list is almost always lower case.
  const CAPS = new Map();
  for (const k of Object.keys(TT.SPELL_SENT || {})) if (/[A-Z]/.test(k)) CAPS.set(k.toLowerCase(), k);
  // (not March or May: as spelling words those are usually "march" and "may")
  'January February April June July August September October November December England Scotland Wales Ireland Britain London'.split(' ').forEach((k) => CAPS.set(k.toLowerCase(), k));

  const cleanWord = (x) => {
    let w = String(x || '').replace(/[‘’ʼ`]/g, "'").replace(/^[\s\d.)\-•*·]+/, '').replace(/[^A-Za-z'\-]/g, '').replace(/^['\-]+|['\-]+$/g, '');
    if (!w) return '';
    if (w === 'I' || w === 'i') return 'I';
    const lw = w.toLowerCase();
    return CAPS.get(lw) || lw;
  };

  /* Parse what the grown-up typed: one word per line, or several separated by commas or spaces.
     A line can carry its own sentence: "because: I stayed in because it rained." */
  W.parse = function (text) {
    const out = [], seen = new Set();
    for (let line of String(text || '').split(/\r?\n/)) {
      line = line.trim();
      if (!line) continue;
      const m = line.match(/^(.+?)\s*(?::|=|\s[-–—]\s)\s*(.+)$/);
      const pieces = m ? [[m[1], m[2].trim()]] : line.split(/[,;\t]+|\s+/).map((p) => [p, '']);
      for (const [raw, sent] of pieces) {
        const w = cleanWord(raw);
        if (!w || w.length > 24 || seen.has(w.toLowerCase())) continue;
        seen.add(w.toLowerCase());
        out.push(sent ? { w, s: sent.slice(0, 160) } : { w });
        if (out.length >= W.MAX_WORDS) return out;
      }
    }
    return out;
  };
  // back into the text box format, for editing; built-in sentences are shown too, so they can be changed
  W.format = (words) => (words || []).map((x) => { const s = W.sentence(x); return s ? `${x.w}: ${s}` : x.w; }).join('\n');

  // the grown-up's own sentence, else one from the app's word lists
  W.sentence = (it) => it.s || (TT.SPELL_SENT || {})[it.w] || (TT.SPELL_SENT || {})[String(it.w).toLowerCase()] || (TT.SPELL_SENT_MORE || {})[String(it.w).toLowerCase()] || '';
  // how a word is read out: the word, a sentence with the word in it, then the word again
  W.sayParts = (it) => { const s = W.sentence(it); return s ? [it.w, s, it.w] : [it.w, it.w]; };
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* attempts: prog.wa = [{ id, t, u, l: list id, w: word, ok: 1 | 0.5 | 0, m: mode }] */
  W.log = function (prog, it, ok, mode, now) {
    now = now || Date.now();
    prog.wa = prog.wa || [];
    prog.wa.push({ id: TT.uid(), t: now, u: now, l: it.l, w: it.w, ok, m: mode });
    if (prog.wa.length > 3000) prog.wa = prog.wa.slice(-3000);
  };
  const attempts = (prog, l, w) => (prog.wa || []).filter((a) => a.l === l && a.w === w);
  // 0 = look at it first, 1 = choose the right spelling, 2+ = spell it from listening.
  // Spelling it from listening right first time jumps straight to 2, so known words move on quickly.
  W.level = function (prog, l, w) {
    let lv = 0;
    for (const a of attempts(prog, l, w)) {
      if (a.ok === 1) lv = Math.min(3, a.m === 'listen' || a.m === 'test' ? Math.max(lv + 1, 2) : lv + 1);
      else if (a.ok === 0) lv = Math.max(0, lv - 1);
    }
    return lv;
  };
  W.tried = (prog, l, w) => attempts(prog, l, w).length > 0;
  // learnt = the last two times it was spelt without seeing it, it was right first time
  W.learnt = function (prog, l, w) {
    const hard = attempts(prog, l, w).filter((a) => a.m === 'listen' || a.m === 'test');
    return hard.length >= 2 && hard.slice(-2).every((a) => a.ok === 1);
  };
  W.wordStats = function (prog, list) {
    return (list.words || []).map((x) => {
      const at = attempts(prog, list.id, x.w);
      const first = at.filter((a) => a.ok === 1).length;
      return { w: x.w, n: at.length, first, learnt: W.learnt(prog, list.id, x.w), level: W.level(prog, list.id, x.w), last: at.length ? at[at.length - 1] : null };
    });
  };
  W.summary = function (prog, list) {
    const ws = W.wordStats(prog, list), tests = (prog.tests || []).filter((t) => t.test === W.TEST_ID && t.l === list.id);
    return { words: ws, learnt: ws.filter((x) => x.learnt).length, started: ws.filter((x) => x.n).length, total: ws.length, tests, best: tests.reduce((b, t) => (!b || t.score > b.score ? t : b), null), last: tests[tests.length - 1] || null };
  };

  // the next test day on or after today (school days only), as a timestamp at midnight
  W.testDate = function (list, now) {
    if (!list || !list.day) return null;
    const d = new Date(now || Date.now()); d.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) { if (d.getDay() === list.day) return d.getTime(); d.setDate(d.getDate() + 1); }
    return null;
  };
  W.whenText = function (list, now) {
    const t = W.testDate(list, now); if (t == null) return '';
    const today = new Date(now || Date.now()); today.setHours(0, 0, 0, 0);
    const n = Math.round((t - today.getTime()) / DAY);
    return n === 0 ? 'Test today' : n === 1 ? 'Test tomorrow' : `Test on ${W.DAYS[list.day]}`;
  };

  /* Build a practice session. Items are made into questions one at a time (W.question), so a
     word answered well earlier in the session comes back harder. */
  W.buildPractice = function (child, prog, r, opts) {
    opts = opts || {};
    const L = child.wk, out = [];
    if (!L || !L.words || !L.words.length) return out;
    const stats = W.wordStats(prog, L);
    const todo = r.shuffle(stats.filter((s) => !s.learnt)).sort((a, b) => a.level - b.level);
    const done = r.shuffle(stats.filter((s) => s.learnt));
    const find = (w) => L.words.find((x) => x.w === w);
    const n = opts.n || Math.min(16, Math.max(8, L.words.length + 2));
    for (const s of todo) out.push({ w: s.w, s: find(s.w).s, l: L.id });
    // a second go at the newest words, then a quick check of ones already learnt
    for (const s of todo.filter((x) => x.level <= 1)) if (out.length < n) out.push({ w: s.w, s: find(s.w).s, l: L.id });
    for (const s of done) if (out.length < n) out.push({ w: s.w, s: find(s.w).s, l: L.id });
    let items = out.slice(0, Math.max(n, todo.length));
    // plus up to three words from last week that were not learnt yet
    const old = (child.wkOld || [])[0];
    if (old && old.words) {
      const miss = r.shuffle(old.words.filter((x) => !W.learnt(prog, old.id, x.w) && !L.words.some((y) => y.w === x.w))).slice(0, 3);
      for (const x of miss) items.splice(r.int(1, items.length), 0, { w: x.w, s: x.s, l: old.id, old: true });
    }
    // keep repeats of the same word apart
    for (let g = 0; g < 30; g++) {
      let bad = -1;
      for (let i = 1; i < items.length; i++) if (items[i].w === items[i - 1].w) { bad = i; break; }
      if (bad < 0) break;
      const [x] = items.splice(bad, 1); items.splice(Math.min(items.length, bad + 2 + r.int(0, 2)), 0, x);
    }
    return items;
  };
  W.buildTest = (child, r) => (child.wk && child.wk.words ? r.shuffle(child.wk.words.map((x) => ({ w: x.w, s: x.s, l: child.wk.id }))) : []);

  W.modeFor = function (prog, it, ctx) {
    if (ctx.mock) return 'test';
    if (it.force) return ctx.noAudio && it.force === 'listen' ? 'look' : it.force;
    if (it.old) return ctx.noAudio ? 'look' : 'listen';
    const lv = W.level(prog, it.l, it.w);
    // from Year 2, a word never tried before starts with a go from listening ("have a go");
    // a wrong answer then leads to look, cover, write
    if (lv <= 0 && !ctx.noAudio && ctx.year >= 2 && !W.tried(prog, it.l, it.w)) { it.pre = true; return 'listen'; }
    if (lv <= 0) return 'look';
    if (lv === 1) return 'choose';
    return ctx.noAudio ? 'look' : 'listen';
  };

  W.question = function (r, it, mode, ctx) {
    const w = it.w, sent = W.sentence(it);
    const blank = sent ? sent.replace(new RegExp('\\b' + reEsc(w) + '\\b', w === 'I' ? '' : 'i'), '____') : '';
    const sub = blank && blank !== sent ? blank : '';
    const say = `${w}. ${sent ? sent + ' ' : ''}${w}.`;
    const hint = w.length > 2 ? `It starts with "${w.slice(0, w.length > 5 ? 2 : 1)}".` : 'Listen again and sound it out.';
    if (mode === 'choose') {
      const wrong = TT.misspell(r, w, 3).filter((x) => x.toLowerCase() !== w.toLowerCase());
      if (wrong.length >= 2) return Object.assign(Q.mc(r, { prompt: 'Which is the right spelling?', say: `Which is the right spelling of: ${w}?`, speak: true, sub, correct: w, wrong, n: ctx.year <= 1 ? 3 : 4, cls: 'words', noReadOpts: true, hint: 'Look carefully at each letter.' }), { mode });
      mode = ctx.noAudio ? 'look' : 'listen';
    }
    const base = {
      mode, answer: w, say, sayParts: W.sayParts(it), hint, spell: true,
      prompt: mode === 'look' ? 'Look carefully at this word.' : mode === 'test' ? 'Listen, then write the word.' : 'Listen and spell the word.',
      speak: mode !== 'look', peek: mode === 'look', sub: mode === 'test' ? '' : sub,
    };
    if (ctx.typing) return Q.text(base);
    const extras = 'aeiouyhrstlnkcwmd'.split('').filter((c) => !w.toLowerCase().includes(c));
    return Q.tiles(r, Object.assign(base, { parts: w.split(''), extra: extras, nExtra: w.length > 6 ? 3 : 2 }));
  };

  /* Show where a wrong spelling went wrong: the letters of the right spelling that were missing or
     misplaced in the attempt are marked, using the longest common subsequence. */
  W.diff = function (given, right) {
    const a = String(given || '').toLowerCase(), b = String(right);
    const bl = b.toLowerCase(), n = a.length, m = b.length;
    const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === bl[j] ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1]);
    const keep = new Array(m).fill(false);
    let i = 0, j = 0;
    while (i < n && j < m) { if (a[i] === bl[j]) { keep[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return b.split('').map((ch, k) => ({ ch, ok: keep[k] }));
  };
})();
