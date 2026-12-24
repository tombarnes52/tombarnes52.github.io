// Generates many questions for every skill and checks them
const load = require('./load');
const files = (process.env.FILES || 'core.js,engine.js,maths.js,phonics.js,spelling.js,sentences.js,grammar.js,reading.js,reasoning.js').split(',');
const TT = load(files);
const N = Number(process.env.N || 300);
const only = process.env.ONLY;
let bad = 0, total = 0;
const problems = {};
function flag(id, msg, q) { bad++; (problems[id] = problems[id] || []).push(msg + ' :: ' + JSON.stringify(q).slice(0, 300)); }
for (const s of TT.skills) {
  if (only && !s.id.startsWith(only)) continue;
  const r = TT.R(TT.mulberry(12345 + s.order));
  let nulls = 0;
  for (let i = 0; i < N; i++) {
    let q;
    try { q = s.gen(r, { year: s.y }); } catch (e) { flag(s.id, 'THROW ' + e.message, null); break; }
    if (!q) { nulls++; continue; }
    const qs = Array.isArray(q) ? q : [q];
    for (const x of qs) {
      total++;
      const txt = (x.prompt || '') + (x.ph || '') + (x.big || '');
      if (!txt) flag(s.id, 'no prompt', x);
      if (/undefined|NaN|\[object/.test(JSON.stringify(x))) flag(s.id, 'undefined/NaN', x);
      if (x.type === 'choice') {
        if (!x.options || x.options.length < 2) flag(s.id, 'too few options', x);
        const keys = x.options.map((o) => (o.h ? 'h' + o.h : 't' + o.t));
        if (new Set(keys).size !== keys.length) flag(s.id, 'dup options', x);
        if (!x.options.some((o) => o.k === x.answer)) flag(s.id, 'answer missing', x);
        if (x.options.some((o) => o.t === '' && !o.h)) flag(s.id, 'empty option', x);
      } else if (x.type === 'number') {
        if (typeof x.answer !== 'number' || !isFinite(x.answer)) flag(s.id, 'bad number answer', x);
        if (x.answer < 0 && !x.neg) flag(s.id, 'negative answer without neg', x);
        if (!Number.isInteger(x.answer) && !x.decimal) flag(s.id, 'decimal answer without decimal flag', x);
        if (!TT.check(x, String(x.answer))) flag(s.id, 'check fails on own answer', x);
      } else if (x.type === 'text') {
        if (!TT.check(x, x.answer)) flag(s.id, 'text check fails', x);
      } else if (x.type === 'tiles') {
        if (!x.parts.every((p) => x.tiles.includes(p))) flag(s.id, 'tiles missing parts', x);
        if (x.parts.join('') !== x.answer.replace(/ /g, '')) flag(s.id, 'tiles parts != answer', x);
      } else if (x.type === 'order') {
        if (new Set(x.items).size !== x.items.length) flag(s.id, 'order dup items', x);
      }
    }
  }
  if (nulls > N * 0.5) flag(s.id, 'too many nulls ' + nulls, null);
}
console.log('skills', TT.skills.length, 'questions', total, 'problems', bad);
for (const id in problems) { console.log('\n' + id + ' (' + problems[id].length + ')'); problems[id].slice(0, 3).forEach((p) => console.log('  ' + p)); }
const by = {};
for (const s of TT.skills) { const k = s.subj + ' Y' + s.y; by[k] = (by[k] || 0) + 1; }
console.log(JSON.stringify(by));
process.exit(bad ? 1 : 0);
