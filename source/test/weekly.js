// Tests for the weekly school spelling lists (weekly.js)
const assert = require('assert');
const TT = require('./load')(['core.js', 'engine.js', 'maths.js', 'phonics.js', 'spelling.js', 'sentences.js', 'grammar.js', 'reading.js', 'reasoning.js', 'tests.js', 'weekly.js']);
const W = TT.weekly, E = TT.engine;
let fails = 0;
const t = (name, fn) => { try { fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '\n     ', e.message); } };
const words = (l) => JSON.parse(JSON.stringify(l.map((x) => x.w)));
const plainObj = (x) => JSON.parse(JSON.stringify(x));

t('one per line, tablet capitals lowered, proper nouns kept', () => {
  assert.deepStrictEqual(words(W.parse('Because\nFriend\n  people \nmonday\nFebruary\ni')), ['because', 'friend', 'people', 'Monday', 'February', 'I']);
});
t('commas, numbering, bullets, duplicates, punctuation', () => {
  assert.deepStrictEqual(words(W.parse('1. said, says\n2) were;was\n• they.\n- said\ncould  should would')), ['said', 'says', 'were', 'was', 'they', 'could', 'should', 'would']);
});
t('own sentence after a colon or a spaced dash', () => {
  const l = W.parse('because: I stayed in because it rained.\nfriend - My friend is kind.\nx-ray');
  assert.deepStrictEqual(plainObj(l), [{ w: 'because', s: 'I stayed in because it rained.' }, { w: 'friend', s: 'My friend is kind.' }, { w: 'x-ray' }]);
});
t('apostrophes and curly quotes', () => {
  assert.deepStrictEqual(words(W.parse("don’t\ncan't\n'quoted'")), ["don't", "can't", 'quoted']);
});
t('limit of 30 words', () => { assert.strictEqual(W.parse(Array.from({ length: 40 }, (_, i) => 'word' + 'abcdefghij'[Math.floor(i / 10)] + 'abcdefghij'[i % 10]).join('\n')).length, 30); });
t('format round trip keeps words and the sentences they are read with', () => {
  const l = W.parse('because: I stayed in because of rain.\nfriend\nzzz'), back = W.parse(W.format(l));
  assert.deepStrictEqual(words(back), words(l));
  back.forEach((x, i) => assert.strictEqual(W.sentence(x), W.sentence(l[i])));
  assert.strictEqual(back[2].s, undefined);
});

const child = { id: 'c1', name: 'Test', year: 3, settings: { typing: true }, wk: { id: 'L1', set: Date.now(), day: 5, words: W.parse('because\nfriend\npeople\nsaid\nqueue\nwhole') } };
const prog = E.newProgress();
const R = (k) => TT.R(TT.mulberry(k));
const ctx = { year: 3, typing: true, noAudio: false };

t('Year 2 and up: a new word starts with a go from listening; known words jump ahead', () => {
  const p = E.newProgress(), it = { w: 'friend', l: 'L1' };
  assert.strictEqual(W.modeFor(p, it, ctx), 'listen'); assert.strictEqual(it.pre, true);
  W.log(p, it, 1, 'listen'); assert.strictEqual(W.level(p, 'L1', 'friend'), 2); assert.strictEqual(W.modeFor(p, { w: 'friend', l: 'L1' }, ctx), 'listen');
  W.log(p, it, 1, 'listen'); assert.strictEqual(W.learnt(p, 'L1', 'friend'), true);
  const it2 = { w: 'people', l: 'L1' }; W.modeFor(p, it2, ctx); W.log(p, it2, 0, 'listen');
  assert.strictEqual(W.modeFor(p, { w: 'people', l: 'L1' }, ctx), 'look');
  assert.strictEqual(W.modeFor(E.newProgress(), { w: 'x', l: 'L1' }, { year: 3, typing: true, noAudio: true }), 'look');
});
t('Year 1: new words start with look, then choose, then listen', () => {
  const ctx = { year: 1, typing: false, noAudio: false };
  const it = { w: 'because', l: 'L1' };
  assert.strictEqual(W.modeFor(prog, it, ctx), 'look');
  W.log(prog, it, 1, 'look'); assert.strictEqual(W.modeFor(prog, it, ctx), 'choose');
  W.log(prog, it, 1, 'choose'); assert.strictEqual(W.modeFor(prog, it, ctx), 'listen');
  W.log(prog, it, 0, 'listen'); assert.strictEqual(W.modeFor(prog, it, ctx), 'choose');
  assert.strictEqual(W.modeFor(prog, it, { year: 1, typing: true, noAudio: true }), 'choose');
});
t('learnt needs two right-first-time spellings from listening, in a row', () => {
  const it = { w: 'because', l: 'L1' };
  assert.strictEqual(W.learnt(prog, 'L1', 'because'), false);
  W.log(prog, it, 1, 'listen'); assert.strictEqual(W.learnt(prog, 'L1', 'because'), false);
  W.log(prog, it, 0.5, 'listen'); assert.strictEqual(W.learnt(prog, 'L1', 'because'), false);
  W.log(prog, it, 1, 'listen'); W.log(prog, it, 1, 'test'); assert.strictEqual(W.learnt(prog, 'L1', 'because'), true);
  const sm = W.summary(prog, child.wk); assert.strictEqual(sm.learnt, 1); assert.strictEqual(sm.total, 6);
});
t('practice session: every unlearnt word, no repeats side by side, last week carried over', () => {
  child.wkOld = [{ id: 'L0', set: Date.now() - 7 * 864e5, day: 5, words: W.parse('door\nfloor\npoor') }];
  for (let k = 0; k < 30; k++) {
    const items = W.buildPractice(child, prog, R(k));
    const ws = items.map((x) => x.w);
    for (const w of ['friend', 'people', 'said', 'queue', 'whole']) assert(ws.includes(w), 'missing ' + w);
    for (let i = 1; i < ws.length; i++) assert.notStrictEqual(ws[i], ws[i - 1], 'repeat side by side: ' + ws.join(','));
    assert(items.filter((x) => x.old).length === 3);
    assert(items.length <= 16 + 3);
  }
});
t('questions for every mode and word are well formed', () => {
  for (const it of child.wk.words.map((x) => ({ w: x.w, s: x.s, l: 'L1' }))) {
    for (const mode of ['look', 'choose', 'listen', 'test']) for (const typing of [true, false]) {
      const q = W.question(R(3), it, mode, { year: 1, typing, noAudio: false, mock: mode === 'test' });
      assert(q.say && q.say.includes(it.w), 'say ' + it.w);
      if (q.type === 'choice') {
        const right = q.options.find((o) => o.k === q.answer);
        assert.strictEqual(right.t, it.w);
        assert(q.options.length >= 3 && q.options.every((o) => o === right || o.t.toLowerCase() !== it.w.toLowerCase()));
      } else {
        assert(TT.check(q, it.w), 'own answer accepted: ' + it.w + ' ' + q.type);
        assert(TT.check(q, it.w.toUpperCase()) || q.type === 'choice', 'case-insensitive: ' + it.w);
        assert(!TT.check(q, it.w + 'e'), 'wrong spelling rejected');
        if (q.type === 'tiles') { const pool = q.tiles.slice(); for (const ch of it.w) { const i = pool.indexOf(ch); assert(i >= 0, 'tile missing ' + ch); pool.splice(i, 1); } }
        if (mode === 'test') assert.strictEqual(q.sub, '');
        if (q.sub) assert(!q.sub.toLowerCase().includes(it.w.toLowerCase()), 'sentence gives the word away: ' + q.sub);
      }
    }
  }
});
t('sentence fallback from the built-in lists', () => { assert.ok(W.sentence({ w: 'because' }).includes('because')); assert.ok(W.sentence({ w: 'rain' }).includes('rain')); assert.strictEqual(W.sentence({ w: 'zzz' }), ''); assert.strictEqual(W.sentence({ w: 'rain', s: 'Own one with rain.' }), 'Own one with rain.'); });
t('every sentence in the word bank contains its word, is short, and ends properly', () => {
  const M = TT.SPELL_SENT_MORE, keys = Object.keys(M);
  assert(keys.length > 500, 'bank size ' + keys.length);
  for (const k of keys) {
    const sent = M[k], re = new RegExp("(^|[^A-Za-z'])" + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "($|[^A-Za-z'])", 'i');
    assert(re.test(sent), `"${k}" not in: ${sent}`);
    assert(sent.split(' ').length <= 12, 'too long: ' + sent);
    assert(/[.!?]$/.test(sent), 'no full stop: ' + sent);
    assert(/^[A-Z]/.test(sent), 'no capital: ' + sent);
  }
});
t('word, sentence, word', () => {
  assert.deepStrictEqual(JSON.parse(JSON.stringify(W.sayParts({ w: 'rain' }))), ['rain', 'The rain made big puddles.', 'rain']);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(W.sayParts({ w: 'zzz' }))), ['zzz', 'zzz']);
  const q = W.question(R(1), { w: 'train', l: 'L1' }, 'test', { year: 3, typing: true });
  assert.strictEqual(q.sayParts.length, 3); assert.strictEqual(q.sayParts[1], 'We went to the seaside on a train.');
});
t('may and march stay lower case', () => { assert.deepStrictEqual(words(W.parse('May\nMarch\nJune')), ['may', 'march', 'June']); });
t('diff marks the tricky letters', () => {
  const show = (g, w) => W.diff(g, w).map((x) => (x.ok ? x.ch : '[' + x.ch + ']')).join('');
  assert(['bec[a]use', 'beca[u]se'].includes(show('becuase', 'because')));
  assert.strictEqual(show('frend', 'friend'), 'fr[i]end');
  assert.strictEqual(show('', 'said'), '[s][a][i][d]');
  assert.strictEqual(show('people', 'people'), 'people');
});
t('test day text', () => {
  const fri = new Date(2026, 10, 27, 15).getTime(), thu = new Date(2026, 10, 26, 9).getTime(), mon = new Date(2026, 10, 23).getTime();
  assert.strictEqual(W.whenText({ day: 5 }, fri), 'Test today');
  assert.strictEqual(W.whenText({ day: 5 }, thu), 'Test tomorrow');
  assert.strictEqual(W.whenText({ day: 5 }, mon), 'Test on Friday');
  assert.strictEqual(W.whenText({ day: 0 }, mon), '');
});
t('attempts on two devices merge without loss', () => {
  const a = E.newProgress(), b = E.newProgress();
  W.log(a, { w: 'said', l: 'L1' }, 1, 'listen', 1000); W.log(b, { w: 'said', l: 'L1' }, 1, 'listen', 2000); W.log(b, { w: 'were', l: 'L1' }, 0, 'look', 3000);
  const m = E.mergeProgress(a, b);
  assert.strictEqual(m.wa.length, 3);
  assert.strictEqual(W.learnt(m, 'L1', 'said'), true);
  assert.strictEqual(E.mergeProgress(E.newProgress(), E.newProgress()).wa, undefined);
});
console.log(fails ? `\n${fails} failed` : '\nall weekly tests passed');
process.exit(fails ? 1 : 0);
