/* maths.js — maths skills Reception to Year 6 */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q, S = TT.S;
  const add = (d) => TT.skill(Object.assign({ subj: 'maths' }, d));

  /* ---- helpers ---- */
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  TT.words = function (n) {
    const u100 = (x) => (x < 20 ? ONES[x] : TENS[Math.floor(x / 10)] + (x % 10 ? '-' + ONES[x % 10] : ''));
    const u1000 = (x) => { const h = Math.floor(x / 100), r = x % 100; let s = ''; if (h) s = ONES[h] + ' hundred'; if (r) s += (h ? ' and ' : '') + u100(r); return s; };
    if (n === 0) return 'zero';
    const parts = [], m = Math.floor(n / 1e6), th = Math.floor((n % 1e6) / 1000), rest = n % 1000;
    if (m) parts.push(u1000(m) + ' million');
    if (th) parts.push(u1000(th) + ' thousand');
    if (rest) parts.push((parts.length && rest < 100 ? 'and ' : '') + u1000(rest));
    return parts.join(parts.length > 1 && rest >= 100 ? ', ' : ' ').replace(' , ', ', ');
  };
  TT.frac = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
  TT.mixed = (w, n, d) => `<span class="mixed">${w}${TT.frac(n, d)}</span>`;
  const DEN = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 7: ['seventh', 'sevenths'], 8: ['eighth', 'eighths'], 9: ['ninth', 'ninths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'], 100: ['hundredth', 'hundredths'] };
  // a place in the number whose digit is not 0 and appears only once, so "the value of the 7" can only mean one digit
  const soloDigit = (r, s) => { const ok = s.split('').map((d, i) => i).filter((i) => s[i] !== '0' && s.split(s[i]).length === 2); return ok.length ? r.pick(ok) : -1; };
  TT.fracWords = (n, d) => (DEN[d] ? (n === 1 ? 'one ' + DEN[d][0] : TT.words(n) + ' ' + DEN[d][1]) : n + ' over ' + d);
  const fopt = (n, d) => ({ h: TT.frac(n, d), t: n + '/' + d, v: n / d });
  const fq = (r, o) => { const cv = o.correct.v; if (cv != null) o.wrong = o.wrong.filter((w) => w.v == null || Math.abs(w.v - cv) > 1e-9); return Q.mc(r, o); };
  const near = (r, ans, spread, k, min, step) => {
    step = step || 1; min = min == null ? 0 : min;
    const out = new Set();
    let g = 0;
    while (out.size < k && g++ < 100) { const v = ans + r.sign() * step * r.int(1, spread); if (v !== ans && v >= min) out.add(v); }
    return [...out];
  };
  const OBJ = [['🍎', 'apples'], ['⭐', 'stars'], ['🐟', 'fish'], ['🚗', 'cars'], ['🌸', 'flowers'], ['🎈', 'balloons'], ['🐞', 'ladybirds'], ['🍪', 'biscuits'], ['⚽', 'balls'], ['🦆', 'ducks'], ['🧁', 'cakes'], ['🐝', 'bees']];
  const emo = (e, n, cls) => `<div class="emojis ${cls || ''}">${Array.from({ length: n }, () => `<span>${e}</span>`).join('')}</div>`;
  const NAMES = ['Amara', 'Ben', 'Chloe', 'Dev', 'Ella', 'Finn', 'Grace', 'Harry', 'Isla', 'Jack', 'Kai', 'Layla', 'Max', 'Nia', 'Omar', 'Priya', 'Ravi', 'Sophie', 'Theo', 'Zara'];
  const name = (r) => r.pick(NAMES);
  const choiceNum = (r, prompt, ans, o) => Q.mc(r, Object.assign({ prompt, correct: String(ans), wrong: near(r, ans, o && o.spread ? o.spread : 2, 5, o && o.min != null ? o.min : 0, o && o.step).map(String), sort: 'num', n: (o && o.n) || 3 }, o || {}));
  const num = (prompt, answer, o) => Q.num(Object.assign({ prompt, answer }, o || {}));
  const col = (a, b, op) => { const w = Math.max(String(a).length, String(b).length) + 1; return `<pre class="column">${String(a).padStart(w)}\n${op}${String(b).padStart(w - 1)}\n${'─'.repeat(w)}</pre>`; };
  const pick2 = (r, n) => { const a = r.int(0, n - 1); let b = r.int(0, n - 2); if (b >= a) b++; return [a, b]; };

  /* ================= Counting and place value ================= */
  const PV = 'Counting and place value';
  add({ id: 'm.pv.count10', strand: PV, y: 0, title: 'Counting to 10', gen: (r) => {
    const [e, nm] = r.pick(OBJ), n = r.int(2, 10);
    return choiceNum(r, `How many ${nm} can you count?`, n, { vis: emo(e, n), hint: 'Touch each one as you count. Count each one only once.', explain: `There are ${n} ${nm}.` });
  } });
  add({ id: 'm.pv.more1', strand: PV, y: 0, title: 'One more and one less', gen: (r) => {
    const more = r.chance(0.5), n = more ? r.int(1, 9) : r.int(2, 10), a = more ? n + 1 : n - 1;
    const [e] = r.pick(OBJ);
    return choiceNum(r, `What is one ${more ? 'more' : 'less'} than ${n}?`, a, { vis: emo(e, n), hint: more ? 'Count on one.' : 'Count back one.', explain: `One ${more ? 'more' : 'less'} than ${n} is ${a}.` });
  } });
  add({ id: 'm.pv.order20', strand: PV, y: 0, title: 'Numbers to 20', gen: (r) => {
    const after = r.chance(0.5), n = r.int(1, 19), a = after ? n + 1 : n - 1;
    if (a < 0) return null;
    return choiceNum(r, `What number comes ${after ? 'after' : 'before'} ${n}?`, a, { vis: S.numberLine(0, 20, 1, n, 5), hint: `Find ${n} on the number line, then look ${after ? 'right' : 'left'}.`, explain: `${a} comes ${after ? 'after' : 'before'} ${n}.` });
  } });
  add({ id: 'm.pv.count100', strand: PV, y: 1, title: 'Counting to 100', gen: (r) => {
    const up = r.chance(0.7), start = up ? r.int(5, 95) : r.int(9, 99), seq = [0, 1, 2, 3].map((i) => (up ? start + i : start - i));
    if (seq.some((v) => v < 0 || v > 100)) return null;
    const miss = r.int(1, 3), ans = seq[miss];
    const shown = seq.map((v, i) => (i === miss ? '□' : v)).join(', ');
    return choiceNum(r, `What is the missing number? ${shown}`, ans, { big: shown, hint: up ? 'The numbers go up by one each time.' : 'The numbers go down by one each time.', explain: `The missing number is ${ans}.`, wrong: [ans + 10, ans - 10, ans + 1, ans - 1].filter((v) => v >= 0).map(String) });
  } });
  add({ id: 'm.pv.tensones', strand: PV, y: 1, title: 'Tens and ones', gen: (r) => {
    const t = r.int(1, 9), o = r.int(0, 9), n = t * 10 + o;
    if (r.chance(0.5)) return choiceNum(r, 'What number do these blocks make?', n, { vis: S.blocks(0, t, o), hint: 'Each long stick is 10. Each small cube is 1.', explain: `${t} tens and ${o} ones make ${n}.`, wrong: [o * 10 + t, n + 10, n - 1, n + 1].filter((v) => v > 0 && v !== n).map(String) });
    const askT = r.chance(0.5);
    return choiceNum(r, `How many ${askT ? 'tens' : 'ones'} are in ${n}?`, askT ? t : o, { hint: `In ${n}, the first digit tells you the tens and the last digit tells you the ones.`, explain: `${n} has ${t} tens and ${o} ones.`, wrong: [askT ? o : t, (askT ? t : o) + 1, Math.max(0, (askT ? t : o) - 1)].map(String) });
  } });
  add({ id: 'm.pv.compare', strand: PV, y: 1, title: 'Bigger and smaller', gen: (r) => {
    const a = r.int(10, 99); let b = r.int(10, 99); if (a === b) b = a + 1;
    const big = r.chance(0.5), ans = big ? Math.max(a, b) : Math.min(a, b);
    return Q.mc(r, { prompt: `Which number is ${big ? 'bigger' : 'smaller'}?`, correct: String(ans), wrong: [String(ans === a ? b : a)], n: 2, hint: 'Look at the tens first.', explain: `${ans} is ${big ? 'bigger' : 'smaller'}.` });
  } });
  add({ id: 'm.pv.skip', strand: PV, y: 2, title: 'Counting in 2s, 3s, 5s and 10s', gen: (r) => {
    const st = r.pick([2, 3, 5, 10]), k0 = r.int(0, 8), up = r.chance(0.75);
    const seq = [0, 1, 2, 3, 4].map((i) => st * (up ? k0 + i : k0 + 4 - i));
    const miss = r.int(1, 4), ans = seq[miss];
    const shown = seq.map((v, i) => (i === miss ? '□' : v)).join(', ');
    return num(`What is the missing number? ${shown}`, ans, { big: shown, hint: `The numbers ${up ? 'go up' : 'go down'} in ${st}s.`, explain: `Counting in ${st}s, the missing number is ${ans}.` });
  } });
  add({ id: 'm.pv.partition', strand: PV, y: 2, title: 'Tens and ones in 2-digit numbers', gen: (r) => {
    const t = r.int(1, 9), o = r.int(1, 9), n = t * 10 + o;
    const k = r.int(0, 2);
    if (k === 0) return num(`${n} = ${t * 10} + □`, o, { big: `${n} = ${t * 10} + □`, hint: `${n} is ${t} tens and ${o} ones.`, explain: `${n} = ${t * 10} + ${o}` });
    if (k === 1) return num(`${n} = □ + ${o}`, t * 10, { big: `${n} = □ + ${o}`, hint: `How many tens are in ${n}? Each ten is worth 10.`, explain: `${n} = ${t * 10} + ${o}` });
    if (t === o) return null;
    return num(`What is the value of the ${t} in ${n}?`, t * 10, { hint: `The ${t} is in the tens place.`, explain: `The ${t} is worth ${t} tens, which is ${t * 10}.` });
  } });
  add({ id: 'm.pv.symbols', strand: PV, y: 2, title: 'Using <, > and =', gen: (r) => {
    let a = r.int(10, 99), b = r.int(10, 99), left = String(a), right = String(b);
    if (r.chance(0.25)) { const t = r.int(1, 9) * 10, o = r.int(0, 9); a = t + o; b = a; left = `${t} + ${o}`; right = String(b); if (r.chance(0.5)) { b = a + r.sign(); right = String(b); } }
    else if (r.chance(0.3)) { b = Number(String(a).split('').reverse().join('')); right = String(b); }
    const ans = a < b ? '<' : a > b ? '>' : '=';
    return Q.mc(r, { prompt: `Which sign goes in the box?`, big: `${left} □ ${right}`, say: `Which sign goes in the box? ${left}, box, ${right}`, correct: ans, wrong: ['<', '>', '='], sort: 'keep', n: 3, hint: '< means "is less than". > means "is greater than". The open mouth eats the bigger number.', explain: `${left} ${ans} ${right}` });
  } });
  add({ id: 'm.pv.hundreds', strand: PV, y: 3, title: 'Hundreds, tens and ones', gen: (r) => {
    const h = r.int(1, 9), t = r.int(0, 9), o = r.int(0, 9), n = h * 100 + t * 10 + o;
    const k = r.int(0, 2);
    if (k === 0 && h <= 3) return num('What number do these blocks make?', n, { vis: S.blocks(h, t, o), hint: 'A big square is 100, a stick is 10 and a small cube is 1.', explain: `${h} hundreds, ${t} tens and ${o} ones make ${n}.` });
    const at = soloDigit(r, String(n));
    const d = at < 0 ? 0 : Number(String(n)[at]), v = at < 0 ? 0 : d * Math.pow(10, 2 - at);
    if (k === 1 && at < 0) return null;
    if (k === 1) return Q.mc(r, { prompt: `What is the value of the ${d} in ${n}?`, correct: String(v), wrong: [String(d), String(d * 10), String(d * 100), String(d * 1000)], sort: 'num', hint: 'Which column is the digit in: hundreds, tens or ones?', explain: `The ${d} in ${n} is worth ${v}.` });
    return Q.mc(r, { prompt: `Which number is ${TT.words(n)}?`, say: `Which number is ${TT.words(n)}?`, correct: String(n), wrong: [String(h * 100 + o * 10 + t), String(h * 1000 + t * 10 + o), String(h * 100 + t + o * 10), String(h * 10 + t * 100 + o)].filter((x) => x !== String(n)), hint: 'Write the hundreds first, then the tens, then the ones.', explain: `${TT.cap(TT.words(n))} is ${n}.` });
  } });
  add({ id: 'm.pv.more10', strand: PV, y: 3, title: '10 or 100 more or less', gen: (r) => {
    const n = r.int(101, 989), d = r.pick([10, 100]), more = r.chance(0.5), a = more ? n + d : n - d;
    return num(`What is ${d} ${more ? 'more' : 'less'} than ${n}?`, a, { hint: `Only the ${d === 10 ? 'tens' : 'hundreds'} digit changes (unless it goes past 9 or below 0).`, explain: `${d} ${more ? 'more' : 'less'} than ${n} is ${a}.` });
  } });
  add({ id: 'm.pv.order1000', strand: PV, y: 3, title: 'Ordering numbers to 1000', gen: (r) => {
    const h = r.int(1, 8), set = new Set();
    while (set.size < 4) set.add(h * 100 + r.int(0, 199));
    const items = [...set].sort((a, b) => a - b).map(String);
    return Q.order(r, { prompt: 'Put these numbers in order, smallest first.', items, hint: 'Compare the hundreds, then the tens, then the ones.', explain: 'Smallest to largest: ' + items.join(', ') });
  } });
  add({ id: 'm.pv.skip2', strand: PV, y: 3, title: 'Counting in 4s, 8s, 50s and 100s', gen: (r) => {
    const st = r.pick([4, 8, 50, 100]), k0 = r.int(0, st >= 50 ? 12 : 8);
    const seq = [0, 1, 2, 3, 4].map((i) => st * (k0 + i)), miss = r.int(1, 4), ans = seq[miss];
    const shown = seq.map((v, i) => (i === miss ? '□' : v)).join(', ');
    return num(`What is the missing number? ${shown}`, ans, { big: shown, hint: `The numbers go up in ${st}s.`, explain: `The missing number is ${ans}.` });
  } });
  add({ id: 'm.pv.thousands', strand: PV, y: 4, title: 'Thousands', gen: (r) => {
    const n = r.int(1001, 9899);
    if (r.chance(0.5)) { const more = r.chance(0.5), a = more ? n + 1000 : n - 1000; if (a < 0) return null; return num(`What is 1000 ${more ? 'more' : 'less'} than ${TT.commas(n)}?`, a, { hint: 'Change the thousands digit.', explain: `1000 ${more ? 'more' : 'less'} than ${TT.commas(n)} is ${TT.commas(a)}.` }); }
    const s = String(n), i = soloDigit(r, s), d = i < 0 ? 0 : Number(s[i]);
    if (!d) return null;
    const v = d * Math.pow(10, 3 - i);
    return Q.mc(r, { prompt: `What is the value of the ${d} in ${TT.commas(n)}?`, correct: TT.commas(v), wrong: [1, 10, 100, 1000].map((p) => TT.commas(d * p)), sort: 'num', hint: 'Thousands, hundreds, tens, ones: which column is it in?', explain: `The ${d} is worth ${TT.commas(v)}.` });
  } });
  add({ id: 'm.pv.round', strand: PV, y: 4, title: 'Rounding to 10, 100 and 1000', gen: (r) => {
    const to = r.pick([10, 100, 1000]), n = to === 1000 ? r.int(1001, 9998) : r.int(11, 9989);
    const a = Math.round(n / to) * to;
    return num(`Round ${TT.commas(n)} to the nearest ${TT.commas(to)}.`, a, { hint: `Look at the digit to the right of the ${to === 10 ? 'tens' : to === 100 ? 'hundreds' : 'thousands'}. 5 or more rounds up.`, explain: `${TT.commas(n)} rounded to the nearest ${TT.commas(to)} is ${TT.commas(a)}.` });
  } });
  TT.roman = function (n) {
    const m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let s = ''; for (const [v, l] of m) while (n >= v) { s += l; n -= v; } return s;
  };
  const romanQ = (r, max) => {
    const n = r.int(1, max), rn = TT.roman(n);
    const wrongN = near(r, n, 6, 5, 1);
    if (r.chance(0.5)) return Q.mc(r, { prompt: `What number is ${rn}?`, big: rn, say: 'What number is this Roman numeral?', correct: String(n), wrong: wrongN.map(String), hint: 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000. A smaller letter before a bigger one is taken away.', explain: `${rn} = ${n}` });
    return Q.mc(r, { prompt: `How do you write ${n} in Roman numerals?`, correct: rn, wrong: wrongN.map(TT.roman), hint: 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000.', explain: `${n} = ${rn}` });
  };
  add({ id: 'm.pv.roman', strand: PV, y: 4, title: 'Roman numerals to 100', gen: (r) => romanQ(r, 100) });
  add({ id: 'm.pv.negative', strand: PV, y: 4, title: 'Negative numbers', gen: (r) => {
    const s = r.int(-5, 6), k = r.int(2, 8), back = r.chance(0.6), a = back ? s - k : s + k;
    if (a < -10 || a > 10) return null;
    return num(`Start at ${s}. Count ${back ? 'back' : 'on'} ${k}. Where do you land?`, a, { neg: true, vis: S.numberLine(-10, 10, 1, s, 5), hint: 'Use the number line. Counting back goes left, past zero into negative numbers.', explain: `${s} ${back ? '−' : '+'} ${k} = ${a}` });
  } });
  add({ id: 'm.pv.million', strand: PV, y: 5, title: 'Numbers to a million', gen: (r) => {
    const n = r.int(100000, 999999), s = String(n), i = soloDigit(r, s), d = i < 0 ? 0 : Number(s[i]);
    if (r.chance(0.35)) {
      const w = TT.words(n);
      return Q.mc(r, { prompt: `Which number is ${w}?`, correct: TT.commas(n), wrong: [n + 9000, n - 900, Number(s.slice(0, 3) + '0' + s.slice(4)) || n + 10, n + 90000].filter((x) => x !== n && x > 0).map(TT.commas), hint: 'Write the thousands part first, then the hundreds, tens and ones.', explain: `${TT.cap(w)} = ${TT.commas(n)}` });
    }
    if (!d) return null;
    const v = d * Math.pow(10, 5 - i);
    return Q.mc(r, { prompt: `What is the value of the ${d} in ${TT.commas(n)}?`, correct: TT.commas(v), wrong: [1, 10, 100, 1000, 10000, 100000].map((p) => TT.commas(d * p)), sort: 'num', hint: 'Count the columns from the right: ones, tens, hundreds, thousands, ten thousands, hundred thousands.', explain: `The ${d} is worth ${TT.commas(v)}.` });
  } });
  add({ id: 'm.pv.round5', strand: PV, y: 5, title: 'Rounding big numbers', gen: (r) => {
    const to = r.pick([1000, 10000, 100000]), n = r.int(10001, 989999), a = Math.round(n / to) * to;
    return num(`Round ${TT.commas(n)} to the nearest ${TT.commas(to)}.`, a, { hint: 'Look at the next digit to the right. 5 or more rounds up.', explain: `${TT.commas(n)} → ${TT.commas(a)}` });
  } });
  add({ id: 'm.pv.negctx', strand: PV, y: 5, title: 'Negative numbers in real life', gen: (r) => {
    const s = r.int(-8, 5), k = r.int(3, 12), rise = r.chance(0.5), a = rise ? s + k : s - k;
    if (r.chance(0.4)) { const t2 = r.int(-9, 9); if (t2 === s) return null; return num(`In the morning it was ${s}°C. In the afternoon it was ${t2}°C. How many degrees difference is that?`, Math.abs(t2 - s), { hint: 'Count the steps between the two temperatures on a number line. Count through zero.', explain: `The difference between ${s}°C and ${t2}°C is ${Math.abs(t2 - s)} degrees.` }); }
    return num(`The temperature is ${s}°C. It ${rise ? 'rises' : 'falls'} by ${k} degrees. What is the temperature now?`, a, { neg: true, unit: '°C', hint: rise ? 'Count up from the start temperature.' : 'Count down. Below zero the numbers are negative.', explain: `${s} ${rise ? '+' : '−'} ${k} = ${a}°C` });
  } });
  add({ id: 'm.pv.roman1000', strand: PV, y: 5, title: 'Roman numerals to 1000', gen: (r) => romanQ(r, 1000) });
  add({ id: 'm.pv.tenmillion', strand: PV, y: 6, title: 'Numbers to 10 million', gen: (r) => {
    const n = r.int(1000000, 9999999);
    if (r.chance(0.5)) { const to = r.pick([100000, 1000000]), a = Math.round(n / to) * to; return num(`Round ${TT.commas(n)} to the nearest ${TT.commas(to)}.`, a, { hint: 'Look at the next digit to the right.', explain: `${TT.commas(n)} → ${TT.commas(a)}` }); }
    const s = String(n), i = soloDigit(r, s), d = i < 0 ? 0 : Number(s[i]);
    if (!d) return null;
    const v = d * Math.pow(10, 6 - i);
    return Q.mc(r, { prompt: `What is the value of the ${d} in ${TT.commas(n)}?`, correct: TT.commas(v), wrong: [1, 10, 100, 1000, 10000, 100000, 1000000].map((p) => TT.commas(d * p)), sort: 'num', hint: 'Count the columns from the right.', explain: `The ${d} is worth ${TT.commas(v)}.` });
  } });

  /* ================= Adding and subtracting ================= */
  const AS = 'Adding and subtracting';
  add({ id: 'm.as.add5', strand: AS, y: 0, title: 'Adding small groups', gen: (r) => {
    const [e, nm] = r.pick(OBJ), a = r.int(1, 5), b = r.int(1, 5);
    return choiceNum(r, `${a} ${nm} and ${b} more. How many altogether?`, a + b, { vis: `<div class="groups">${emo(e, a)}<b class="plus">+</b>${emo(e, b)}</div>`, hint: 'Count all of them together.', explain: `${a} + ${b} = ${a + b}` });
  } });
  add({ id: 'm.as.take10', strand: AS, y: 0, title: 'Taking away', gen: (r) => {
    const [e, nm] = r.pick(OBJ), a = r.int(3, 10), b = r.int(1, a - 1);
    const vis = `<div class="emojis">${Array.from({ length: a }, (_, i) => `<span class="${i >= a - b ? 'gone' : ''}">${e}</span>`).join('')}</div>`;
    return choiceNum(r, `There are ${a} ${nm}. ${b} ${b === 1 ? 'goes' : 'go'} away. How many are left?`, a - b, { vis, hint: 'The crossed-out ones have gone. Count the ones that are left.', explain: `${a} − ${b} = ${a - b}` });
  } });
  add({ id: 'm.as.bonds10', strand: AS, y: 1, title: 'Number bonds to 10', gen: (r) => {
    const a = r.int(1, 9), b = 10 - a;
    const s = r.chance(0.5) ? `${a} + □ = 10` : `□ + ${a} = 10`;
    const vis = `<div class="tenframe">${Array.from({ length: 10 }, (_, i) => `<span class="${i < a ? 'on' : ''}"></span>`).join('')}</div>`;
    return r.chance(0.5) ? choiceNum(r, s, b, { big: s, vis, hint: 'How many empty spaces are in the ten frame?', explain: `${a} + ${b} = 10` }) : num(s, b, { big: s, vis, hint: 'How many empty spaces are in the ten frame?', explain: `${a} + ${b} = 10` });
  } });
  add({ id: 'm.as.within20', strand: AS, y: 1, title: 'Adding and subtracting to 20', gen: (r) => {
    if (r.chance(0.5)) { const a = r.int(2, 15), b = r.int(1, 20 - a); return num(`${a} + ${b} = □`, a + b, { big: `${a} + ${b} = □`, hint: `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)}.`, explain: `${a} + ${b} = ${a + b}` }); }
    const a = r.int(5, 20), b = r.int(1, a);
    return num(`${a} − ${b} = □`, a - b, { big: `${a} − ${b} = □`, hint: `Start at ${a} and count back ${b}.`, explain: `${a} − ${b} = ${a - b}` });
  } });
  add({ id: 'm.as.bonds20', strand: AS, y: 1, title: 'Number bonds to 20', gen: (r) => {
    const a = r.int(1, 19), s = `${a} + □ = 20`;
    return num(s, 20 - a, { big: s, hint: `What goes with ${a % 10} to make 10? Then think about the tens.`, explain: `${a} + ${20 - a} = 20` });
  } });
  add({ id: 'm.as.missing', strand: AS, y: 1, title: 'Missing numbers', gen: (r) => {
    const a = r.int(1, 12), b = r.int(1, 8), c = a + b;
    const k = r.int(0, 2);
    const s = k === 0 ? `□ + ${b} = ${c}` : k === 1 ? `${a} + □ = ${c}` : `${c} − □ = ${a}`;
    const ans = k === 0 ? a : b;
    return num(s, ans, { big: s, hint: k === 2 ? `What do you take from ${c} to get ${a}?` : 'Count on from the number you know to the total.', explain: s.replace('□', ans) });
  } });
  add({ id: 'm.as.ones', strand: AS, y: 2, title: 'Adding and taking away ones', gen: (r) => {
    const a = r.int(12, 89), b = r.int(2, 9), plus = r.chance(0.5);
    if (!plus && a - b < 0) return null;
    const s = `${a} ${plus ? '+' : '−'} ${b} = □`, ans = plus ? a + b : a - b;
    return num(s, ans, { big: s, hint: plus ? `Count on ${b} from ${a}. Do you go past the next ten?` : `Count back ${b} from ${a}.`, explain: s.replace('□', ans) });
  } });
  add({ id: 'm.as.tens', strand: AS, y: 2, title: 'Adding and taking away tens', gen: (r) => {
    const a = r.int(11, 79), b = r.int(1, 4) * 10, plus = r.chance(0.5) || a - b < 0;
    const s = `${a} ${plus ? '+' : '−'} ${b} = □`, ans = plus ? a + b : a - b;
    if (ans > 100) return null;
    return num(s, ans, { big: s, hint: 'Only the tens digit changes.', explain: s.replace('□', ans) });
  } });
  add({ id: 'm.as.twodigit', strand: AS, y: 2, title: 'Adding and subtracting 2-digit numbers', gen: (r) => {
    if (r.chance(0.5)) { const a = r.int(11, 70), b = r.int(11, 99 - a); const s = `${a} + ${b} = □`; return num(s, a + b, { big: s, hint: 'Add the tens, then add the ones.', explain: `${a} + ${b} = ${a + b}` }); }
    const a = r.int(30, 99), b = r.int(11, a - 5), s = `${a} − ${b} = □`;
    return num(s, a - b, { big: s, hint: `Take away the tens first, then the ones.`, explain: `${a} − ${b} = ${a - b}` });
  } });
  add({ id: 'm.as.bonds100', strand: AS, y: 2, title: 'Number bonds to 100', gen: (r) => {
    const a = r.chance(0.6) ? r.int(1, 9) * 10 : r.int(1, 19) * 5, s = `${a} + □ = 100`;
    return num(s, 100 - a, { big: s, hint: `Think of the number bond to 10 for the tens.`, explain: `${a} + ${100 - a} = 100` });
  } });
  const STORY_ADD = [
    (r, a, b) => [`${name(r)} has ${a} stickers. A friend gives them ${b} more. How many stickers do they have now?`, a + b],
    (r, a, b) => [`There are ${a} children on a bus. ${b} more get on. How many children are on the bus?`, a + b],
    (r, a, b) => [`A shop had ${a + b} apples. It sold ${b}. How many apples are left?`, a],
    (r, a, b) => [`${name(r)} read ${a} pages on Monday and ${b} pages on Tuesday. How many pages altogether?`, a + b],
    (r, a, b) => [`There were ${a + b} balloons. ${b} popped. How many balloons are left?`, a],
    (r, a, b) => [`A red ribbon is ${a + b} cm long. A blue ribbon is ${b} cm shorter. How long is the blue ribbon?`, a],
  ];
  add({ id: 'm.as.word2', strand: AS, y: 2, title: 'Adding and subtracting stories', gen: (r) => {
    const a = r.int(12, 60), b = r.int(5, 35);
    const [p, ans] = r.pick(STORY_ADD)(r, a, b);
    return num(p, ans, { hint: 'Do you need to add or take away? Look for words like "more", "left" or "altogether".', explain: `The answer is ${ans}.` });
  } });
  add({ id: 'm.as.mental3', strand: AS, y: 3, title: 'Mental maths with 3-digit numbers', gen: (r) => {
    const a = r.int(110, 890), b = r.pick([r.int(2, 9), r.int(1, 9) * 10, r.int(1, 5) * 100]), plus = r.chance(0.5);
    const ans = plus ? a + b : a - b;
    if (ans < 0 || ans > 999) return null;
    const s = `${a} ${plus ? '+' : '−'} ${b} = □`;
    return num(s, ans, { big: s, hint: 'Which digit changes? Watch out for going past a ten or hundred.', explain: s.replace('□', ans) });
  } });
  add({ id: 'm.as.column3', strand: AS, y: 3, title: 'Column adding and subtracting', gen: (r) => {
    const plus = r.chance(0.5);
    const a = plus ? r.int(105, 700) : r.int(300, 999), b = plus ? r.int(105, 999 - a) : r.int(105, a - 50);
    const ans = plus ? a + b : a - b;
    return num(`Work it out: ${a} ${plus ? '+' : '−'} ${b}`, ans, { vis: col(a, b, plus ? '+' : '−'), hint: plus ? 'Start with the ones. If a column adds to 10 or more, carry 1 to the next column.' : 'Start with the ones. If the top digit is smaller, exchange 1 from the next column.', explain: `${a} ${plus ? '+' : '−'} ${b} = ${ans}` });
  } });
  add({ id: 'm.as.inverse', strand: AS, y: 3, title: 'Missing numbers and inverse', gen: (r) => {
    const a = r.int(100, 500), b = r.int(50, 400), c = a + b, k = r.int(0, 2);
    const s = k === 0 ? `□ − ${b} = ${a}` : k === 1 ? `${a} + □ = ${c}` : `${c} − □ = ${b}`;
    const ans = k === 0 ? c : k === 1 ? b : a;
    return num(s, ans, { big: s, hint: 'Use the opposite operation: adding undoes taking away.', explain: s.replace('□', ans) });
  } });
  add({ id: 'm.as.column4', strand: AS, y: 4, title: 'Adding and subtracting 4-digit numbers', gen: (r) => {
    const plus = r.chance(0.5);
    const a = plus ? r.int(1050, 6000) : r.int(3000, 9999), b = plus ? r.int(1050, 9999 - a) : r.int(1050, a - 100);
    const ans = plus ? a + b : a - b;
    return num(`Work it out: ${a} ${plus ? '+' : '−'} ${b}`, ans, { vis: col(a, b, plus ? '+' : '−'), hint: 'Line up the columns. Start with the ones.', explain: `${a} ${plus ? '+' : '−'} ${b} = ${ans}` });
  } });
  const STORY2 = [
    (r) => { const a = r.int(120, 400), b = r.int(50, 200), c = r.int(30, 150); return [`A school has ${a} books. It buys ${b} more, then gives away ${c}. How many books does it have now?`, a + b - c]; },
    (r) => { const a = r.int(200, 600), b = r.int(100, 300); return [`${name(r)} scored ${a} points. ${name(r)} scored ${b} more than that. How many points did they score together?`, a + a + b]; },
    (r) => { const tot = r.int(800, 1500), a = r.int(150, 400), b = r.int(150, 400); return [`A cinema has ${tot} seats. ${a} people sit downstairs and ${b} sit upstairs. How many seats are empty?`, tot - a - b]; },
    (r) => { const a = r.int(1200, 3000), b = r.int(300, 900); return [`A farmer had ${a} eggs. On Monday ${b} were sold and on Tuesday twice as many were sold. How many eggs are left?`, a - 3 * b]; },
  ];
  add({ id: 'm.as.twostep', strand: AS, y: 4, title: 'Two-step problems', gen: (r) => {
    const [p, ans] = r.pick(STORY2)(r);
    if (ans < 0) return null;
    return num(p, ans, { hint: 'Do it in two steps. Write down the answer to the first step.', explain: `The answer is ${ans}.` });
  } });
  add({ id: 'm.as.big', strand: AS, y: 5, title: 'Adding and subtracting big numbers', gen: (r) => {
    if (r.chance(0.5)) { const a = r.int(10, 900) * 1000, b = r.int(1, 90) * 1000, plus = r.chance(0.5); const ans = plus ? a + b : a - b; if (ans < 0) return null; return num(`${TT.commas(a)} ${plus ? '+' : '−'} ${TT.commas(b)} = □`, ans, { hint: 'Think in thousands.', explain: `= ${TT.commas(ans)}` }); }
    const a = r.int(10000, 90000), b = r.int(1000, 9999), plus = r.chance(0.5), ans = plus ? a + b : a - b;
    return num(`Work it out: ${TT.commas(a)} ${plus ? '+' : '−'} ${TT.commas(b)}`, ans, { vis: col(a, b, plus ? '+' : '−'), hint: 'Line up the columns carefully.', explain: `= ${TT.commas(ans)}` });
  } });
  add({ id: 'm.as.multistep', strand: AS, y: 6, title: 'Multi-step problems', gen: (r) => {
    const k = r.int(0, 2);
    if (k === 0) { const pop = r.int(20000, 90000), up = r.int(1000, 9000), dn = r.int(500, 5000); return num(`A town had ${TT.commas(pop)} people. ${TT.commas(up)} moved in and ${TT.commas(dn)} moved out. How many people live there now?`, pop + up - dn, { hint: 'Add the people who moved in, then take away those who moved out.', explain: `= ${TT.commas(pop + up - dn)}` }); }
    if (k === 1) { const a = r.int(1000, 5000), b = r.int(1000, 5000), c = r.int(1000, 5000), tgt = a + b + c + r.int(500, 3000); return num(`A charity wants to raise £${TT.commas(tgt)}. It raised £${TT.commas(a)}, £${TT.commas(b)} and £${TT.commas(c)}. How much more does it need?`, tgt - a - b - c, { prefix: '£', hint: 'Add what it raised, then subtract from the target.', explain: `£${TT.commas(tgt - a - b - c)}` }); }
    const a = r.int(2000, 8000), d = r.int(200, 900); return num(`${name(r)} drove ${TT.commas(a)} km last year and ${d} km less this year. How far in the two years altogether?`, 2 * a - d, { unit: ' km', hint: 'Find this year first, then add both years.', explain: `${a} + ${a - d} = ${2 * a - d}` });
  } });

  /* ================= Times tables and dividing ================= */
  const MD = 'Times tables and dividing';
  add({ id: 'm.md.double', strand: MD, y: 0, title: 'Doubles', gen: (r) => {
    const [e] = r.pick(OBJ), n = r.int(1, 5);
    return choiceNum(r, `What is double ${n}?`, 2 * n, { vis: `<div class="groups">${emo(e, n)}<b class="plus">+</b>${emo(e, n)}</div>`, hint: 'Double means the same again.', explain: `Double ${n} is ${2 * n}.` });
  } });
  add({ id: 'm.md.share', strand: MD, y: 0, title: 'Sharing equally', gen: (r) => {
    const [e, nm] = r.pick(OBJ), n = r.pick([2, 4, 6, 8, 10]);
    return choiceNum(r, `Share ${n} ${nm} equally between 2 friends. How many does each friend get?`, n / 2, { vis: emo(e, n), hint: 'Give one to each friend, then another, until they are all gone.', explain: `${n} shared between 2 is ${n / 2} each.` });
  } });
  add({ id: 'm.md.groups', strand: MD, y: 1, title: 'Groups of 2, 5 and 10', gen: (r) => {
    const g = r.pick([2, 5, 10]), k = r.int(2, g === 10 ? 5 : 6);
    return num(`${k} rows of ${g}. How many dots altogether?`, k * g, { vis: S.array(k, g), hint: `Count in ${g}s: ${Array.from({ length: Math.min(k, 3) }, (_, i) => g * (i + 1)).join(', ')}...`, explain: `${k} lots of ${g} = ${k * g}` });
  } });
  add({ id: 'm.md.dblhalf', strand: MD, y: 1, title: 'Doubling and halving to 20', gen: (r) => {
    if (r.chance(0.5)) { const n = r.int(1, 10); return num(`Double ${n} is □`, 2 * n, { hint: `${n} + ${n}`, explain: `Double ${n} is ${2 * n}.` }); }
    const n = r.int(1, 10) * 2;
    return num(`Half of ${n} is □`, n / 2, { hint: 'What number doubled makes ' + n + '?', explain: `Half of ${n} is ${n / 2}.` });
  } });
  const tt = (r, tables, maxB) => { const a = r.pick(tables), b = r.int(0, maxB || 12); return r.chance(0.5) ? [a, b] : [b, a]; };
  add({ id: 'm.md.t2510', strand: MD, y: 2, title: '2, 5 and 10 times tables', gen: (r) => { const [a, b] = tt(r, [2, 5, 10]); return num(`${a} × ${b} = □`, a * b, { big: `${a} × ${b} = □`, hint: `Count in ${[2, 5, 10].includes(a) ? a : b}s.`, explain: `${a} × ${b} = ${a * b}` }); } });
  add({ id: 'm.md.d2510', strand: MD, y: 2, title: 'Dividing by 2, 5 and 10', gen: (r) => { const d = r.pick([2, 5, 10]), q = r.int(1, 12); return num(`${d * q} ÷ ${d} = □`, q, { big: `${d * q} ÷ ${d} = □`, hint: `How many ${d}s make ${d * q}?`, explain: `${d * q} ÷ ${d} = ${q}` }); } });
  add({ id: 'm.md.oddeven', strand: MD, y: 2, title: 'Odd and even numbers', gen: (r) => { const n = r.int(1, 99), ev = n % 2 === 0; return Q.mc(r, { prompt: `Is ${n} odd or even?`, correct: ev ? 'Even' : 'Odd', wrong: [ev ? 'Odd' : 'Even'], n: 2, sort: 'keep', hint: 'Look at the last digit. Even numbers end in 0, 2, 4, 6 or 8.', explain: `${n} is ${ev ? 'even' : 'odd'}.` }); } });
  add({ id: 'm.md.t348', strand: MD, y: 3, title: '3, 4 and 8 times tables', gen: (r) => { const [a, b] = tt(r, [3, 4, 8]); return num(`${a} × ${b} = □`, a * b, { big: `${a} × ${b} = □`, hint: 'The 8 times table is double the 4 times table.', explain: `${a} × ${b} = ${a * b}` }); } });
  add({ id: 'm.md.d348', strand: MD, y: 3, title: 'Dividing by 3, 4 and 8', gen: (r) => { const d = r.pick([3, 4, 8]), q = r.int(1, 12); return num(`${d * q} ÷ ${d} = □`, q, { big: `${d * q} ÷ ${d} = □`, hint: `What times ${d} makes ${d * q}?`, explain: `${d * q} ÷ ${d} = ${q}` }); } });
  add({ id: 'm.md.2x1', strand: MD, y: 3, title: 'Multiplying 2-digit by 1-digit', gen: (r) => { const a = r.int(12, 49), b = r.pick([2, 3, 4, 5, 8]); return num(`${a} × ${b} = □`, a * b, { big: `${a} × ${b} = □`, hint: `Split ${a} into ${Math.floor(a / 10) * 10} and ${a % 10}. Multiply each part by ${b}, then add.`, explain: `${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b}, ${a % 10} × ${b} = ${(a % 10) * b}, total ${a * b}` }); } });
  const STORY_MD = [
    (r) => { const a = r.int(3, 9), b = r.pick([3, 4, 5, 8]); return [`There are ${a} boxes with ${b} pencils in each. How many pencils?`, a * b]; },
    (r) => { const b = r.pick([3, 4, 5, 8]), q = r.int(3, 10); return [`${b * q} children get into teams of ${b}. How many teams are there?`, q]; },
    (r) => { const p = r.pick([4, 5, 8]), q = r.int(2, 9); return [`A comic costs ${p * 10}p. How much do ${q} comics cost, in pence?`, p * 10 * q]; },
    (r) => { const b = r.pick([3, 4, 8]), q = r.int(3, 12); return [`${b * q} sweets are shared equally between ${b} friends. How many does each friend get?`, q]; },
  ];
  add({ id: 'm.md.word3', strand: MD, y: 3, title: 'Multiplying and dividing stories', gen: (r) => { const [p, a] = r.pick(STORY_MD)(r); return num(p, a, { hint: 'Is it equal groups (multiply) or sharing (divide)?', explain: `The answer is ${a}.` }); } });
  add({ id: 'm.md.all', strand: MD, y: 4, title: 'All times tables to 12 × 12', gen: (r) => { const [a, b] = tt(r, [6, 7, 9, 11, 12, 3, 4, 8], 12); if (a < 2 && b < 2) return null; return num(`${a} × ${b} = □`, a * b, { big: `${a} × ${b} = □`, hint: 'If you know one fact, use it. For example 7 × 6 is 7 × 5 plus 7.', explain: `${a} × ${b} = ${a * b}` }); } });
  add({ id: 'm.md.div12', strand: MD, y: 4, title: 'Division facts to 12', gen: (r) => { const d = r.int(2, 12), q = r.int(2, 12); return num(`${d * q} ÷ ${d} = □`, q, { big: `${d * q} ÷ ${d} = □`, hint: `Think: ${d} × □ = ${d * q}`, explain: `${d * q} ÷ ${d} = ${q}` }); } });
  add({ id: 'm.md.x10', strand: MD, y: 4, title: 'Multiplying and dividing by 10 and 100', gen: (r) => {
    const k = r.int(0, 3), n = r.int(2, 99);
    if (k === 0) return num(`${n} × 10 = □`, n * 10, { hint: 'Every digit moves one place to the left.', explain: `${n} × 10 = ${n * 10}` });
    if (k === 1) return num(`${n} × 100 = □`, n * 100, { hint: 'Every digit moves two places to the left.', explain: `${n} × 100 = ${n * 100}` });
    if (k === 2) return num(`${n * 10} ÷ 10 = □`, n, { hint: 'Every digit moves one place to the right.', explain: `${n * 10} ÷ 10 = ${n}` });
    return num(`${n * 100} ÷ 100 = □`, n, { hint: 'Every digit moves two places to the right.', explain: `${n * 100} ÷ 100 = ${n}` });
  } });
  add({ id: 'm.md.3x1', strand: MD, y: 4, title: 'Short multiplication', gen: (r) => { const a = r.int(105, 899), b = r.int(3, 9); return num(`Work it out: ${a} × ${b}`, a * b, { vis: col(a, b, '×'), hint: 'Multiply the ones first, then the tens, then the hundreds. Carry when you need to.', explain: `${a} × ${b} = ${a * b}` }); } });
  add({ id: 'm.md.factors', strand: MD, y: 4, title: 'Factor pairs', gen: (r) => {
    const n = r.pick([12, 16, 18, 20, 24, 30, 32, 36, 40, 42, 48, 56, 60, 64, 72]);
    const pairs = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) pairs.push([i, n / i]);
    const [a, b] = r.pick(pairs);
    const wrong = []; for (let g = 0; g < 30 && wrong.length < 4; g++) { const x = r.int(2, 12), y = Math.max(2, Math.round(n / x) + r.sign()); if (x * y !== n) wrong.push(`${x} and ${y}`); }
    return Q.mc(r, { prompt: `Which pair of numbers multiply to make ${n}?`, correct: `${a} and ${b}`, wrong, hint: `Check each pair: does it multiply to ${n}?`, explain: `${a} × ${b} = ${n}` });
  } });
  const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  add({ id: 'm.md.primes', strand: MD, y: 5, title: 'Multiples, factors, primes and squares', gen: (r) => {
    const k = r.int(0, 3);
    if (k === 0) { const pr = r.pick([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]); const comp = r.sample([4, 6, 9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 57], 3); return Q.mc(r, { prompt: 'Which of these is a prime number?', correct: String(pr), wrong: comp.map(String), hint: 'A prime number has exactly two factors: 1 and itself.', explain: `${pr} is prime. The others can be divided by other numbers.` }); }
    if (k === 1) { const m = r.int(3, 9), c = m * r.int(3, 12); const w = []; while (w.length < 3) { const x = c + r.int(1, m - 1) * r.sign(); if (x % m && !w.includes(x)) w.push(x); } return Q.mc(r, { prompt: `Which of these is a multiple of ${m}?`, correct: String(c), wrong: w.map(String), hint: `A multiple of ${m} is in the ${m} times table.`, explain: `${c} = ${m} × ${c / m}` }); }
    if (k === 2) { const n = r.int(2, 12); return num(`What is ${n} squared (${n}²)?`, n * n, { hint: `${n}² means ${n} × ${n}.`, explain: `${n} × ${n} = ${n * n}` }); }
    const n = r.int(2, 5); return num(`What is ${n} cubed (${n}³)?`, n * n * n, { hint: `${n}³ means ${n} × ${n} × ${n}.`, explain: `${n} × ${n} × ${n} = ${n * n * n}` });
  } });
  add({ id: 'm.md.shortdiv', strand: MD, y: 5, title: 'Short division', gen: (r) => {
    const d = r.int(3, 9), q = r.int(25, 999), rem = r.chance(0.4) ? r.int(1, d - 1) : 0, n = d * q + rem;
    if (rem) return num(`${n} ÷ ${d}. What is the remainder?`, rem, { hint: 'Divide, then see what is left over.', explain: `${n} ÷ ${d} = ${q} remainder ${rem}` });
    return num(`${n} ÷ ${d} = □`, q, { vis: `<pre class="column">${d} ) ${n}</pre>`, hint: 'Divide each digit from the left, carrying any remainder to the next digit.', explain: `${n} ÷ ${d} = ${q}` });
  } });
  add({ id: 'm.md.long', strand: MD, y: 5, title: 'Long multiplication', gen: (r) => { const a = r.int(12, 99) * (r.chance(0.3) ? 10 : 1) + (r.chance(0.3) ? r.int(1, 9) : 0), b = r.int(12, 39); return num(`Work it out: ${a} × ${b}`, a * b, { vis: col(a, b, '×'), hint: `Multiply ${a} by ${b % 10}, then by ${b - (b % 10)}, then add the two answers.`, explain: `${a} × ${b % 10} = ${a * (b % 10)}, ${a} × ${b - (b % 10)} = ${a * (b - (b % 10))}, total ${a * b}` }); } });
  add({ id: 'm.md.x1000', strand: MD, y: 5, title: '× and ÷ by 10, 100 and 1000 with decimals', gen: (r) => {
    const p = r.pick([10, 100, 1000]), times = r.chance(0.5);
    if (times) { const x = TT.round(r.int(1, 999) / r.pick([10, 100]), 2); return num(`${x} × ${p} = □`, TT.round(x * p, 3), { decimal: true, hint: `Move each digit ${String(p).length - 1} place${p > 10 ? 's' : ''} to the left.`, explain: `${x} × ${p} = ${TT.round(x * p, 3)}` }); }
    const x = r.int(1, 999); return num(`${x} ÷ ${p} = □`, TT.round(x / p, 4), { decimal: true, hint: `Move each digit ${String(p).length - 1} place${p > 10 ? 's' : ''} to the right.`, explain: `${x} ÷ ${p} = ${TT.round(x / p, 4)}` });
  } });
  add({ id: 'm.md.bodmas', strand: MD, y: 6, title: 'Order of operations', gen: (r) => {
    const a = r.int(2, 12), b = r.int(2, 9), c = r.int(2, 9), k = r.int(0, 3);
    const s = [`${a} + ${b} × ${c}`, `(${a} + ${b}) × ${c}`, `${a * c} ÷ ${c} + ${b}`, `${a} × ${b} − ${c}`][k];
    const v = [a + b * c, (a + b) * c, a + b, a * b - c][k];
    if (v < 0) return null;
    return num(`${s} = □`, v, { big: `${s} = □`, hint: 'Brackets first, then × and ÷, then + and −.', explain: `${s} = ${v}` });
  } });
  add({ id: 'm.md.longdiv', strand: MD, y: 6, title: 'Long division', gen: (r) => { const d = r.int(12, 25), q = r.int(21, 99); return num(`${d * q} ÷ ${d} = □`, q, { hint: `Try multiples of ${d}: ${d} × 10 = ${d * 10}, ${d} × 50 = ${d * 50}...`, explain: `${d * q} ÷ ${d} = ${q}` }); } });

  /* ================= Fractions and decimals ================= */
  const FR = 'Fractions and decimals';
  add({ id: 'm.fr.halfshape', strand: FR, y: 1, title: 'Halves and quarters of shapes', gen: (r) => {
    const opts = [[1, 2], [1, 4], [2, 4], [3, 4]]; const [n, d] = r.pick(opts.slice(0, 2).concat(r.chance(0.4) ? [[3, 4]] : []));
    const kind = r.pick(['circle', 'bar']);
    const label = (a, b) => (a === 1 && b === 2 ? 'a half' : a === 1 && b === 4 ? 'a quarter' : 'three quarters');
    const c = label(n, d);
    return Q.mc(r, { prompt: 'How much of the shape is coloured in?', vis: S.fraction(kind, d, n), correct: c, wrong: ['a half', 'a quarter', 'three quarters'], n: 3, sort: 'keep', hint: 'Count the equal parts. How many are coloured?', explain: `${n} out of ${d} equal parts is ${c}.` });
  } });
  add({ id: 'm.fr.halfnum', strand: FR, y: 1, title: 'Half and a quarter of a number', gen: (r) => {
    if (r.chance(0.6)) { const n = r.int(1, 10) * 2; return num(`What is half of ${n}?`, n / 2, { vis: emo('🍪', n), hint: 'Share them into 2 equal groups.', explain: `Half of ${n} is ${n / 2}.` }); }
    const n = r.int(1, 5) * 4; return num(`What is a quarter of ${n}?`, n / 4, { vis: emo('🍓', n), hint: 'Share them into 4 equal groups.', explain: `A quarter of ${n} is ${n / 4}.` });
  } });
  add({ id: 'm.fr.thirds', strand: FR, y: 2, title: 'Thirds, quarters and halves', gen: (r) => {
    const k = r.int(0, 2);
    if (k === 0) { const d = r.pick([2, 3, 4]), n = r.int(1, d - 1); return fq(r, { prompt: 'What fraction is shaded?', say: 'What fraction of the shape is shaded?', vis: S.fraction(r.pick(['circle', 'bar']), d, n), correct: fopt(n, d), wrong: [fopt(1, 2), fopt(1, 3), fopt(2, 3), fopt(1, 4), fopt(3, 4), fopt(d - n, d)], hint: 'The bottom number is how many equal parts. The top number is how many are shaded.', explain: `${n} out of ${d} parts = ${n}/${d}` }); }
    if (k === 1) { const d = r.pick([3, 4]), n = d === 3 ? 1 : r.pick([1, 3]), m = d * r.int(1, 6); return num(`What is ${n}/${d} of ${m}?`, (m / d) * n, { ph: `What is ${TT.frac(n, d)} of ${m}?`, say: `What is ${TT.fracWords(n, d)} of ${m}?`, hint: `Divide by ${d}${n > 1 ? `, then multiply by ${n}` : ''}.`, explain: `${m} ÷ ${d} = ${m / d}${n > 1 ? `, × ${n} = ${(m / d) * n}` : ''}` }); }
    return fq(r, { prompt: 'Which fraction is the same as one half?', say: 'Which fraction is the same as one half?', correct: fopt(2, 4), wrong: [fopt(1, 4), fopt(3, 4), fopt(1, 3), fopt(2, 3)], hint: 'Imagine a shape cut into 4. How many quarters fill half of it?', explain: '2/4 is the same as 1/2.' });
  } });
  add({ id: 'm.fr.amounts', strand: FR, y: 3, title: 'Fractions of amounts', gen: (r) => {
    const d = r.pick([2, 3, 4, 5, 6, 8, 10]), n = r.chance(0.5) ? 1 : r.int(1, d - 1), m = d * r.int(2, 10);
    return num(`What is ${n}/${d} of ${m}?`, (m / d) * n, { ph: `What is ${TT.frac(n, d)} of ${m}?`, say: `What is ${TT.fracWords(n, d)} of ${m}?`, hint: `Divide by the bottom number (${d})${n > 1 ? `, then multiply by the top number (${n})` : ''}.`, explain: `${m} ÷ ${d} = ${m / d}${n > 1 ? `, then × ${n} = ${(m / d) * n}` : ''}` });
  } });
  add({ id: 'm.fr.compare', strand: FR, y: 3, title: 'Comparing fractions', gen: (r) => {
    if (r.chance(0.5)) { const [a, b] = r.sample([2, 3, 4, 5, 6, 8, 10], 2); const big = Math.min(a, b); return fq(r, { prompt: 'Which fraction is bigger?', correct: fopt(1, big), wrong: [fopt(1, Math.max(a, b))], n: 2, hint: 'Cutting something into more pieces makes each piece smaller.', explain: `1/${big} is bigger than 1/${Math.max(a, b)}.` }); }
    const d = r.pick([5, 6, 7, 8, 9, 10]), [x, y] = r.sample(Array.from({ length: d - 1 }, (_, i) => i + 1), 2);
    return fq(r, { prompt: 'Which fraction is bigger?', correct: fopt(Math.max(x, y), d), wrong: [fopt(Math.min(x, y), d)], n: 2, hint: 'The bottom numbers are the same, so compare the top numbers.', explain: `${Math.max(x, y)}/${d} is bigger.` });
  } });
  add({ id: 'm.fr.addsame', strand: FR, y: 3, title: 'Adding and subtracting fractions', gen: (r) => {
    const d = r.int(4, 12), a = r.int(1, d - 2), b = r.int(1, d - 1 - a), plus = r.chance(0.6);
    const [x, y] = plus ? [a, b] : [a + b, b];
    const ans = plus ? a + b : a;
    return fq(r, { prompt: `${x}/${d} ${plus ? '+' : '−'} ${y}/${d} = ?`, ph: `${TT.frac(x, d)} ${plus ? '+' : '−'} ${TT.frac(y, d)} = ?`, say: `${TT.fracWords(x, d)} ${plus ? 'plus' : 'take away'} ${TT.fracWords(y, d)}`, correct: fopt(ans, d), wrong: [fopt(ans, d * 2), fopt(ans + 1, d), fopt(Math.max(1, ans - 1), d), fopt(x + y, d + d)], hint: 'When the bottom numbers are the same, just add or take away the top numbers.', explain: `= ${ans}/${d}` });
  } });
  add({ id: 'm.fr.equiv', strand: FR, y: 3, title: 'Equivalent fractions', gen: (r) => {
    const [n, d] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]), k = r.int(2, 4);
    return num(`${n}/${d} = □/${d * k}`, n * k, { ph: `${TT.frac(n, d)} = ${TT.frac('□', d * k)}`, say: `${TT.fracWords(n, d)} is the same as how many ${DEN[d * k] ? DEN[d * k][1] : 'parts out of ' + d * k}?`, hint: `The bottom number was multiplied by ${k}. Do the same to the top.`, explain: `${n}/${d} = ${n * k}/${d * k}` });
  } });
  add({ id: 'm.fr.tenths', strand: FR, y: 4, title: 'Tenths, hundredths and decimals', gen: (r) => {
    const k = r.int(0, 2);
    if (k === 0) { const n = r.int(1, 9); return Q.mc(r, { prompt: `What is ${n}/10 as a decimal?`, ph: `What is ${TT.frac(n, 10)} as a decimal?`, say: `What is ${TT.fracWords(n, 10)} as a decimal?`, correct: '0.' + n, wrong: ['0.0' + n, n + '.0', '1.' + n, '0.' + n + '0' === '0.' + n ? '' : n + '0'], hint: 'Tenths go in the first place after the decimal point.', explain: `${n}/10 = 0.${n}` }); }
    if (k === 1) { const n = r.int(1, 99); const dec = (n / 100).toFixed(2); return Q.mc(r, { prompt: `What is ${n}/100 as a decimal?`, ph: `What is ${TT.frac(n, 100)} as a decimal?`, say: `What is ${n} hundredths as a decimal?`, correct: dec, wrong: [(n / 10).toFixed(1), (n / 1000).toFixed(3), String(n), (n / 100 + 0.1).toFixed(2)], hint: 'Hundredths go two places after the decimal point.', explain: `${n}/100 = ${dec}` }); }
    const [f, d] = r.pick([['1/2', '0.5'], ['1/4', '0.25'], ['3/4', '0.75'], ['1/10', '0.1']]);
    const [a, b] = f.split('/');
    return Q.mc(r, { prompt: `What is ${f} as a decimal?`, ph: `What is ${TT.frac(a, b)} as a decimal?`, say: `What is ${TT.fracWords(+a, +b)} as a decimal?`, correct: d, wrong: ['0.5', '0.25', '0.75', '0.1', '0.2', '0.4', '1.2'], hint: 'Think about money: a half of £1 is 50p, which is £0.50.', explain: `${f} = ${d}` });
  } });
  add({ id: 'm.fr.decimals', strand: FR, y: 4, title: 'Comparing and rounding decimals', gen: (r) => {
    if (r.chance(0.5)) { const x = TT.round(r.int(10, 990) / 100, 2); return num(`Round ${x} to the nearest whole number.`, Math.round(x), { hint: 'Look at the tenths digit. 5 or more rounds up.', explain: `${x} rounds to ${Math.round(x)}.` }); }
    const a = r.int(1, 9) / 10, b = TT.round(r.int(1, 99) / 100, 2);
    if (a === b) return null;
    return Q.mc(r, { prompt: 'Which number is bigger?', correct: String(Math.max(a, b)), wrong: [String(Math.min(a, b))], n: 2, hint: 'Compare the tenths first. 0.5 is the same as 0.50.', explain: `${Math.max(a, b)} is bigger than ${Math.min(a, b)}.` });
  } });
  add({ id: 'm.fr.amounts4', strand: FR, y: 4, title: 'Harder fractions of amounts', gen: (r) => {
    const d = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]), n = r.int(2, d - 1), m = d * r.int(3, 15);
    const unit = r.pick(['', ' cm', ' g', 'p']);
    return num(`What is ${n}/${d} of ${m}${unit}?`, (m / d) * n, { ph: `What is ${TT.frac(n, d)} of ${m}${unit}?`, say: `What is ${TT.fracWords(n, d)} of ${m}${unit}?`, unit, hint: `Find 1/${d} first by dividing by ${d}.`, explain: `${m} ÷ ${d} × ${n} = ${(m / d) * n}` });
  } });
  add({ id: 'm.fr.mixed', strand: FR, y: 5, title: 'Mixed numbers and improper fractions', gen: (r) => {
    const d = r.pick([2, 3, 4, 5, 6, 8]), w = r.int(1, 4), n = r.int(1, d - 1), imp = w * d + n;
    if (r.chance(0.5)) return Q.mc(r, { prompt: `Write ${imp}/${d} as a mixed number.`, ph: `Write ${TT.frac(imp, d)} as a mixed number.`, say: `Write ${imp} over ${d} as a mixed number.`, correct: { h: TT.mixed(w, n, d), t: `${w} ${n}/${d}` }, wrong: [{ h: TT.mixed(w + 1, n, d), t: `${w + 1} ${n}/${d}` }, { h: TT.mixed(w, Math.max(1, (n + 1) % d), d), t: `${w} ${Math.max(1, (n + 1) % d)}/${d}` }, { h: TT.mixed(n, w, d), t: `${n} ${w}/${d}` }], hint: `How many whole ${d}s go into ${imp}? What is left over?`, explain: `${imp}/${d} = ${w} ${n}/${d}` });
    return num(`${w} ${n}/${d} = □/${d}`, imp, { ph: `${TT.mixed(w, n, d)} = ${TT.frac('□', d)}`, say: `${w} and ${TT.fracWords(n, d)} is how many ${DEN[d][1]}?`, hint: `Each whole is ${d}/${d}. Multiply ${w} by ${d}, then add ${n}.`, explain: `${w} × ${d} + ${n} = ${imp}` });
  } });
  add({ id: 'm.fr.percent', strand: FR, y: 5, title: 'Percentages', gen: (r) => {
    if (r.chance(0.5)) { const [p, f] = r.pick([[50, '1/2'], [25, '1/4'], [75, '3/4'], [10, '1/10'], [20, '1/5']]); return Q.mc(r, { prompt: `Which fraction is the same as ${p}%?`, correct: { h: TT.frac(...f.split('/')), t: f }, wrong: ['1/2', '1/4', '3/4', '1/10', '1/5', '1/3'].map((x) => ({ h: TT.frac(...x.split('/')), t: x })), hint: 'Per cent means "out of 100".', explain: `${p}% = ${p}/100 = ${f}` }); }
    const p = r.pick([10, 20, 25, 50, 75, 5]), base = r.pick([20, 40, 60, 80, 100, 120, 200, 400]); const v = (base * p) / 100;
    if (v !== Math.round(v)) return null;
    return num(`What is ${p}% of ${base}?`, v, { hint: p === 10 ? 'To find 10%, divide by 10.' : p === 25 ? '25% is a quarter.' : p === 50 ? '50% is a half.' : 'Find 10% first, then use it.', explain: `${p}% of ${base} = ${v}` });
  } });
  add({ id: 'm.fr.addrelated', strand: FR, y: 5, title: 'Adding fractions with different denominators', gen: (r) => {
    const d = r.pick([2, 3, 4, 5]), k = r.pick([2, 3]), D = d * k, a = r.int(1, d - 1), b = r.int(1, D - 1 - a * k);
    if (b < 1) return null;
    const tot = a * k + b, g = TT.gcd(tot, D);
    return fq(r, { prompt: `${a}/${d} + ${b}/${D} = ?`, ph: `${TT.frac(a, d)} + ${TT.frac(b, D)} = ?`, say: `${TT.fracWords(a, d)} plus ${TT.fracWords(b, D)}`, correct: fopt(tot / g, D / g), wrong: [fopt(a + b, d + D), fopt(a + b, D), fopt(tot / g + 1, D / g), fopt(tot, D * 2)], hint: `Change ${a}/${d} into ${DEN[D] ? DEN[D][1] : 'parts out of ' + D} first.`, explain: `${a}/${d} = ${a * k}/${D}, so the total is ${tot}/${D}${g > 1 ? ` = ${tot / g}/${D / g}` : ''}` });
  } });
  add({ id: 'm.fr.dec3', strand: FR, y: 5, title: 'Decimals with three places', gen: (r) => {
    const set = new Set(); while (set.size < 4) set.add(TT.round(r.int(1, 2) + r.int(1, 999) / 1000, 3));
    const items = [...set].sort((a, b) => a - b).map(String);
    return Q.order(r, { prompt: 'Put these decimals in order, smallest first.', items, hint: 'Compare the whole numbers, then tenths, then hundredths, then thousandths.', explain: items.join(' < ') });
  } });
  add({ id: 'm.fr.ops6', strand: FR, y: 6, title: 'Calculating with fractions', gen: (r) => {
    const k = r.int(0, 2);
    if (k === 0) { const a = r.int(1, 3), b = r.pick([4, 5, 6, 8]), c = r.int(2, 5), n = a * c, g = TT.gcd(n, b); return fq(r, { prompt: `${a}/${b} × ${c} = ?`, ph: `${TT.frac(a, b)} × ${c} = ?`, say: `${TT.fracWords(a, b)} times ${c}`, correct: fopt(n / g, b / g), wrong: [fopt(a, b * c), fopt(n, b * c), fopt(a + c, b)], hint: 'Multiply the top number by the whole number.', explain: `= ${n}/${b}${g > 1 ? ` = ${n / g}/${b / g}` : ''}` }); }
    if (k === 1) { const [a, b, c, d] = [r.int(1, 3), r.pick([2, 3, 4, 5]), r.int(1, 3), r.pick([2, 3, 4, 5])]; if (a >= b || c >= d) return null; const n = a * c, D = b * d, g = TT.gcd(n, D); return fq(r, { prompt: `${a}/${b} × ${c}/${d} = ?`, ph: `${TT.frac(a, b)} × ${TT.frac(c, d)} = ?`, say: `${TT.fracWords(a, b)} times ${TT.fracWords(c, d)}`, correct: fopt(n / g, D / g), wrong: [fopt(a + c, b + d), fopt(n, b + d), fopt(a * d, b * c)], hint: 'Multiply the tops together and the bottoms together.', explain: `= ${n}/${D}${g > 1 ? ` = ${n / g}/${D / g}` : ''}` }); }
    const [b, d] = r.sample([2, 3, 4, 5, 6], 2), a = 1, c = 1, D = (b * d) / TT.gcd(b, d), n = (D / b) * a + (D / d) * c, g = TT.gcd(n, D);
    return fq(r, { prompt: `1/${b} + 1/${d} = ?`, ph: `${TT.frac(1, b)} + ${TT.frac(1, d)} = ?`, say: `${TT.fracWords(1, b)} plus ${TT.fracWords(1, d)}`, correct: fopt(n / g, D / g), wrong: [fopt(2, b + d), fopt(2, D), fopt(1, b + d)], hint: 'Find a common bottom number first.', explain: `= ${n}/${D}${g > 1 ? ` = ${n / g}/${D / g}` : ''}` });
  } });
  add({ id: 'm.fr.fdp', strand: FR, y: 6, title: 'Fractions, decimals and percentages', gen: (r) => {
    if (r.chance(0.5)) { const p = r.pick([5, 15, 35, 45, 12, 60, 40]), base = r.pick([20, 40, 60, 80, 120, 200, 300]); const v = (base * p) / 100; if (v !== Math.round(v)) return null; return num(`What is ${p}% of ${base}?`, v, { hint: 'Find 10% and 5% (or 1%) and combine them.', explain: `${p}% of ${base} = ${v}` }); }
    const [f, d, p] = r.pick([['3/5', '0.6', '60%'], ['2/5', '0.4', '40%'], ['7/10', '0.7', '70%'], ['1/8', '0.125', '12.5%'], ['3/20', '0.15', '15%'], ['9/25', '0.36', '36%']]);
    return Q.mc(r, { prompt: `Which is the same as ${f}?`, ph: `Which is the same as ${TT.frac(...f.split('/'))}?`, say: `Which is the same as ${f.replace('/', ' over ')}?`, correct: p, wrong: ['30%', '25%', '6%', '75%', '0.35%', '45%'].filter((x) => x !== p), hint: 'Make the bottom number 100, or divide the top by the bottom.', explain: `${f} = ${d} = ${p}` });
  } });

  /* ================= Money ================= */
  const MO = 'Money';
  const coinSet = (r, vals, k) => Array.from({ length: k }, () => r.pick(vals)).sort((a, b) => b - a);
  add({ id: 'm.mo.coins', strand: MO, y: 1, title: 'Knowing coins', gen: (r) => {
    const [a, b] = r.sample([1, 2, 5, 10, 20, 50, 100, 200], 2), more = r.chance(0.6), ans = more ? Math.max(a, b) : Math.min(a, b);
    return Q.mc(r, { prompt: `Which coin is worth ${more ? 'more' : 'less'}?`, correct: { h: S.coins([ans]), t: TT.money(ans) }, wrong: [{ h: S.coins([ans === a ? b : a]), t: TT.money(ans === a ? b : a) }], n: 2, cls: 'coinopts', hint: 'A bigger coin is not always worth more. Look at the number.', explain: `${TT.money(Math.max(a, b))} is worth more than ${TT.money(Math.min(a, b))}.` });
  } });
  add({ id: 'm.mo.total20', strand: MO, y: 1, title: 'Adding up coins', gen: (r) => { const cs = coinSet(r, [1, 2, 5, 10], r.int(2, 3)), t = cs.reduce((a, b) => a + b, 0); return num('How much money is this?', t, { vis: S.coins(cs), unit: 'p', hint: 'Start with the biggest coin and count on.', explain: cs.join('p + ') + 'p = ' + t + 'p' }); } });
  add({ id: 'm.mo.total', strand: MO, y: 2, title: 'Counting money', gen: (r) => { const cs = coinSet(r, [1, 2, 5, 10, 20, 50], r.int(3, 5)), t = cs.reduce((a, b) => a + b, 0); return num('How much money is this, in pence?', t, { vis: S.coins(cs), unit: 'p', hint: 'Start with the biggest coin and count on.', explain: `${t}p${t >= 100 ? ' = ' + TT.pounds(t) : ''}` }); } });
  add({ id: 'm.mo.change', strand: MO, y: 2, title: 'Giving change', gen: (r) => { const have = r.pick([20, 50, 100]), cost = r.int(have === 20 ? 3 : 11, have - 1); const item = r.pick(['a lolly', 'a pencil', 'a comic', 'a ball', 'a toy car', 'some stickers']); return num(`You have ${TT.money(have)}. You buy ${item} for ${cost}p. How much change do you get?`, have - cost, { unit: 'p', hint: `Count on from ${cost}p to ${TT.money(have)}.`, explain: `${have}p − ${cost}p = ${have - cost}p` }); } });
  add({ id: 'm.mo.pounds', strand: MO, y: 3, title: 'Pounds and pence', gen: (r) => {
    if (r.chance(0.5)) { const a = r.int(105, 495), b = r.int(105, 495); return num(`${TT.pounds(a)} + ${TT.pounds(b)} = £□`, (a + b) / 100, { decimal: true, prefix: '£', hint: 'Add the pounds, then add the pence. 100p = £1.', explain: `= ${TT.pounds(a + b)}` }); }
    const cost = r.int(105, 480); return num(`You pay with a £5 note for something costing ${TT.pounds(cost)}. How much change?`, (500 - cost) / 100, { decimal: true, prefix: '£', hint: 'Count on to the next pound, then on to £5.', explain: `£5.00 − ${TT.pounds(cost)} = ${TT.pounds(500 - cost)}` });
  } });
  const SHOP = [['sandwich', 'sandwiches', 285], ['drink', 'drinks', 95], ['apple', 'apples', 45], ['notebook', 'notebooks', 150], ['pen', 'pens', 75], ['cake', 'cakes', 120], ['yoyo', 'yoyos', 199], ['book', 'books', 499]];
  add({ id: 'm.mo.problems', strand: MO, y: 4, title: 'Money problems', gen: (r) => {
    const [x, y] = r.sample(SHOP, 2), q1 = r.int(2, 4), tot = x[2] * q1 + y[2];
    const pay = [500, 1000, 2000, 5000].find((v) => v > tot);
    const an = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
    const p = `${TT.cap(an(x[0]))} costs ${TT.money(x[2])} and ${an(y[0])} costs ${TT.money(y[2])}. ${name(r)} buys ${q1} ${x[1]} and one ${y[0]}, and pays with a £${pay / 100} note. How much change do they get?`;
    return num(p, (pay - tot) / 100, { decimal: true, prefix: '£', hint: 'Find the total cost first, then take it away from the note.', explain: `${q1} × ${TT.pounds(x[2])} + ${TT.pounds(y[2])} = ${TT.pounds(tot)}, so the change is ${TT.pounds(pay - tot)}` });
  } });
  add({ id: 'm.mo.multi', strand: MO, y: 5, title: 'Money: multi-step', gen: (r) => {
    const a = r.int(105, 350), qa = r.int(2, 5), b = r.int(40, 95), qb = r.int(2, 6), tot = a * qa + b * qb, pay = Math.ceil(tot / 1000) * 1000 + (r.chance(0.5) ? 1000 : 0);
    return num(`Tickets cost ${TT.pounds(a)} each and programmes cost ${b}p each. A family buys ${qa} tickets and ${qb} programmes. They pay £${pay / 100}. How much change?`, (pay - tot) / 100, { decimal: true, prefix: '£', hint: 'Work out each cost, add them, then find the change.', explain: `${qa} × ${TT.pounds(a)} + ${qb} × ${b}p = ${TT.pounds(tot)}; change ${TT.pounds(pay - tot)}` });
  } });

  /* ================= Time ================= */
  const TI = 'Time';
  const hName = (h) => ((h + 11) % 12) + 1;
  const timeWords = (h, m) => {
    h = hName(h);
    if (m === 0) return `${h} o'clock`;
    if (m === 30) return `half past ${h}`;
    if (m === 15) return `quarter past ${h}`;
    if (m === 45) return `quarter to ${hName(h + 1)}`;
    if (m < 30) return `${m} minute${m > 1 ? 's' : ''} past ${h}`.replace(/^(5|10|20|25) minutes/, '$1');
    const to = 60 - m;
    return `${to} minute${to > 1 ? 's' : ''} to ${hName(h + 1)}`.replace(/^(5|10|20|25) minutes/, '$1');
  };
  TT.timeWords = timeWords;
  const digital = (h, m) => `${hName(h)}:${String(m).padStart(2, '0')}`;
  const clockQ = (r, mins, extra) => {
    const h = r.int(1, 12), m = r.pick(mins);
    const c = timeWords(h, m);
    const wr = [timeWords(h + 1, m), timeWords(h, (m + 30) % 60), timeWords(h - 1, m), timeWords(h, (60 - m) % 60), timeWords(h, (m + 15) % 60)];
    return Q.mc(r, Object.assign({ prompt: 'What time does the clock show?', vis: S.clock(h, m), correct: c, wrong: wr, hint: 'The long hand shows the minutes. The short hand shows the hour.', explain: `It is ${c}.` }, extra || {}));
  };
  add({ id: 'm.ti.oclock', strand: TI, y: 1, title: "O'clock and half past", gen: (r) => clockQ(r, [0, 30], { n: 3 }) });
  add({ id: 'm.ti.days', strand: TI, y: 1, title: 'Days and months', gen: (r) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const useM = r.chance(0.4), L = useM ? months : days, i = r.int(0, L.length - 1), after = r.chance(0.5);
    const ans = L[(i + (after ? 1 : -1) + L.length) % L.length];
    return Q.mc(r, { prompt: `Which ${useM ? 'month' : 'day'} comes ${after ? 'after' : 'before'} ${L[i]}?`, correct: ans, wrong: L.filter((x) => x !== ans && x !== L[i]), n: 3, hint: `Say the ${useM ? 'months' : 'days'} in order.`, explain: `${ans} comes ${after ? 'after' : 'before'} ${L[i]}.` });
  } });
  add({ id: 'm.ti.quarter', strand: TI, y: 2, title: 'Quarter past and quarter to', gen: (r) => clockQ(r, [0, 15, 30, 45]) });
  add({ id: 'm.ti.five', strand: TI, y: 2, title: 'Time to 5 minutes', gen: (r) => clockQ(r, [5, 10, 20, 25, 35, 40, 50, 55, 15, 45]) });
  add({ id: 'm.ti.facts', strand: TI, y: 2, title: 'Time facts', gen: (r) => { const [p, a] = r.pick([['How many minutes are in an hour?', 60], ['How many hours are in a day?', 24], ['How many days are in a week?', 7], ['How many months are in a year?', 12], ['How many seconds are in a minute?', 60], ['How many minutes are in half an hour?', 30], ['How many minutes are in a quarter of an hour?', 15], ['How many days are in a normal year?', 365]]); return num(p, a, { hint: 'This is a fact to remember.', explain: `${a}.` }); } });
  add({ id: 'm.ti.minute', strand: TI, y: 3, title: 'Time to the minute', gen: (r) => {
    const h = r.int(1, 12), m = r.int(1, 59);
    if (m % 5 === 0) return null;
    if (r.chance(0.5)) return Q.mc(r, { prompt: 'What time does the clock show?', vis: S.clock(h, m), correct: digital(h, m), wrong: [digital(h + 1, m), digital(h, (m + 5) % 60), digital(h, 60 - m), digital(hName(h - 1), m)], hint: 'Count the minutes in 5s, then in 1s.', explain: `It is ${timeWords(h, m)} (${digital(h, m)}).` });
    return clockQ(r, [m]);
  } });
  add({ id: 'm.ti.duration', strand: TI, y: 3, title: 'How long does it take?', gen: (r) => {
    const h = r.int(1, 10), m = r.pick([0, 5, 10, 15, 20, 30, 40, 45]), d = r.pick([15, 20, 25, 30, 35, 40, 45, 50, 75, 90]);
    const t2 = h * 60 + m + d, h2 = Math.floor(t2 / 60), m2 = t2 % 60;
    if (r.chance(0.5)) return Q.mc(r, { prompt: `A film starts at ${digital(h, m)}. It lasts ${d} minutes. What time does it finish?`, correct: digital(h2, m2), wrong: [digital(h2 + 1, m2), digital(h, (m + d) % 60), digital(h2, (m2 + 10) % 60), digital(h2 - 1, m2)], hint: 'Count on to the next hour first, then count on the rest.', explain: `${digital(h, m)} + ${d} minutes = ${digital(h2, m2)}` });
    return num(`A lesson starts at ${digital(h, m)} and ends at ${digital(h2, m2)}. How many minutes long is it?`, d, { unit: ' minutes', hint: 'Count on from the start time to the end time.', explain: `It lasts ${d} minutes.` });
  } });
  add({ id: 'm.ti.24h', strand: TI, y: 4, title: '12-hour and 24-hour clock', gen: (r) => {
    const h = r.int(1, 12), m = r.pick([0, 5, 15, 20, 30, 45, 50]), pm = r.chance(0.6);
    const h24 = pm ? (h === 12 ? 12 : h + 12) : h === 12 ? 0 : h;
    const s24 = String(h24).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    const s12 = `${h}:${String(m).padStart(2, '0')} ${pm ? 'pm' : 'am'}`;
    const wrong24 = [String((h24 + 12) % 24).padStart(2, '0') + ':' + String(m).padStart(2, '0'), String(h).padStart(2, '0') + ':' + String((m + 30) % 60).padStart(2, '0'), String((h24 + 2) % 24).padStart(2, '0') + ':' + String(m).padStart(2, '0')];
    if (r.chance(0.5)) return Q.mc(r, { prompt: `What is ${s12} in 24-hour time?`, correct: s24, wrong: wrong24, hint: 'For pm times, add 12 to the hour (except 12 pm).', explain: `${s12} = ${s24}` });
    return Q.mc(r, { prompt: `What is ${s24} in 12-hour time?`, correct: s12, wrong: [`${h}:${String(m).padStart(2, '0')} ${pm ? 'am' : 'pm'}`, `${hName(h + 2)}:${String(m).padStart(2, '0')} ${pm ? 'pm' : 'am'}`, `${h24}:${String(m).padStart(2, '0')} pm`], hint: 'If the hour is more than 12, take away 12 and it is pm.', explain: `${s24} = ${s12}` });
  } });
  add({ id: 'm.ti.convert', strand: TI, y: 4, title: 'Converting units of time', gen: (r) => { const k = r.int(0, 4); const n = r.int(2, 9); const opts = [[`How many minutes are in ${n} hours?`, n * 60], [`How many seconds are in ${n} minutes?`, n * 60], [`How many days are in ${n} weeks?`, n * 7], [`How many months are in ${n} years?`, n * 12], [`How many hours are in ${n} days?`, n * 24]]; const [p, a] = opts[k]; return num(p, a, { hint: 'Use the fact for one, then multiply.', explain: `${a}.` }); } });
  add({ id: 'm.ti.timetable', strand: TI, y: 5, title: 'Timetables', gen: (r) => {
    const stops = ['Park Road', 'High Street', 'Library', 'Station'];
    const start = r.int(8, 10) * 60 + r.pick([0, 10, 20, 35, 45]);
    const gaps = [r.pick([8, 10, 12, 15]), r.pick([5, 7, 9, 11]), r.pick([10, 12, 14, 18])];
    const buses = [0, 1, 2].map((b) => { let t = start + b * r.pick([30, 40]); return stops.map((_, i) => { if (i) t += gaps[i - 1]; return t; }); });
    const f = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    const tbl = `<table class="tt"><tr><th>Stop</th><th>Bus A</th><th>Bus B</th><th>Bus C</th></tr>${stops.map((s, i) => `<tr><td>${s}</td>${buses.map((b) => `<td>${f(b[i])}</td>`).join('')}</tr>`).join('')}</table>`;
    const b = r.int(0, 2), i = r.int(0, 2), j = r.int(i + 1, 3);
    return num(`Look at the bus timetable. How many minutes does Bus ${'ABC'[b]} take to get from ${stops[i]} to ${stops[j]}?`, buses[b][j] - buses[b][i], { vis: tbl, unit: ' minutes', hint: 'Find both times in that bus column and count on.', explain: `${f(buses[b][i])} to ${f(buses[b][j])} is ${buses[b][j] - buses[b][i]} minutes.` });
  } });

  /* ================= Measuring ================= */
  const ME = 'Measuring';
  add({ id: 'm.me.compare', strand: ME, y: 0, title: 'Longer, taller, heavier', gen: (r) => {
    const sets = [[['🐘', 'an elephant'], ['🐭', 'a mouse']], [['🚌', 'a bus'], ['🚲', 'a bike']], [['🍉', 'a watermelon'], ['🍓', 'a strawberry']], [['🦒', 'a giraffe'], ['🐈', 'a cat']], [['🏠', 'a house'], ['🐶', 'a dog']], [['🐋', 'a whale'], ['🐠', 'a fish']]];
    const [big, small] = r.pick(sets), q = r.pick(['heavier', 'bigger', 'lighter', 'smaller']);
    const ans = q === 'heavier' || q === 'bigger' ? big : small;
    return Q.mc(r, { prompt: `Which is ${q}?`, correct: { t: ans[0], a: ans[1] }, wrong: [{ t: (ans === big ? small : big)[0] }], n: 2, cls: 'emojiopts', hint: 'Think about holding them, or standing next to them.', explain: `${TT.cap(ans[1])} is ${q}.` });
  } });
  add({ id: 'm.me.ruler', strand: ME, y: 1, title: 'Measuring with a ruler', gen: (r) => { const l = r.int(2, 14); return num('How long is the red bar?', l, { vis: S.ruler(l, 15), unit: ' cm', hint: 'The bar starts at 0. Where does it end?', explain: `The bar is ${l} cm long.` }); } });
  add({ id: 'm.me.units', strand: ME, y: 2, title: 'Choosing units', gen: (r) => {
    const items = [['the length of a pencil', 'centimetres', ['metres', 'kilograms', 'litres']], ['the length of a football pitch', 'metres', ['centimetres', 'grams', 'millilitres']], ['the weight of a bag of potatoes', 'kilograms', ['grams', 'metres', 'litres']], ['the weight of a strawberry', 'grams', ['kilograms', 'centimetres', 'litres']], ['the water in a bath', 'litres', ['millilitres', 'kilograms', 'metres']], ['the medicine on a spoon', 'millilitres', ['litres', 'grams', 'metres']], ['the height of a door', 'metres', ['kilometres', 'grams', 'millilitres']], ['the weight of a car', 'kilograms', ['grams', 'litres', 'centimetres']]];
    const [w, c, ws] = r.pick(items);
    return Q.mc(r, { prompt: `Which unit would you use to measure ${w}?`, correct: c, wrong: ws, hint: 'Length: cm, m. Weight: g, kg. Liquid: ml, l.', explain: `You would use ${c}.` });
  } });
  add({ id: 'm.me.scales', strand: ME, y: 2, title: 'Reading scales', gen: (r) => {
    const [max, step, le, unit] = r.pick([[100, 10, 2, 'ml'], [50, 5, 2, 'ml'], [500, 50, 2, 'g'], [1000, 100, 2, 'ml'], [20, 2, 5, 'kg']]);
    const v = step * r.int(1, max / step - 1);
    return num(`How much is shown on the scale?`, v, { vis: S.scale(max, step, le, v, unit), unit: ' ' + unit, hint: `Work out what each small mark is worth. Here each mark is ${step} ${unit}.`, explain: `It shows ${v} ${unit}.` });
  } });
  add({ id: 'm.me.convert3', strand: ME, y: 3, title: 'Converting measures', gen: (r) => { const k = r.int(0, 3), n = r.int(2, 9); const [p, a] = [[`How many centimetres are in ${n} metres?`, n * 100], [`How many millimetres are in ${n} centimetres?`, n * 10], [`How many grams are in ${n} kilograms?`, n * 1000], [`How many millilitres are in ${n} litres?`, n * 1000]][k]; return num(p, a, { hint: '1 m = 100 cm, 1 cm = 10 mm, 1 kg = 1000 g, 1 l = 1000 ml.', explain: `${a}.` }); } });
  const rect = (w, h, lw, lh) => S.svg(260, 170, `<rect x="40" y="30" width="${w}" height="${h}" style="fill:var(--blueSoft);stroke:var(--ink);stroke-width:3"/><text x="${40 + w / 2}" y="22" text-anchor="middle" class="st">${lw}</text><text x="${48 + w}" y="${34 + h / 2}" class="st">${lh}</text>`);
  add({ id: 'm.me.perimeter', strand: ME, y: 3, title: 'Perimeter', gen: (r) => { const a = r.int(3, 15), b = r.int(2, 10); return num('What is the perimeter of this rectangle?', 2 * (a + b), { vis: rect(Math.min(180, a * 12), Math.min(120, b * 12), a + ' cm', b + ' cm'), unit: ' cm', hint: 'Perimeter is the distance all the way round. Add all four sides.', explain: `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} cm` }); } });
  add({ id: 'm.me.area', strand: ME, y: 4, title: 'Area by counting squares', gen: (r) => {
    const W = r.int(3, 6), H = r.int(2, 5), cut = r.chance(0.6) ? [r.int(1, W - 1), r.int(1, H - 1)] : null;
    let cells = 0, b = '';
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { if (cut && i >= W - cut[0] && j < cut[1]) continue; cells++; b += `<rect x="${10 + i * 30}" y="${10 + j * 30}" width="30" height="30" style="fill:var(--sunSoft);stroke:var(--ink);stroke-width:1.5"/>`; }
    return num('Each square is 1 cm². What is the area of the shape?', cells, { vis: S.svg(W * 30 + 20, H * 30 + 20, b), unit: ' cm²', hint: 'Count the squares carefully. Mark each one as you count.', explain: `There are ${cells} squares, so the area is ${cells} cm².` });
  } });
  add({ id: 'm.me.convert4', strand: ME, y: 4, title: 'Converting units with decimals', gen: (r) => { const k = r.int(0, 3), n = TT.round(r.int(11, 95) / 10, 1); const [p, a] = [[`${n} kg = □ g`, n * 1000], [`${n} km = □ m`, n * 1000], [`${n} l = □ ml`, n * 1000], [`${n} m = □ cm`, n * 100]][k]; return num(p, Math.round(a), { big: p, hint: 'kilo means 1000. 1 m = 100 cm.', explain: p.replace('□', Math.round(a)) }); } });
  add({ id: 'm.me.area5', strand: ME, y: 5, title: 'Area and perimeter of rectangles', gen: (r) => { const a = r.int(4, 15), b = r.int(3, 12); if (r.chance(0.5)) return num(`A rectangle is ${a} cm long and ${b} cm wide. What is its area?`, a * b, { unit: ' cm²', hint: 'Area = length × width.', explain: `${a} × ${b} = ${a * b} cm²` }); const area = a * b; return num(`A rectangle has an area of ${area} cm². One side is ${a} cm. How long is the other side?`, b, { unit: ' cm', hint: 'Divide the area by the side you know.', explain: `${area} ÷ ${a} = ${b} cm` }); } });
  add({ id: 'm.me.volume', strand: ME, y: 6, title: 'Area of triangles and volume', gen: (r) => { if (r.chance(0.5)) { const b = r.int(2, 12) * 2, h = r.int(3, 12); return num(`A triangle has a base of ${b} cm and a height of ${h} cm. What is its area?`, (b * h) / 2, { unit: ' cm²', hint: 'Area of a triangle = ½ × base × height.', explain: `½ × ${b} × ${h} = ${(b * h) / 2} cm²` }); } const a = r.int(2, 10), b = r.int(2, 8), c = r.int(2, 6); return num(`A cuboid is ${a} cm by ${b} cm by ${c} cm. What is its volume?`, a * b * c, { unit: ' cm³', hint: 'Volume = length × width × height.', explain: `${a} × ${b} × ${c} = ${a * b * c} cm³` }); } });

  /* ================= Shapes and position ================= */
  const SH = 'Shapes and position';
  const shapeQ = (r, names) => { const nm = r.pick(names); return Q.mc(r, { prompt: 'What is this shape called?', vis: S.shape2D(nm), correct: nm, wrong: names.filter((x) => x !== nm), n: 3, hint: 'Count the sides and corners.', explain: `It is a ${nm}.` }); };
  add({ id: 'm.sh.2d', strand: SH, y: 0, title: 'Naming flat shapes', gen: (r) => shapeQ(r, ['circle', 'triangle', 'square', 'rectangle']) });
  add({ id: 'm.sh.2dmore', strand: SH, y: 1, title: 'More flat shapes', gen: (r) => shapeQ(r, ['circle', 'triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'oval', 'semicircle']) });
  add({ id: 'm.sh.3d', strand: SH, y: 1, title: 'Solid shapes', gen: (r) => { const nm = r.pick(S.shape3DNames); return Q.mc(r, { prompt: 'What is this solid shape called?', vis: S.shape3D(nm), correct: nm, wrong: S.shape3DNames.filter((x) => x !== nm), n: 3, hint: 'Look at the faces: are they flat or curved? What shape are they?', explain: `It is a ${nm}.` }); } });
  add({ id: 'm.sh.turns', strand: SH, y: 1, title: 'Turns', gen: (r) => {
    const dirs = ['⬆️', '➡️', '⬇️', '⬅️'], names = ['up', 'right', 'down', 'left'];
    const s = r.int(0, 3), t = r.pick([1, 2, 3]), cw = r.chance(0.6) || t === 2;
    const e = (s + (cw ? t : -t) + 4) % 4, tn = ['', 'a quarter turn', 'a half turn', 'a three-quarter turn'][t];
    return Q.mc(r, { prompt: `The arrow points ${names[s]}. It makes ${tn}${t === 2 ? '' : cw ? ' clockwise' : ' anticlockwise'}. Which way does it point now?`, vis: `<div class="bigemoji">${dirs[s]}</div>`, correct: { t: dirs[e], a: names[e] }, wrong: dirs.filter((_, i) => i !== e).map((d) => ({ t: d })), n: 4, cls: 'emojiopts', hint: 'Clockwise means the way clock hands turn. A quarter turn is one step round.', explain: `It points ${names[e]}.` });
  } });
  const SIDES = { triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6, octagon: 8, heptagon: 7 };
  add({ id: 'm.sh.props2d', strand: SH, y: 2, title: 'Sides and corners', gen: (r) => { const nm = r.pick(Object.keys(SIDES).filter((x) => x !== 'heptagon')), c = r.chance(0.5); return num(`How many ${c ? 'corners (vertices)' : 'sides'} does a ${nm} have?`, SIDES[nm], { vis: S.shape2D(nm), hint: 'Count them carefully, touching each one.', explain: `A ${nm} has ${SIDES[nm]} ${c ? 'vertices' : 'sides'}.` }); } });
  const P3 = { cube: [6, 12, 8], cuboid: [6, 12, 8], 'square-based pyramid': [5, 8, 5], 'triangular prism': [5, 9, 6] };
  add({ id: 'm.sh.props3d', strand: SH, y: 2, title: 'Faces, edges and vertices', gen: (r) => { const nm = r.pick(Object.keys(P3)), k = r.int(0, 2), w = ['faces', 'edges', 'vertices (corners)'][k]; return num(`How many ${w} does a ${nm} have?`, P3[nm][k], { vis: S.shape3D(nm), hint: 'Faces are flat surfaces, edges are where two faces meet, vertices are corners.', explain: `A ${nm} has ${P3[nm][0]} faces, ${P3[nm][1]} edges and ${P3[nm][2]} vertices.` }); } });
  add({ id: 'm.sh.symmetry', strand: SH, y: 2, title: 'Lines of symmetry', gen: (r) => {
    const sym = ['square', 'rectangle', 'triangle', 'pentagon', 'hexagon', 'kite', 'rhombus', 'trapezium', 'circle', 'semicircle'], no = ['parallelogram', 'right-angled triangle'];
    const yes = r.chance(0.55), nm = r.pick(yes ? sym : no);
    const vis = S.shape2D(nm).replace('</svg>', '<line x1="80" y1="0" x2="80" y2="140" style="stroke:var(--coral);stroke-width:3;stroke-dasharray:8 6"/></svg>');
    return Q.tf(r, { prompt: 'Is the dotted line a line of symmetry?', vis, truth: yes, hint: 'Imagine folding the shape along the line. Would both halves match exactly?', explain: yes ? 'Yes: both halves match when folded.' : 'No: the two halves do not match.' });
  } });
  add({ id: 'm.sh.rightangles', strand: SH, y: 3, title: 'Right angles', gen: (r) => { const d = r.pick([30, 45, 60, 90, 90, 120, 135, 150]), rot = r.int(0, 3) * 30; const c = d < 90 ? 'smaller than a right angle' : d === 90 ? 'a right angle' : 'bigger than a right angle'; return Q.mc(r, { prompt: 'What kind of angle is this?', vis: S.angle(d, rot), correct: c, wrong: ['smaller than a right angle', 'a right angle', 'bigger than a right angle'], sort: 'keep', n: 3, hint: 'A right angle is a square corner, like the corner of a book.', explain: `It is ${c}.` }); } });
  add({ id: 'm.sh.lines', strand: SH, y: 3, title: 'Parallel and perpendicular lines', gen: (r) => {
    const k = r.int(0, 3);
    const vis = [S.svg(200, 120, `<line x1="20" y1="35" x2="180" y2="35" class="sk"/><line x1="20" y1="85" x2="180" y2="85" class="sk"/>`), S.svg(200, 140, `<line x1="20" y1="70" x2="180" y2="70" class="sk"/><line x1="100" y1="10" x2="100" y2="130" class="sk"/>`), S.svg(200, 120, `<line x1="20" y1="60" x2="180" y2="60" class="sk"/>`), S.svg(120, 140, `<line x1="60" y1="10" x2="60" y2="130" class="sk"/>`)][k];
    const c = ['parallel', 'perpendicular', 'horizontal', 'vertical'][k];
    return Q.mc(r, { prompt: k < 2 ? 'What word describes these two lines?' : 'What word describes this line?', vis, correct: c, wrong: ['parallel', 'perpendicular', 'horizontal', 'vertical'], n: 4, sort: 'keep', hint: 'Parallel lines never meet. Perpendicular lines meet at a right angle. Horizontal goes across; vertical goes up and down.', explain: `They are ${c}.` });
  } });
  add({ id: 'm.sh.angles4', strand: SH, y: 4, title: 'Acute, obtuse and right angles', gen: (r) => { const d = r.pick([20, 35, 50, 70, 90, 110, 130, 150, 165]), rot = r.int(0, 5) * 20; const c = d < 90 ? 'acute' : d === 90 ? 'right angle' : 'obtuse'; return Q.mc(r, { prompt: 'What type of angle is this?', vis: S.angle(d, rot), correct: c, wrong: ['acute', 'right angle', 'obtuse'], sort: 'keep', n: 3, hint: 'Acute is less than a right angle. Obtuse is more than a right angle but less than a straight line.', explain: `It is ${c === 'right angle' ? 'a right angle' : 'an ' + c + ' angle'}.` }); } });
  add({ id: 'm.sh.triangles', strand: SH, y: 4, title: 'Triangles and quadrilaterals', gen: (r) => { const [p, c, w] = r.pick([['A triangle with all three sides equal is called', 'equilateral', ['isosceles', 'scalene', 'right-angled']], ['A triangle with two equal sides is called', 'isosceles', ['equilateral', 'scalene', 'right-angled']], ['A triangle with no equal sides is called', 'scalene', ['isosceles', 'equilateral', 'regular']], ['A quadrilateral with only one pair of parallel sides is a', 'trapezium', ['rhombus', 'rectangle', 'square']], ['A quadrilateral with four equal sides but no right angles is a', 'rhombus', ['square', 'trapezium', 'kite']], ['A quadrilateral with two pairs of parallel sides and no right angles is a', 'parallelogram', ['kite', 'trapezium', 'rectangle']]]); return Q.mc(r, { prompt: p + '...', correct: c, wrong: w, hint: 'Think about equal sides and parallel sides.', explain: `${p} ${c}.` }); } });
  add({ id: 'm.sh.coords', strand: SH, y: 4, title: 'Coordinates', gen: (r) => { const x = r.int(1, 7), y = r.intEx(1, 7, [x]); return Q.mc(r, { prompt: 'What are the coordinates of point A?', vis: S.grid([[x, y, 'A']]), correct: `(${x}, ${y})`, wrong: [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y - 1})`], hint: 'Go along the bottom first (x), then up (y). Along the corridor, then up the stairs.', explain: `A is at (${x}, ${y}).` }); } });
  add({ id: 'm.sh.degrees', strand: SH, y: 5, title: 'Angles on a line and round a point', gen: (r) => { if (r.chance(0.6)) { const a = r.int(15, 165); return num(`Two angles sit on a straight line. One is ${a}°. What is the other?`, 180 - a, { unit: '°', hint: 'Angles on a straight line add up to 180°.', explain: `180 − ${a} = ${180 - a}°` }); } const a = r.int(60, 150), b = r.int(60, 150); return num(`Three angles meet at a point. Two are ${a}° and ${b}°. What is the third?`, 360 - a - b, { unit: '°', hint: 'Angles round a point add up to 360°.', explain: `360 − ${a} − ${b} = ${360 - a - b}°` }); } });
  add({ id: 'm.sh.polygons', strand: SH, y: 5, title: 'Polygons', gen: (r) => { const L = [[5, 'pentagon'], [6, 'hexagon'], [7, 'heptagon'], [8, 'octagon'], [10, 'decagon']]; const [n, nm] = r.pick(L); return Q.mc(r, { prompt: `What is the name of a polygon with ${n} sides?`, correct: nm, wrong: L.map((x) => x[1]).filter((x) => x !== nm), hint: 'penta = 5, hexa = 6, hepta = 7, octa = 8, deca = 10.', explain: `A ${n}-sided polygon is a ${nm}.` }); } });
  add({ id: 'm.sh.triangle6', strand: SH, y: 6, title: 'Missing angles in triangles', gen: (r) => { const a = r.int(20, 100), b = r.int(20, 150 - a); return num(`A triangle has angles of ${a}° and ${b}°. What is the third angle?`, 180 - a - b, { unit: '°', hint: 'Angles in a triangle add up to 180°.', explain: `180 − ${a} − ${b} = ${180 - a - b}°` }); } });

  /* ================= Charts and data ================= */
  const ST = 'Charts and data';
  const CATS = [['Fruit', ['apples', 'bananas', 'grapes', 'pears', 'plums']], ['Pets', ['cats', 'dogs', 'fish', 'rabbits', 'hamsters']], ['Colours', ['red', 'blue', 'green', 'yellow', 'purple']], ['Sports', ['football', 'tennis', 'swimming', 'netball', 'cricket']]];
  add({ id: 'm.st.tally', strand: ST, y: 2, title: 'Tally charts', gen: (r) => { const n = r.int(3, 19); return num('What number does this tally show?', n, { vis: S.tally(n), hint: 'Each crossed group is 5. Count in 5s, then add the extra lines.', explain: `The tally shows ${n}.` }); } });
  add({ id: 'm.st.picto', strand: ST, y: 2, title: 'Pictograms', gen: (r) => {
    const [cat, items] = r.pick(CATS), it = r.sample(items, 3), vals = it.map(() => r.int(1, 8));
    const e = r.pick(['😊', '⭐', '🔵']);
    const tbl = `<table class="picto">${it.map((x, i) => `<tr><td>${x}</td><td>${e.repeat(vals[i])}</td></tr>`).join('')}</table>`;
    const [a, b] = pick2(r, 3);
    if (vals[a] === vals[b] || r.chance(0.4)) return num(`How many children chose ${it[a]}?`, vals[a], { vis: tbl, hint: 'Count the pictures in that row.', explain: `${vals[a]} children chose ${it[a]}.` });
    const hi = vals[a] > vals[b] ? a : b, lo = hi === a ? b : a;
    return num(`How many more children chose ${it[hi]} than ${it[lo]}?`, vals[hi] - vals[lo], { vis: tbl, hint: 'Count both rows, then find the difference.', explain: `${vals[hi]} − ${vals[lo]} = ${vals[hi] - vals[lo]}` });
  } });
  add({ id: 'm.st.bar', strand: ST, y: 3, title: 'Bar charts', gen: (r) => {
    const [, items] = r.pick(CATS), it = r.sample(items, 4), step = r.pick([1, 2, 5]), vals = it.map(() => step * r.int(1, 10));
    const k = r.int(0, 2), [a, b] = pick2(r, 4);
    const vis = S.bars(it, vals, step * 2);
    if (k === 0) return num(`How many voted for ${it[a]}?`, vals[a], { vis, hint: 'Go to the top of the bar, then across to the numbers.', explain: `${vals[a]} voted for ${it[a]}.` });
    if (k === 1) { if (vals[a] === vals[b]) return null; const hi = vals[a] > vals[b] ? a : b, lo = hi === a ? b : a; return num(`How many more voted for ${it[hi]} than ${it[lo]}?`, vals[hi] - vals[lo], { vis, hint: 'Read both bars and find the difference.', explain: `${vals[hi]} − ${vals[lo]} = ${vals[hi] - vals[lo]}` }); }
    return num('How many votes were there altogether?', vals.reduce((x, y) => x + y, 0), { vis, hint: 'Read every bar and add them up.', explain: vals.join(' + ') + ' = ' + vals.reduce((x, y) => x + y, 0) });
  } });
  add({ id: 'm.st.pictokey', strand: ST, y: 3, title: 'Pictograms with a key', gen: (r) => {
    const [, items] = r.pick(CATS), it = r.sample(items, 3), key = r.pick([2, 5, 10]), cnt = it.map(() => r.int(1, 6));
    const tbl = `<table class="picto">${it.map((x, i) => `<tr><td>${x}</td><td>${'🟦'.repeat(cnt[i])}</td></tr>`).join('')}</table><p class="key">🟦 = ${key} children</p>`;
    const a = r.int(0, 2);
    return num(`How many children chose ${it[a]}?`, cnt[a] * key, { vis: tbl, hint: `Each square stands for ${key}. Count the squares, then multiply by ${key}.`, explain: `${cnt[a]} × ${key} = ${cnt[a] * key}` });
  } });
  add({ id: 'm.st.line', strand: ST, y: 4, title: 'Line graphs', gen: (r) => {
    const hrs = ['9am', '10am', '11am', '12pm', '1pm', '2pm'], v = []; let t = r.int(4, 10);
    for (let i = 0; i < 6; i++) { v.push(t); t = Math.max(0, t + r.int(-1, 4)); }
    const vis = S.line(hrs, v, 2), [a, b] = pick2(r, 6);
    if (r.chance(0.5)) return num(`The graph shows the temperature in °C. What was the temperature at ${hrs[a]}?`, v[a], { vis, unit: '°C', hint: 'Find the time along the bottom, go up to the line, then across.', explain: `At ${hrs[a]} it was ${v[a]}°C.` });
    return num(`How much warmer was it at ${hrs[Math.max(a, b)]} than at ${hrs[Math.min(a, b)]}? (It could be 0.)`, Math.abs(v[Math.max(a, b)] - v[Math.min(a, b)]), { vis, unit: '°C', hint: 'Read both temperatures, then find the difference.', explain: `${v[Math.max(a, b)]} − ${v[Math.min(a, b)]} = ${Math.abs(v[Math.max(a, b)] - v[Math.min(a, b)])}` });
  } });
  add({ id: 'm.st.table', strand: ST, y: 5, title: 'Reading tables', gen: (r) => {
    const classes = ['Oak', 'Ash', 'Elm'], days = ['Mon', 'Tue', 'Wed', 'Thu'], d = classes.map(() => days.map(() => r.int(5, 30)));
    const tbl = `<table class="tt"><tr><th>Class</th>${days.map((x) => `<th>${x}</th>`).join('')}</tr>${classes.map((c, i) => `<tr><td>${c}</td>${d[i].map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
    const c = r.int(0, 2);
    return num(`The table shows books read each day. How many books did ${classes[c]} class read altogether?`, d[c].reduce((x, y) => x + y, 0), { vis: tbl, hint: 'Add along that row.', explain: d[c].join(' + ') + ' = ' + d[c].reduce((x, y) => x + y, 0) });
  } });
  add({ id: 'm.st.mean', strand: ST, y: 6, title: 'Mean average', gen: (r) => { const n = r.int(3, 5), m = r.int(4, 30); let v = Array.from({ length: n - 1 }, () => m + r.int(-5, 5)); v.push(m * n - v.reduce((a, b) => a + b, 0)); if (v.some((x) => x < 0) || new Set(v).size < 2) return null; v = r.shuffle(v); return num(`What is the mean of these numbers: ${v.join(', ')}?`, m, { hint: 'Add them all up, then divide by how many numbers there are.', explain: `(${v.join(' + ')}) ÷ ${n} = ${m}` }); } });

  /* ================= Problem solving ================= */
  const PS = 'Problem solving';
  add({ id: 'm.ps.pattern', strand: PS, y: 0, title: 'Patterns', gen: (r) => {
    const pool = ['🔴', '🔵', '🟡', '🟢', '⭐', '🌙', '🐱', '🐶'], [a, b, c] = r.sample(pool, 3);
    const unit = r.pick([[a, b], [a, a, b], [a, b, c], [a, b, b]]), len = unit.length * 2 + r.int(0, unit.length - 1);
    const seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]), ans = unit[len % unit.length];
    return Q.mc(r, { prompt: 'What comes next in the pattern?', vis: `<div class="bigemoji row">${seq.join(' ')} ❓</div>`, correct: { t: ans }, wrong: [a, b, c].filter((x) => x !== ans).map((t) => ({ t })), n: 3, cls: 'emojiopts', hint: 'Say the pattern out loud. What repeats?', explain: `The pattern repeats ${unit.join(' ')}.` });
  } });
  add({ id: 'm.ps.word1', strand: PS, y: 1, title: 'Number stories', gen: (r) => {
    const k = r.int(0, 3), a = r.int(2, 10), b = r.int(1, 9), n = name(r);
    const [p, ans] = [[`${n} has ${a} sweets. ${n} gets ${b} more. How many sweets now?`, a + b], [`There are ${a + b} birds in a tree. ${b} fly away. How many are left?`, a], [`${n} has ${a} red pens and ${b} blue pens. How many pens is that?`, a + b], [`${n} had ${a + b} stickers and gave ${b} to a friend. How many are left?`, a]][k];
    return num(p, ans, { hint: 'Do you need to add or take away?', explain: `The answer is ${ans}.` });
  } });
  add({ id: 'm.ps.numpattern', strand: PS, y: 2, title: 'Number patterns and rules', gen: (r) => {
    const st = r.int(2, 6), s0 = r.int(1, 20), up = r.chance(0.7), seq = [0, 1, 2, 3].map((i) => s0 + (up ? 1 : -1) * st * i + (up ? 0 : st * 4));
    const rule = `${up ? 'add' : 'take away'} ${st} each time`;
    return Q.mc(r, { prompt: `What is the rule? ${seq.join(', ')}`, big: seq.join(', '), correct: rule, wrong: [`${up ? 'add' : 'take away'} ${st + 1} each time`, `${up ? 'add' : 'take away'} ${st - 1} each time`, `${up ? 'take away' : 'add'} ${st} each time`, `${up ? 'add' : 'take away'} ${st * 2} each time`].filter((x) => !/ 0 each|-/.test(x)), hint: 'Find the difference between two numbers next to each other.', explain: `The rule is: ${rule}.` });
  } });
  add({ id: 'm.ps.puzzles', strand: PS, y: 3, title: 'Number puzzles', gen: (r) => {
    const k = r.int(0, 2);
    if (k === 0) { const x = r.int(3, 30), a = r.int(2, 15); return num(`I think of a number and add ${a}. The answer is ${x + a}. What was my number?`, x, { hint: 'Work backwards: do the opposite.', explain: `${x + a} − ${a} = ${x}` }); }
    if (k === 1) { const x = r.int(2, 12), m = r.int(2, 5), a = r.int(1, 10); return num(`I think of a number, multiply it by ${m}, then add ${a}. The answer is ${x * m + a}. What was my number?`, x, { hint: 'Work backwards: take away first, then divide.', explain: `(${x * m + a} − ${a}) ÷ ${m} = ${x}` }); }
    const a = r.int(5, 20), b = r.int(1, a - 1); return num(`Two numbers add up to ${a + b}. Their difference is ${a - b}. What is the bigger number?`, a, { hint: 'Try pairs that add to the total, and check the difference.', explain: `${a} + ${b} = ${a + b} and ${a} − ${b} = ${a - b}` });
  } });
  add({ id: 'm.ps.logic', strand: PS, y: 4, title: 'Multi-step reasoning', gen: (r) => {
    const k = r.int(0, 2);
    if (k === 0) { const rub = r.int(10, 40), d = r.int(5, 30); return num(`A pencil costs ${d}p more than a rubber. Together they cost ${2 * rub + d}p. How much does the rubber cost?`, rub, { unit: 'p', hint: 'Take away the difference, then halve what is left.', explain: `(${2 * rub + d} − ${d}) ÷ 2 = ${rub}p` }); }
    if (k === 1) { const leg = r.int(3, 8), cows = r.int(2, 8), hens = r.int(2, 8); return num(`A farm has ${cows + hens} animals: cows and hens. There are ${cows * 4 + hens * 2} legs. How many cows are there?`, cows, { hint: 'If they were all hens, how many legs would there be? Each cow adds 2 extra legs.', explain: `${cows} cows and ${hens} hens.` }); }
    const per = r.int(3, 6), boxes = r.int(4, 9), left = r.int(1, per - 1); return num(`Eggs are packed in boxes of ${per}. There are ${per * boxes + left} eggs. How many full boxes can be filled?`, boxes, { hint: 'Divide, and ignore the remainder.', explain: `${per * boxes + left} ÷ ${per} = ${boxes} remainder ${left}` });
  } });
  add({ id: 'm.ps.algebra', strand: PS, y: 5, title: 'Missing values and formulas', gen: (r) => {
    if (r.chance(0.5)) { const x = r.int(2, 12), m = r.int(2, 9), a = r.int(1, 20); return num(`□ × ${m} + ${a} = ${x * m + a}`, x, { big: `□ × ${m} + ${a} = ${x * m + a}`, hint: 'Undo the + first, then undo the ×.', explain: `□ = ${x}` }); }
    const a = r.int(2, 9), m = r.int(2, 6), c = r.int(1, 15); return num(`If n = ${a}, what is ${m}n + ${c}?`, m * a + c, { hint: `${m}n means ${m} × n.`, explain: `${m} × ${a} + ${c} = ${m * a + c}` });
  } });
  add({ id: 'm.ps.ratio', strand: PS, y: 6, title: 'Ratio and proportion', gen: (r) => {
    const a = r.int(1, 5), b = r.int(2, 6), k = r.int(2, 8);
    if (a === b) return null;
    if (r.chance(0.5)) return num(`For every ${a} red beads there are ${b} blue beads. There are ${a * k} red beads. How many blue beads are there?`, b * k, { hint: `How many groups of ${a} red beads are there?`, explain: `${a * k} ÷ ${a} = ${k} groups, ${k} × ${b} = ${b * k}` });
    return num(`A recipe for ${a + 1} people uses ${(a + 1) * 50} g of flour. How much flour for ${(a + 1) * k} people?`, (a + 1) * 50 * k, { unit: ' g', hint: 'How many times bigger is the group?', explain: `× ${k} = ${(a + 1) * 50 * k} g` });
  } });
})();
