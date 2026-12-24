// Every skill has a lesson; every worked solution is arithmetically right and ends on the question's own answer
const TT = require('./load')();
const N = Number(process.env.N || 250);
let bad = 0; const flag = (m) => { bad++; if (bad < 25) console.log('FAIL', m); };
for (const s of TT.skills) { const l = TT.LESSONS[s.id]; if (!l || l.length < 1) flag('no lesson for ' + s.id); else l.forEach((x) => { if (x.length > 125) flag('step too long: ' + s.id + ' ' + x); if (!/[.?!:")]$|\.\.\.$/.test(x)) flag('no end mark: ' + s.id + ' ' + x); }); }
for (const id of Object.keys(TT.LESSONS)) if (!TT.skillById[id]) flag('lesson for unknown skill ' + id);
const strip = (h) => String(h).replace(/<span[^>]*class="fr[^"]*"[^>]*>\s*<span>(.*?)<\/span>\s*<span>(.*?)<\/span>\s*<\/span>/g, ' $1/$2').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const numsOf = (x) => (String(x).replace(/,(?=\d{3})/g, '').replace(/−/g, '-').match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
let checked = 0, none = {}, eq = 0, long = 0;
for (const id of Object.keys(TT.WORK)) {
  const s = TT.skillById[id]; if (!s) { flag('working for unknown skill ' + id); continue; }
  let miss = 0, got = 0;
  for (let i = 0; i < N; i++) {
    const q = s.gen(TT.R(TT.mulberry(i * 131 + s.order)), { year: s.y }); if (!q) continue;
    const w = TT.working(id, q); if (!w) { miss++; continue; } got++; checked++;
    if (w.length > 6) long++;
    const o = q.type === 'choice' ? q.options.find((x) => x.k === q.answer) : null, ans = o ? strip(o.h || o.t) : null, last = w[w.length - 1];
    if (o && !/^[\d,.\s/£p%°a-z²³]*\d/.test(ans)) { if (!last.toLowerCase().includes(ans.toLowerCase())) flag(id + ' ends "' + last + '" but answer is ' + ans); }
    else {
      const A = o ? numsOf(ans) : [Number(q.answer)], L = numsOf(last);
      let ok = A.every((a) => L.some((x) => Math.abs(x - a) < 1e-9));
      if (!ok && q.prefix === '£') ok = L.some((x) => Math.abs(x - Number(q.answer)) < 1e-9);
      if (!ok) flag(id + ' | ' + strip(q.big || q.ph || q.prompt) + ' | ends "' + last + '" but answer is ' + (ans || q.answer));
    }
    // every "a op b = c" inside the steps must be true
    for (const st of w) for (const m of st.replace(/,(?=\d{3})/g, '').replace(/£(\d+)\.(\d\d)/g, '$1.$2').matchAll(/(?<![\d/.+−×÷=] ?)(−?\d+(?:\.\d+)?) ([+−×÷]) (−?\d+(?:\.\d+)?) = (−?\d+(?:\.\d+)?)(?![\d/])/g)) {
      const n = (x) => Number(x.replace('−', '-')), a = n(m[1]), b = n(m[3]), r = n(m[4]), v = m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '×' ? a * b : a / b; eq++;
      if (Math.abs(v - r) > 1e-6 && !/remainder|left over|time/.test(st)) flag(id + ' wrong sum in step: ' + st);
    }
  }
  if (miss) none[id] = Math.round((100 * miss) / (miss + got)) + '%';
}
console.log('lessons', Object.keys(TT.LESSONS).length, 'of', TT.skills.length, '| worked solutions checked', checked, '| sums inside them', eq, '| over 6 steps', long);
console.log('no worked solution (falls back to the lesson):', JSON.stringify(none));
console.log(bad ? bad + ' problems' : 'all teaching tests passed'); process.exit(bad ? 1 : 0);
