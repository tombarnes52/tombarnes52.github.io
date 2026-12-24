/* working.js — step-by-step working for a particular question, using its own numbers.
   TT.working(skillId, q) returns a list of short steps ending with the answer, or null if there is nothing better than the skill's lesson. */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT;
  const c = (n) => (Number.isInteger(n) ? n.toLocaleString('en-GB') : String(TT.round(n, 6))).replace('-', '−');
  const frac = (h) => String(h).replace(/<span[^>]*class="fr[^"]*"[^>]*>\s*<span>(.*?)<\/span>\s*<span>(.*?)<\/span>\s*<\/span>/g, ' $1/$2 ');
  const plain = (h) => frac(h || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  TT.plainQ = (q) => plain(q.ph || q.prompt || '');
  const NUM = /−?\d[\d,]*(?:\.\d+)?/g;
  const toN = (s) => Number(String(s).replace(/,/g, '').replace('−', '-'));
  const nums = (t) => (t.match(NUM) || []).map(toN);
  const COL = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];
  const p = (n) => TT.money(n);

  /* ---- adding and taking away ---- */
  function add(a, b) {
    if (b > a) [a, b] = [b, a];
    if (b < 10) {
      const o = a % 10;
      if (o && o + b > 10) return [`Go from ${c(a)} to the next ten: add ${10 - o} to get ${c(a + 10 - o)}.`, `You still have ${b - (10 - o)} to add: ${c(a + 10 - o)} + ${b - (10 - o)} = ${c(a + b)}.`];
      return [`Start at ${c(a)} and count on ${b}.`, `${c(a)} + ${b} = ${c(a + b)}`];
    }
    if (a < 100 && b < 100) {
      const ta = a - (a % 10), tb = b - (b % 10), oa = a % 10, ob = b % 10;
      if (!ob) return [`Add the tens: ${ta} + ${tb} = ${ta + tb}.`, `Put the ones back: ${ta + tb} + ${oa} = ${a + b}.`];
      return [`Add the tens: ${ta} + ${tb} = ${ta + tb}.`, `Add the ones: ${oa} + ${ob} = ${oa + ob}.`, `Put them together: ${ta + tb} + ${oa + ob} = ${a + b}.`];
    }
    return null;
  }
  function sub(a, b) {
    if (b < 10) {
      const o = a % 10;
      if (o < b && o > 0) return [`Go back from ${c(a)} to the ten below: take away ${o} to get ${c(a - o)}.`, `You still have ${b - o} to take away: ${c(a - o)} − ${b - o} = ${c(a - b)}.`];
      return [`Start at ${c(a)} and count back ${b}.`, `${c(a)} − ${b} = ${c(a - b)}`];
    }
    if (a < 100) {
      const tb = b - (b % 10), ob = b % 10;
      if (!ob) return [`Take away the tens: ${a} − ${tb} = ${a - b}.`, 'The ones stay the same.', `${a} − ${b} = ${a - b}`];
      return [`Take away the tens: ${a} − ${tb} = ${a - tb}.`, `Then take away the ones: ${a - tb} − ${ob} = ${a - b}.`];
    }
    return null;
  }
  function colAdd(list) {
    const n = Math.max(...list.map((x) => String(x).length)), out = []; let carry = 0, tot = list.reduce((a, b) => a + b, 0);
    for (let i = 0; i < n; i++) {
      const ds = list.map((x) => Math.floor(x / 10 ** i) % 10), s = ds.reduce((a, b) => a + b, 0) + carry;
      out.push(`${TT.cap(COL[i])}: ${ds.join(' + ')}${carry ? ` + ${carry} carried` : ''} = ${s}.${s > 9 ? (i === n - 1 ? ` Write ${s}.` : ` Write ${s % 10}, carry ${Math.floor(s / 10)}.`) : ''}`);
      carry = Math.floor(s / 10);
    }
    out.push(`${list.map(c).join(' + ')} = ${c(tot)}`);
    return out;
  }
  function colSub(a, b) {
    const n = String(a).length, A = String(a).split('').reverse().map(Number), out = [];
    for (let i = 0; i < n; i++) {
      const d = Math.floor(b / 10 ** i) % 10;
      if (i === n - 1 && A[i] === 0 && d === 0) break;
      if (A[i] < d) { let k = i + 1; while (A[k] === 0) { A[k] = 9; k++; } A[k]--; A[i] += 10; out.push(`${TT.cap(COL[i])}: you can't do ${A[i] - 10} − ${d}, so exchange from the ${COL[k]}. ${A[i]} − ${d} = ${A[i] - d}.`); }
      else out.push(`${TT.cap(COL[i])}: ${A[i]} − ${d} = ${A[i] - d}.`);
    }
    out.push(`${c(a)} − ${c(b)} = ${c(a - b)}`);
    return out;
  }
  function easyOrCol(a, op, b) {
    if (a % 1000 === 0 && b % 1000 === 0) { const r = op === '+' ? a + b : a - b; return [`Work in thousands: ${c(a / 1000)} ${op} ${c(b / 1000)} = ${c(r / 1000)}.`, `So the answer is ${c(r / 1000)} thousand, which is ${c(r)}.`]; }
    return op === '+' ? colAdd([a, b]) : colSub(a, b);
  }
  const small = (a, op, b) => (op === '+' ? add(a, b) : sub(a, b)) || easyOrCol(a, op, b);

  /* ---- times tables ---- */
  // a tip for a × b, building on an easier fact
  TT.tableTip = function (a, b) {
    const order = [0, 1, 10, 2, 5, 11, 9, 4, 3, 6, 12, 8, 7];
    let x = a, y = b; if (order.indexOf(b) < order.indexOf(a)) { x = b; y = a; } // x is the easier table
    const A = x * y;
    switch (x) {
      case 0: return ['Anything times 0 is 0.', `${a} × ${b} = 0`];
      case 1: return ['Anything times 1 stays the same.', `${a} × ${b} = ${A}`];
      case 10: return [`10 lots of ${y}: move the digits one place and put a 0 in the ones.`, `${a} × ${b} = ${A}`];
      case 2: return [`2 times is double. Double ${y} is ${A}.`, `${a} × ${b} = ${A}`];
      case 5: return [`5 times is half of 10 times. 10 × ${y} = ${10 * y}.`, `Half of ${10 * y} is ${A}.`, `${a} × ${b} = ${A}`];
      case 11: return y < 10 ? [`11 × ${y}: write the ${y} twice.`, `${a} × ${b} = ${A}`] : [`10 × ${y} = ${10 * y}.`, `Add one more ${y}: ${10 * y} + ${y} = ${A}.`, `${a} × ${b} = ${A}`];
      case 9: return [`10 × ${y} = ${10 * y}.`, `Take away one ${y}: ${10 * y} − ${y} = ${A}.`, `${a} × ${b} = ${A}`];
      case 4: return [`Double ${y} is ${2 * y}.`, `Double it again: ${A}.`, `${a} × ${b} = ${A}`];
      case 3: return [`Double ${y} is ${2 * y}.`, `Add one more ${y}: ${2 * y} + ${y} = ${A}.`, `${a} × ${b} = ${A}`];
      case 6: return [`5 × ${y} = ${5 * y}.`, `Add one more ${y}: ${5 * y} + ${y} = ${A}.`, `${a} × ${b} = ${A}`];
      case 12: return [`10 × ${y} = ${10 * y} and 2 × ${y} = ${2 * y}.`, `${10 * y} + ${2 * y} = ${A}.`, `${a} × ${b} = ${A}`];
      case 8: return [`Double ${y} is ${2 * y}.`, `Double it again: ${4 * y}.`, `And once more: ${A}.`, `${a} × ${b} = ${A}`];
      default: return [`5 × ${y} = ${5 * y} and 2 × ${y} = ${2 * y}.`, `${5 * y} + ${2 * y} = ${A}.`, `${a} × ${b} = ${A}`];
    }
  };
  const div = (a, b) => [`Turn it round: ${b} times what makes ${a}?`, `${b} × ${a / b} = ${a}`, `So ${a} ÷ ${b} = ${a / b}`];
  const timesOp = (a, op, b) => (op === '×' ? TT.tableTip(a, b) : div(a, b));

  function shortMult(a, b) {
    const ds = String(a).split('').reverse().map(Number), out = []; let carry = 0;
    ds.forEach((d, i) => { const s = d * b + carry, last = i === ds.length - 1; out.push(`${TT.cap(COL[i])}: ${d} × ${b}${carry ? ` = ${d * b}, + ${carry} carried` : ''} = ${s}.${s > 9 && !last ? ` Write ${s % 10}, carry ${Math.floor(s / 10)}.` : ''}`); carry = Math.floor(s / 10); });
    out.push(`${c(a)} × ${b} = ${c(a * b)}`); return out;
  }
  function shortDiv(a, b, remOnly) {
    const ds = String(a).split('').map(Number), out = []; let rem = 0, started = false;
    ds.forEach((d) => { const v = rem * 10 + d, q = Math.floor(v / b); if (!started && !q) { rem = v; return; } started = true; out.push(`${b} into ${v} goes ${q} time${q === 1 ? '' : 's'}${v % b ? `, with ${v % b} left over` : ' exactly'}.`); rem = v % b; });
    const q = Math.floor(a / b); out.push(remOnly ? `${c(a)} ÷ ${b} = ${c(q)} remainder ${a % b}, so the remainder is ${a % b}` : `${c(a)} ÷ ${b} = ${c(q)}${a % b ? ` remainder ${a % b}` : ''}`); return out;
  }
  function longDiv(a, b) {
    const out = [], q = a / b, t = Math.floor(q / 10) * 10, o = q % 10;
    if (t) { out.push(`${b} × ${t} = ${c(b * t)}.`); if (o) out.push(`Take that away: ${c(a)} − ${c(b * t)} = ${c(a - b * t)}.`); }
    if (o) out.push(`${b} × ${o} = ${c(b * o)}.`);
    out.push(t && o ? `${t} + ${o} = ${q}, so ${c(a)} ÷ ${b} = ${q}` : `So ${c(a)} ÷ ${b} = ${q}`); return out;
  }
  const shift = (t) => { const m = t.match(/([\d.,]+) ([×÷]) (10{1,3}|1,000)/); if (!m) return null; const a = toN(m[1]), k = toN(m[3]), n = Math.round(Math.log10(k)), r = m[2] === '×' ? a * k : a / k; return [`${m[2] === '×' ? 'Multiplying' : 'Dividing'} by ${c(k)} moves every digit ${n} place${n > 1 ? 's' : ''} to the ${m[2] === '×' ? 'left' : 'right'}.`, `${m[1]} becomes ${c(TT.round(r, 6))}.`]; };

  /* ---- order of operations ---- */
  function bodmas(t) {
    let e = t.split('=')[0].trim(); const out = []; let m;
    const calc = (a, op, b) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b);
    let g = 0;
    while (g++ < 8) {
      if ((m = e.match(/\((−?[\d.]+) ([+−×÷]) (−?[\d.]+)\)/))) { const v = calc(toN(m[1]), m[2], toN(m[3])); out.push(`Brackets first: ${m[1]} ${m[2]} ${m[3]} = ${c(v)}.`); e = e.replace(m[0], c(v)); continue; }
      if ((m = e.match(/([\d.]+)²/))) { const v = toN(m[1]) ** 2; out.push(`Then the square: ${m[1]}² = ${c(v)}.`); e = e.replace(m[0], c(v)); continue; }
      if ((m = e.match(/(−?[\d.]+) ([×÷]) (−?[\d.]+)/))) { const v = calc(toN(m[1]), m[2], toN(m[3])), only = e.trim() === m[0]; out.push(`${only ? 'Then' : 'Multiply and divide before adding and taking away:'} ${m[0]} = ${c(v)}.`); e = e.replace(m[0], c(v)); continue; }
      if ((m = e.match(/(−?[\d.]+) ([+−]) (−?[\d.]+)/))) { const v = calc(toN(m[1]), m[2], toN(m[3])); out.push(`Then ${m[0]} = ${c(v)}.`); e = e.replace(m[0], c(v)); continue; }
      break;
    }
    return out.length ? out : null;
  }

  const fr = (s) => { const m = String(s).match(/(\d+)\/(\d+)/); return m ? [Number(m[1]), Number(m[2])] : null; };
  const allFr = (t) => (t.match(/\d+\/\d+/g) || []).map(fr);
  const ansText = (q) => { if (q.type === 'choice') { const o = q.options.find((x) => x.k === q.answer) || {}; return plain(o.h || o.t); } return TT.answerText(q); };
  const wayUp = (a, b) => { // counting up to give change, in pence
    const out = []; let x = a; const go = (to) => { if (to > x && to <= b) { out.push(`From ${p(x)} to ${p(to)} is ${p(to - x)}.`); x = to; } };
    go(Math.ceil(a / 10) * 10); if (x < b) go(Math.min(b, Math.ceil(x / 100) * 100)); if (x < b) go(b);
    return out;
  };
  const clock = (m) => { m = ((m % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const mins = (s) => { const m = s.match(/(\d+):(\d\d)/); return Number(m[1]) * 60 + Number(m[2]); };

  const simple = (t) => { const m = t.match(/(\d[\d,]*) ([+−×÷]) (\d[\d,]*)/); return m ? [toN(m[1]), m[2], toN(m[3])] : null; };
  const bySum = (t) => { const m = simple(t); return m ? small(m[0], m[1], m[2]) : null; };
  const byTable = (t) => { const m = simple(t); return m ? timesOp(m[0], m[1], m[2]) : null; };
  const missing = (t) => {
    let m;
    if ((m = t.match(/□ \+ ([\d,]+) = ([\d,]+)/)) || (m = t.match(/([\d,]+) \+ □ = ([\d,]+)/))) { const a = toN(m[1]), s = toN(m[2]); return [`The two parts add up to ${c(s)}, and you know one part is ${c(a)}.`, `Take it away from the whole: ${c(s)} − ${c(a)} = ${c(s - a)}.`, `Check: ${c(a)} + ${c(s - a)} = ${c(s)}`, `The box is ${c(s - a)}`]; }
    if ((m = t.match(/□ − ([\d,]+) = ([\d,]+)/))) { const b = toN(m[1]), r = toN(m[2]); return [`Something had ${c(b)} taken away and ${c(r)} was left.`, `Put it back: ${c(r)} + ${c(b)} = ${c(r + b)}.`, `The box is ${c(r + b)}`]; }
    if ((m = t.match(/([\d,]+) − □ = ([\d,]+)/))) { const a = toN(m[1]), r = toN(m[2]); return [`Start with ${c(a)}, and ${c(r)} is left. How many went?`, `${c(a)} − ${c(r)} = ${c(a - r)}`, `The box is ${c(a - r)}`]; }
    return null;
  };
  const roundTo = (t) => { const [n, k] = nums(t); if (!k) return null; const lo = Math.floor(n / k) * k, hi = lo + k, mid = lo + k / 2, r = n >= mid ? hi : lo; if (lo === n) return null; return [`${c(n)} is between ${c(lo)} and ${c(hi)}.`, `Half way is ${c(mid)}.`, `${c(n)} is ${n === mid ? 'exactly half way' : n > mid ? 'past half way' : 'less than half way'}, so round ${n >= mid ? 'up' : 'down'} to ${c(r)}`]; };
  const seq = (t, q) => { const l = (t.split('?')[1] || t).split(','), ns = nums(l.join(',').replace(/,(?=\d{3}\b)/g, '')); const A = Number(q.type === 'choice' ? toN(ansText(q)) : q.answer); if (ns.length < 2) return null; const d = ns.slice(1).map((x, i) => Math.abs(x - ns[i])).filter((x) => x), j = Math.min(...d), up = ns[ns.length - 1] > ns[0], at = l.findIndex((x) => x.includes('□')); if (at < 0) return null; const s = up ? 1 : -1; return at > 0 ? [`The numbers go ${up ? 'up' : 'down'} by ${j} each time.`, `${c(A - s * j)} ${up ? '+' : '−'} ${j} = ${c(A)}`] : [`The numbers go ${up ? 'up' : 'down'} by ${j} each time.`, `Work back from the next number: ${c(A + s * j)} ${up ? '−' : '+'} ${j} = ${c(A)}`]; };

  const W = {
    'm.pv.count100': seq, 'm.pv.skip': seq, 'm.pv.skip2': seq,
    'm.pv.round': roundTo, 'm.pv.round5': roundTo,
    'm.pv.partition': (t, q) => { const e = t.match(/(\d+) = (?:(\d+) \+ □|□ \+ (\d+))/); if (e) { const n = e[1], T = Number(n) - (Number(n) % 10); return [`${n} is ${n[0]} tens and ${n[1]} ones.`, `So ${n} = ${T} + ${n[1]}`, `The missing number is ${e[2] ? n[1] : T}`]; } const m = t.match(/value of the (\d) in (\d+)/); if (!m) return null; const n = m[2], tens = n[0] === m[1] && Number(q.answer != null && q.type === 'number' ? q.answer : toN(ansText(q))) >= 10; return [`${n} is ${n[0]} tens and ${n[1]} ones.`, tens ? `The ${m[1]} is in the tens place, so it is worth ${m[1]}0` : `The ${m[1]} is in the ones place, so it is worth ${m[1]}`]; },
    'm.pv.negative': (t) => { const m = t.match(/Start at ([-−]?\d+)\. Count (on|back) (\d+)/); if (!m) return null; const a = toN(m[1].replace('-', '−')), k = Number(m[3]), s = m[2] === 'on' ? 1 : -1, l = []; for (let i = 1; i <= k; i++) l.push(c(a + s * i)); return [`Start at ${c(a)} and go ${s > 0 ? 'up' : 'down'} ${k} step${k > 1 ? 's' : ''}:`, l.join(', '), `You land on ${c(a + s * k)}`]; },
    'm.pv.negctx': (t) => { const x = (t.match(/[-−]?\d+/g) || []).map((s) => toN(s.replace('-', '−'))); if (/rises|falls/.test(t)) { const [a, k] = x, up = /rises/.test(t), r = up ? a + k : a - k; const z = (a < 0 && r > 0) || (a > 0 && r < 0); return [`Start at ${c(a)} and go ${up ? 'up' : 'down'} ${k}.`].concat(z ? [`${Math.abs(a)} step${Math.abs(a) === 1 ? '' : 's'} gets you to 0. That leaves ${k - Math.abs(a)} more.`] : [], [`The temperature is ${c(r)}°C`]); } const [a, b] = x, lo = Math.min(a, b), hi = Math.max(a, b); return lo < 0 && hi > 0 ? [`From ${c(lo)} up to 0 is ${-lo} degrees.`, `From 0 up to ${hi} is ${hi} degrees.`, `${-lo} + ${hi} = ${hi - lo}, so the difference is ${hi - lo}`] : [`Count from ${c(lo)} up to ${c(hi)}.`, `The difference is ${hi - lo}`]; },
    'm.as.add5': (t) => { const [a, b] = nums(t); return add(a, b); }, 'm.as.take10': (t) => { const [a, b] = nums(t); return sub(a, b); },
    'm.as.bonds10': missing, 'm.as.bonds20': missing, 'm.as.bonds100': missing, 'm.as.missing': missing, 'm.as.inverse': missing,
    'm.as.within20': bySum, 'm.as.ones': bySum, 'm.as.tens': bySum, 'm.as.twodigit': bySum, 'm.as.column3': (t) => { const m = simple(t); return m && easyOrCol(...m); }, 'm.as.column4': (t) => { const m = simple(t); return m && easyOrCol(...m); }, 'm.as.big': (t) => { const m = simple(t); return m && easyOrCol(...m); },
    'm.as.mental3': (t) => { const m = simple(t); if (!m) return null; const [a, op, b] = m, r = op === '+' ? a + b : a - b; if (b < 10) return small(a, op, b); const u = b % 100 === 0 ? 100 : 10; if (b % u) return null; const an = Math.floor(a / u), bn = b / u, w = u === 100 ? 'hundreds' : 'tens'; return [`${c(a)} has ${an} ${w}${a % u ? ` and ${a % u} more` : ''}. ${b} is ${bn} ${w}.`, `${an} ${w} ${op} ${bn} ${w} = ${op === '+' ? an + bn : an - bn} ${w}.`, `${c(a)} ${op} ${b} = ${c(r)}`]; },
    'm.as.word2': (t, q) => { const [a, b] = nums(t), r = Number(q.answer); const op = r === a + b ? '+' : r === a - b ? '−' : null; return op && [`${op === '+' ? 'The two amounts are put together, so add' : 'We want what is left, or how much less, so take away'}: ${a} ${op} ${b}.`].concat(small(a, op, b)); },
    'm.ps.word1': (t, q) => { const [a, b] = nums(t), r = Number(q.answer); const op = r === a + b ? '+' : r === a - b ? '−' : null; return op && [`${op === '+' ? 'There are more now, so add' : 'Some have gone, so take away'}: ${a} ${op} ${b}.`].concat(small(a, op, b).slice(-1)); },
    'm.as.twostep': (t) => { const [a, b, d] = nums(t); if (/cinema/.test(t)) return [`Step 1: how many people? ${b} + ${d} = ${b + d}.`, `Step 2: how many empty? ${a} − ${b + d} = ${a - b - d}`]; if (/points/.test(t)) return [`Step 1: the second score is ${a} + ${b} = ${a + b}.`, `Step 2: add both scores: ${a} + ${a + b} = ${a + a + b}`]; if (/twice/.test(t)) return [`Step 1: twice as many is 2 × ${b} = ${2 * b}.`, `Step 2: sold altogether: ${b} + ${2 * b} = ${3 * b}.`, `Step 3: left: ${a} − ${3 * b} = ${a - 3 * b}`]; if (/gives away/.test(t)) return [`Step 1: after buying: ${a} + ${b} = ${a + b}.`, `Step 2: after giving away: ${a + b} − ${d} = ${a + b - d}`]; return null; },
    'm.as.multistep': (t) => { const x = nums(t); if (/town/.test(t)) return [`Step 1: people moving in: ${c(x[0])} + ${c(x[1])} = ${c(x[0] + x[1])}.`, `Step 2: people moving out: ${c(x[0] + x[1])} − ${c(x[2])} = ${c(x[0] + x[1] - x[2])}`]; if (/drove/.test(t)) return [`Step 1: this year is ${c(x[0])} − ${c(x[1])} = ${c(x[0] - x[1])} km.`, `Step 2: both years: ${c(x[0])} + ${c(x[0] - x[1])} = ${c(2 * x[0] - x[1])} km`]; if (/charity/.test(t)) { const s = x[1] + x[2] + x[3]; return [`Step 1: raised so far: £${c(x[1])} + £${c(x[2])} + £${c(x[3])} = £${c(s)}.`, `Step 2: still needed: £${c(x[0])} − £${c(s)} = £${c(x[0] - s)}`]; } return null; },
    'm.md.double': (t) => { const [a] = nums(t); return [`Double ${a} means ${a} + ${a}.`, `${a} + ${a} = ${2 * a}`]; },
    'm.md.share': (t) => { const [a, b] = nums(t); return [`Give one to each of the ${b} friends, and keep going until all ${a} are gone.`, `${b} friends with ${a / b} each makes ${a}.`, `So each friend gets ${a / b}`]; },
    'm.md.groups': (t) => { const [a, b] = nums(t); const l = []; for (let i = 1; i <= a; i++) l.push(b * i); return [`Count in ${b}s, once for each of the ${a} row${a > 1 ? 's' : ''}:`, l.join(', '), `That makes ${a * b}`]; },
    'm.md.dblhalf': (t) => { const [a] = nums(t); return /Double/.test(t) ? [`Double ${a} means ${a} + ${a}.`, `${a} + ${a} = ${2 * a}`] : [`What number added to itself makes ${a}?`, `${a / 2} + ${a / 2} = ${a}, so half of ${a} is ${a / 2}`]; },
    'm.md.oddeven': (t) => { const [a] = nums(t), d = a % 10; return [`Look at the last digit: ${d}.`, `${d} is ${d % 2 ? 'odd' : 'even'}, so ${a} is ${d % 2 ? 'odd' : 'even'}`]; },
    'm.md.t2510': byTable, 'm.md.t348': byTable, 'm.md.all': byTable, 'm.md.d2510': byTable, 'm.md.d348': byTable, 'm.md.div12': byTable,
    'm.md.2x1': (t) => { const [a, b] = nums(t), T = a - (a % 10), o = a % 10; return o ? [`Split ${a} into ${T} and ${o}.`, `${T} × ${b} = ${T * b}`, `${o} × ${b} = ${o * b}`, `${T * b} + ${o * b} = ${a * b}`] : [`${a / 10} × ${b} = ${(a / 10) * b}`, `${a} is ten times ${a / 10}, so ${a} × ${b} = ${a * b}`]; },
    'm.md.word3': (t, q) => { const [a, b] = nums(t), r = Number(q.answer); return r === a * b ? [`It is ${/comic/.test(t) ? `${b} lots of ${a}p` : `${a} lots of ${b}`}, so multiply.`, `${a} × ${b} = ${a * b}`] : [`The total is being split into equal groups, so divide.`, `${a} ÷ ${b} = ${a / b}`]; },
    'm.md.x10': shift, 'm.md.x1000': shift,
    'm.md.3x1': (t) => { const [a, b] = nums(t); return shortMult(a, b); },
    'm.md.shortdiv': (t) => { const [a, b] = nums(t); return shortDiv(a, b, /remainder/.test(t)); },
    'm.md.long': (t) => { const [a, b] = nums(t), o = b % 10, T = b - o; return o ? [`Split ${b} into ${T} and ${o}.`, `${a} × ${o} = ${c(a * o)}`, `${a} × ${T} = ${c(a * T)}`, `${c(a * o)} + ${c(a * T)} = ${c(a * b)}`] : [`${a} × ${T / 10} = ${c((a * T) / 10)}`, `Ten times that is ${c(a * b)}`]; },
    'm.md.longdiv': (t) => { const [a, b] = nums(t); return longDiv(a, b); }, 'm.md.bodmas': bodmas,
    'm.md.primes': (t) => { let m; if ((m = t.match(/(\d+) squared/))) return [`Squared means times itself.`, `${m[1]} × ${m[1]} = ${m[1] ** 2}`]; if ((m = t.match(/(\d+) cubed/))) return [`Cubed means times itself, then times it again.`, `${m[1]} × ${m[1]} = ${m[1] ** 2}`, `${m[1] ** 2} × ${m[1]} = ${c(m[1] ** 3)}`]; return null; },
    'm.fr.halfnum': (t) => { const a = nums(t).pop(); return /half/.test(t) ? [`Share ${a} into 2 equal groups.`, `${a / 2} + ${a / 2} = ${a}, so half of ${a} is ${a / 2}`] : [`Half of ${a} is ${a / 2}.`, `Half of ${a / 2} is ${a / 4}, so a quarter of ${a} is ${a / 4}`]; },
    'm.fr.amounts': (t) => { const m = t.match(/(\d+)\/(\d+) of (\d+)/); if (!m) return null; const [a, b, n] = [1, 2, 3].map((i) => Number(m[i])); const one = n / b; return [`Find one part: ${n} ÷ ${b} = ${one}.`].concat(a > 1 ? [`Find ${a} parts: ${one} × ${a} = ${one * a}`] : [`So ${a}/${b} of ${n} is ${one}`]); },
    'm.fr.compare': (t, q) => { if (q.type !== 'choice') return null; const o = q.options.map((x) => fr(plain(x.h || x.t))); if (o.length !== 2 || o.some((x) => !x)) return null; const A = fr(ansText(q)), same = o[0][1] === o[1][1]; return [same ? `The bottom numbers match, so the pieces are the same size.` : `The top numbers match, so you have the same number of pieces.`, same ? `More pieces is more, so ${A.join('/')} is bigger` : `Fewer cuts means bigger pieces, so ${A.join('/')} is bigger`]; },
    'm.fr.addsame': (t) => { const m = t.match(/(\d+)\/(\d+) ([+−]) (\d+)\/(\d+)/); if (!m) return null; const a = Number(m[1]), b = Number(m[4]), r = m[3] === '+' ? a + b : a - b; return [`Both are in ${m[2]} parts, so the bottom number stays ${m[2]}.`, `${a} ${m[3]} ${b} = ${r}`, `The answer is ${r}/${m[2]}`]; },
    'm.fr.equiv': (t, q) => { const m = t.match(/(\d+)\/(\d+) = (□|\d+)\/(□|\d+)/); if (!m) return null; const A = Number(q.type === 'number' ? q.answer : toN(ansText(q))); if (m[3] === '□') { const k = Number(m[4]) / Number(m[2]); return Number.isInteger(k) ? [`${m[2]} × ${k} = ${m[4]}, so the bottom was multiplied by ${k}.`, `Do the same to the top: ${m[1]} × ${k} = ${A}`] : null; } const k = Number(m[3]) / Number(m[1]); return Number.isInteger(k) ? [`${m[1]} × ${k} = ${m[3]}, so the top was multiplied by ${k}.`, `Do the same to the bottom: ${m[2]} × ${k} = ${A}`] : null; },
    'm.fr.amounts4': (t) => W['m.fr.amounts'](t),
    'm.fr.mixed': (t) => { let m = t.match(/Write (\d+)\/(\d+) as/); if (m) { const a = Number(m[1]), b = Number(m[2]), w = Math.floor(a / b); return [`How many ${b}s in ${a}? ${w}, because ${w} × ${b} = ${w * b}.`, `That leaves ${a - w * b} over.`, `So ${a}/${b} = ${w}${a - w * b ? ` ${a - w * b}/${b}` : ''}`]; } m = t.match(/(\d+) (\d+)\/(\d+) = □\/(\d+)/); if (m) { const [w, n, d] = m.slice(1).map(Number); return [`Each whole is ${d}/${d}, so ${w} whole${w > 1 ? 's' : ''} is ${w} × ${d} = ${w * d} parts.`, `Add the ${n} extra: ${w * d} + ${n} = ${w * d + n}`]; } return null; },
    'm.fr.percent': (t, q) => { const m = t.match(/What is (\d+)% of (\d+)/); if (!m) return null; const k = Number(m[1]), n = Number(m[2]), ten = n / 10; const R = Number(q.type === 'number' ? q.answer : toN(ansText(q))); if (k === 50) return [`50% is a half.`, `Half of ${n} is ${c(R)}`]; if (k === 25) return [`25% is a quarter: halve, then halve again.`, `Half of ${n} is ${c(n / 2)}. Half of that is ${c(R)}`]; if (k === 75) return [`25% is a quarter: ${n} ÷ 4 = ${c(n / 4)}.`, `75% is three of those: ${c(n / 4)} × 3 = ${c(R)}`]; if (k === 10) return [`10% is a tenth.`, `${n} ÷ 10 = ${c(R)}`]; if (k === 5) return [`10% of ${n} is ${c(ten)}.`, `5% is half of that: ${c(R)}`]; if (k === 20) return [`10% of ${n} is ${c(ten)}.`, `20% is double that: ${c(R)}`]; if (k === 1) return [`1% is a hundredth.`, `${n} ÷ 100 = ${c(R)}`]; if (k % 10 === 0) return [`10% of ${n} is ${c(ten)}.`, `${k}% is ${k / 10} lots of that: ${c(ten)} × ${k / 10} = ${c(R)}`]; if (k % 5 === 0) return [`10% of ${n} is ${c(ten)} and 5% is ${c(ten / 2)}.`, `${k}% is ${Math.floor(k / 10)} lot${k >= 20 ? 's' : ''} of ${c(ten)}, plus ${c(ten / 2)}: ${c(R)}`]; return null; },
    'm.fr.addrelated': (t, q) => { const m = t.match(/(\d+)\/(\d+) ([+−]) (\d+)\/(\d+)/); if (!m) return null; const [a, b, x, y] = [m[1], m[2], m[4], m[5]].map(Number), d = (b * y) / TT.gcd(b, y), A = (a * d) / b, X = (x * d) / y, r = m[3] === '+' ? A + X : A - X, out = []; if (b !== d) out.push(`Change ${a}/${b} into ${d} parts: ${a}/${b} = ${A}/${d}.`); if (y !== d) out.push(`Change ${x}/${y} into ${d} parts: ${x}/${y} = ${X}/${d}.`); out.push(`${A}/${d} ${m[3]} ${X}/${d} = ${r}/${d}`); const T = ansText(q); if (T !== `${r}/${d}`) out.push(`That is the same as ${T}`); return out; },
    'm.fr.ops6': (t, q) => { const T = ansText(q); let m = t.match(/(\d+)\/(\d+) × (\d+)\/(\d+)/); if (m) { const [a, b, x, y] = m.slice(1).map(Number), r = `${a * x}/${b * y}`; return [`Tops: ${a} × ${x} = ${a * x}. Bottoms: ${b} × ${y} = ${b * y}.`, `That makes ${r}`].concat(T !== r ? [`Simplify it: ${T}`] : []); } m = t.match(/(\d+)\/(\d+) × (\d+)/); if (m) { const [a, b, x] = m.slice(1).map(Number), r = `${a * x}/${b}`; return [`Multiply only the top: ${a} × ${x} = ${a * x}.`, `That makes ${r}`].concat(T !== r ? [`Simplify it: ${T}`] : []); } return W['m.fr.addrelated'](t, q); },
    'm.fr.fdp': (t, q) => { if (/% of/.test(t)) return W['m.fr.percent'](t, q); const f = fr(t), T = ansText(q); if (f && /%/.test(T) && 100 % f[1] === 0) return [`Make the bottom number 100: multiply top and bottom by ${100 / f[1]}.`, `${f[0]}/${f[1]} = ${(f[0] * 100) / f[1]}/100`, `Out of 100 means percent, so it is ${T}`]; return null; },
    'm.fr.decimals': (t, q) => { if (!/bigger/.test(t) || q.type !== 'choice') return null; const o = q.options.map((x) => String(x.t)); if (o.length !== 2) return null; const L = Math.max(...o.map((x) => (x.split('.')[1] || '').length)), pad = o.map((x) => { const [w, d] = x.split('.'); return w + '.' + (d || '').padEnd(L, '0'); }); return [`Give them the same number of digits: ${pad.join(' and ')}.`, `Compare them one place at a time, from the left.`, `${ansText(q)} is bigger`]; },
    'm.mo.total20': (t, q) => coins(q), 'm.mo.total': (t, q) => coins(q),
    'm.mo.change': (t, q) => { const m = t.match(/You have (£?[\d.]+p?)\. .* for (£?[\d.]+p?)\./); if (!m) return null; const v = (s) => (s[0] === '£' ? Math.round(parseFloat(s.slice(1)) * 100) : parseInt(s, 10)), a = v(m[2]), b = v(m[1]); return ['Count up from the price to the money you have.'].concat(wayUp(a, b), [`The change is ${b - a}p`]); },
    'm.mo.pounds': (t) => { const x = (t.match(/£(\d+(?:\.\d\d)?)/g) || []).map((s) => Math.round(parseFloat(s.slice(1)) * 100)); if (/note/.test(t)) { const [b, a] = x; return ['Count up from the price to the note.'].concat(wayUp(a, b), [`The change is ${TT.pounds(b - a)}`]); } const m = t.match(/£([\d.]+) ([+−]) £([\d.]+)/); if (!m) return null; const [a, b] = x, r = m[2] === '+' ? a + b : a - b; if (m[2] === '−') return null; const pa = a % 100, pb = b % 100; return [`Pence: ${pa} + ${pb} = ${pa + pb}p${pa + pb >= 100 ? `, which is ${TT.pounds(pa + pb)}` : ''}.`, `Pounds: £${(a - pa) / 100} + £${(b - pb) / 100} = £${(a - pa + b - pb) / 100}.`, `Altogether: ${TT.pounds(r)}`]; },
    'm.ti.duration': (t) => { const T = t.match(/\d+:\d\d/g) || []; if (T.length === 2) { const a = mins(T[0]); let b = mins(T[1]); if (b < a) b += 720; const h = Math.ceil(a / 60) * 60; if (h >= b) return [`Both times are in the same hour.`, `Count on from ${T[0]} to ${T[1]}: ${b - a} minutes`]; const o = h - a, r = b - h; return (o ? [`From ${T[0]} to ${clock(h)} is ${o} minutes.`] : []).concat([`From ${clock(h)} to ${T[1]} is ${r} minutes.`], o ? [`${o} + ${r} = ${b - a} minutes`] : [`So it lasts ${b - a} minutes`]); } const m = t.match(/lasts (\d+) minutes/); if (T.length === 1 && m) { const a = mins(T[0]), L = Number(m[1]), h = Math.floor(L / 60) * 60, end = ((a + L - 60) % 720) + 60, fmt = (x) => clock(((x - 60) % 720) + 60); return h ? [`${L} minutes is ${h / 60} hour${h > 60 ? 's' : ''}${L % 60 ? ` and ${L % 60} minutes` : ''}.`, `${h / 60} hour${h > 60 ? 's' : ''} after ${T[0]} is ${fmt(a + h)}.`].concat(L % 60 ? [`${L % 60} minutes more is ${clock(end)}`] : [`It finishes at ${clock(end)}`]) : [`Count on ${L} minutes from ${T[0]}.`, `It finishes at ${clock(end)}`]; } return null; },
    'm.ti.24h': (t, q) => { const m = t.match(/(\d+):(\d\d)( am| pm)?/); if (!m) return null; const h = Number(m[1]), T = ansText(q); if (m[3]) return m[3] === ' pm' ? (h === 12 ? ['12 pm is midday, so the hour stays 12.', `It is ${T}`] : [`pm means after midday, so add 12 to the hour: ${h} + 12 = ${h + 12}.`, `It is ${T}`]) : h === 12 ? ['12 am is midnight, which is written 00.', `It is ${T}`] : ['am means morning, so the hour stays the same. Use two digits.', `It is ${T}`]; return h > 12 ? [`The hour is more than 12, so take away 12: ${h} − 12 = ${h - 12}. It is pm.`, `It is ${T}`] : h === 0 ? ['00 means midnight, so it is 12 something am.', `It is ${T}`] : h === 12 ? ['12 is midday, so it is pm.', `It is ${T}`] : ['Before midday, so it is am and the hour stays the same.', `It is ${T}`]; },
    'm.ti.convert': (t) => { const U = { 'seconds minute': 60, 'minutes hour': 60, 'hours day': 24, 'days week': 7, 'months year': 12 }; const m = t.match(/How many (\w+) are in (\d+) (\w+?)s?\?/); if (!m) return null; const k = U[m[1] + ' ' + m[3]]; return k ? [`There are ${k} ${m[1]} in one ${m[3]}.`, `${m[2]} × ${k} = ${c(Number(m[2]) * k)}`] : null; },
    'm.me.convert3': (t) => { const U = { 'millimetres centimetre': 10, 'millilitres litre': 1000, 'grams kilogram': 1000, 'centimetres metre': 100, 'metres kilometre': 1000 }; const m = t.match(/How many (\w+) are in (\d+) (\w+?)s?\?/); if (!m) return null; const k = U[m[1] + ' ' + m[3]]; return k ? [`There are ${c(k)} ${m[1]} in one ${m[3]}.`, `${m[2]} × ${c(k)} = ${c(Number(m[2]) * k)}`] : null; },
    'm.me.convert4': (t) => { const U = { 'l ml': 1000, 'm cm': 100, 'km m': 1000, 'kg g': 1000, 'cm mm': 10 }; const m = t.match(/([\d.]+) (\w+) = □ (\w+)/); if (!m) return null; const k = U[m[2] + ' ' + m[3]]; return k ? [`1 ${m[2]} is ${c(k)} ${m[3]}, so multiply by ${c(k)}.`, `${m[1]} × ${c(k)} = ${c(TT.round(Number(m[1]) * k, 3))}`] : null; },
    'm.me.area5': (t) => { const x = nums(t.replace(/cm²/g, 'cm')); if (/other side/.test(t)) return [`Area = length × width, so divide the area by the side you know.`, `${x[0]} ÷ ${x[1]} = ${x[0] / x[1]}`]; return /area/.test(t) ? [`Area = length × width.`, `${x[0]} × ${x[1]} = ${x[0] * x[1]}`] : null; },
    'm.me.volume': (t) => { const x = nums(t); return /cuboid/.test(t) ? [`Volume = length × width × height.`, `${x[0]} × ${x[1]} = ${x[0] * x[1]}`, `${x[0] * x[1]} × ${x[2]} = ${c(x[0] * x[1] * x[2])}`] : [`Area of a triangle = base × height ÷ 2.`, `${x[0]} × ${x[1]} = ${x[0] * x[1]}`, `${x[0] * x[1]} ÷ 2 = ${(x[0] * x[1]) / 2}`]; },
    'm.sh.degrees': (t) => { const x = nums(t); return /straight/.test(t) ? [`Angles on a straight line add up to 180°.`, `180 − ${x[0]} = ${180 - x[0]}`] : [`Angles round a point add up to 360°.`, `Add the ones you know: ${x[0]} + ${x[1]} = ${x[0] + x[1]}.`, `360 − ${x[0] + x[1]} = ${360 - x[0] - x[1]}`]; },
    'm.sh.triangle6': (t) => { const x = nums(t); return [`Angles in a triangle add up to 180°.`, `Add the ones you know: ${x[0]} + ${x[1]} = ${x[0] + x[1]}.`, `180 − ${x[0] + x[1]} = ${180 - x[0] - x[1]}`]; },
    'm.st.mean': (t) => { const x = nums(t.split(':')[1] || ''), s = x.reduce((a, b) => a + b, 0); return [`Add them all: ${x.join(' + ')} = ${s}.`, `There are ${x.length} numbers.`, `${s} ÷ ${x.length} = ${c(s / x.length)}`]; },
    'm.ps.puzzles': (t, q) => { const x = nums(t); if (/difference/.test(t)) return [`If the numbers were equal, each would be half of ${x[0]}.`, `The bigger one has half the difference extra: (${x[0]} + ${x[1]}) ÷ 2.`, `${x[0] + x[1]} ÷ 2 = ${(x[0] + x[1]) / 2}`]; if (/multiply it by/.test(t) && x.length === 3) return [`Work backwards from ${x[2]}.`, `Undo "add ${x[1]}": ${x[2]} − ${x[1]} = ${x[2] - x[1]}.`, `Undo "multiply by ${x[0]}": ${x[2] - x[1]} ÷ ${x[0]} = ${(x[2] - x[1]) / x[0]}`]; if (/and add/.test(t) && x.length === 2) return [`Work backwards from ${x[1]}.`, `Undo "add ${x[0]}": ${x[1]} − ${x[0]} = ${x[1] - x[0]}`]; return null; },
    'm.ps.logic': (t, q) => { const x = nums(t); if (/legs/.test(t)) { const [n, L] = x, cows = (L - 2 * n) / 2; return [`If all ${n} were hens, there would be ${2 * n} legs.`, `There are ${L}, which is ${L - 2 * n} extra. Each cow adds 2 extra legs.`, `${L - 2 * n} ÷ 2 = ${cows} cows`]; } if (/Together they cost/.test(t)) return [`Take off the extra ${x[0]}p: ${x[1]} − ${x[0]} = ${x[1] - x[0]}.`, `Now they cost the same, so halve it: ${x[1] - x[0]} ÷ 2 = ${(x[1] - x[0]) / 2}`]; if (/boxes of/.test(t)) return [`${x[1]} ÷ ${x[0]} = ${Math.floor(x[1] / x[0])}${x[1] % x[0] ? ` with ${x[1] % x[0]} left over` : ''}.`, `So ${Math.floor(x[1] / x[0])} full boxes`]; return null; },
    'm.ps.algebra': (t) => { let m = t.match(/□ × (\d+) \+ (\d+) = (\d+)/); if (m) { const [a, b, r] = m.slice(1).map(Number); return [`Undo "+ ${b}": ${r} − ${b} = ${r - b}.`, `Undo "× ${a}": ${r - b} ÷ ${a} = ${(r - b) / a}`]; } m = t.match(/n = (\d+), what is (\d+)n ([+−]) (\d+)/); if (m) { const n = Number(m[1]), k = Number(m[2]), b = Number(m[4]); return [`${k}n means ${k} × ${n} = ${k * n}.`, `${k * n} ${m[3]} ${b} = ${m[3] === '+' ? k * n + b : k * n - b}`]; } return null; },
    'm.ps.ratio': (t) => { const x = nums(t); if (/recipe/.test(t)) { const k = x[2] / x[0]; return [`${x[2]} people is ${k} times as many as ${x[0]}.`, `${x[1]} g × ${k} = ${c(x[1] * k)} g`]; } if (/For every/.test(t)) { const k = x[2] / x[0]; return [`${x[2]} ÷ ${x[0]} = ${k}, so there are ${k} groups.`, `${k} × ${x[1]} = ${k * x[1]}`]; } return null; },
  };
  // read the coins from the picture, biggest first, with a running total
  function coins(q) {
    const l = [...String(q.vis || '').matchAll(/<text[^>]*>(£?\d+p?)<\/text>/g)].map((m) => (m[1][0] === '£' ? Number(m[1].slice(1)) * 100 : parseInt(m[1], 10))).sort((a, b) => b - a);
    if (l.length < 2) return null;
    let s = 0; const run = l.map((v) => (s += v));
    const pp = (v) => v + 'p';
    return [`Start with the biggest: ${l.map(p).join(', ')}.`, `Count up: ${run.map(pp).join(', ')}.`, `That makes ${s}p`];
  }

  TT.WORK = W;
  TT.working = function (id, q) {
    const f = W[id]; if (!f || !q || Array.isArray(q)) return null;
    try { const t = q.big && /[□=+×÷]/.test(String(q.big)) ? plain(q.big) : plain(q.ph || q.prompt); const s = f(t, q); return s && s.length && !/undefined|NaN|Infinity/.test(s.join()) ? s.slice(0, 7) : null; } catch (e) { return null; }
  };
})();
