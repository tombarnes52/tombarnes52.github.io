/* shapes.js — more shape puzzles (non-verbal reasoning): patterns, groups, grids, codes, cubes, folding and nets */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q;
  const SP = 'Shape puzzles';
  const add = (d) => TT.skill(Object.assign({ subj: 'reasoning', strand: SP }, d));
  TT.NVR_STRANDS = ['Shapes and patterns', SP];

  /* ---------- drawing simple shapes ---------- */
  const poly = (n, rad, turn) => Array.from({ length: n }, (_, i) => { const a = (turn + (360 / n) * i - 90) * Math.PI / 180; return `${(rad * Math.cos(a)).toFixed(1)},${(rad * Math.sin(a)).toFixed(1)}`; }).join(' ');
  const starPts = Array.from({ length: 10 }, (_, i) => { const a = (36 * i - 90) * Math.PI / 180, d = i % 2 ? 13 : 30; return `${(d * Math.cos(a)).toFixed(1)},${(d * Math.sin(a)).toFixed(1)}`; }).join(' ');
  // sym = how far it turns before it looks the same again
  const SH = {
    circle: { d: '<circle r="26"/>', sym: 1, straight: 0, name: 'circle' },
    square: { d: '<rect x="-24" y="-24" width="48" height="48"/>', sym: 90, sides: 4, name: 'square' },
    triangle: { d: `<polygon points="${poly(3, 30, 0)}"/>`, sym: 120, sides: 3, name: 'triangle' },
    pentagon: { d: `<polygon points="${poly(5, 28, 0)}"/>`, sym: 72, sides: 5, name: 'pentagon' },
    hexagon: { d: `<polygon points="${poly(6, 28, 0)}"/>`, sym: 60, sides: 6, name: 'hexagon' },
    star: { d: `<polygon points="${starPts}"/>`, sym: 72, name: 'star' },
    cross: { d: '<polygon points="-9,-27 9,-27 9,-9 27,-9 27,9 9,9 9,27 -9,27 -9,9 -27,9 -27,-9 -9,-9"/>', sym: 90, name: 'cross' },
    diamond: { d: '<polygon points="0,-31 20,0 0,31 -20,0"/>', sym: 180, sides: 4, name: 'diamond' },
    heart: { d: '<path d="M0 26 C-34 2 -28 -26 -12 -26 C-4 -26 0 -20 0 -14 C0 -20 4 -26 12 -26 C28 -26 34 2 0 26 Z"/>', sym: 360, name: 'heart' },
    arrow: { d: '<polygon points="0,-30 22,-4 9,-4 9,28 -9,28 -9,-4 -22,-4"/>', sym: 360, name: 'arrow' },
    halfmoon: { d: '<path d="M-28 10 A28 28 0 0 1 28 10 Z"/>', sym: 360, name: 'semicircle' },
  };
  const NAMES = Object.keys(SH), SOLID = ['circle', 'square', 'triangle', 'pentagon', 'hexagon', 'star', 'cross', 'diamond', 'heart'];
  const FILL = { white: 'var(--card)', black: 'var(--ink)', grey: 'var(--muted2)', stripes: 'url(#nvs)' };
  const DEFS = '<defs><pattern id="nvs" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="var(--card)"/><rect width="3" height="7" fill="var(--ink)"/></pattern></defs>';
  const SIZE = { s: 0.55, m: 0.85, l: 1.12 };
  /* f = { s: shape, fill, size, rot, in: inner shape, inFill, dots } */
  const body = (f) => {
    const g = (s, k, rot, fill) => `<g transform="rotate(${rot || 0}) scale(${k})" style="fill:${FILL[fill || 'white']};stroke:var(--ink);stroke-width:${(2.5 / k).toFixed(2)};stroke-linejoin:round">${SH[s].d}</g>`;
    let h = g(f.s, SIZE[f.size || 'm'], f.rot, f.fill);
    if (f.in) h += g(f.in, 0.3 * (f.size === 's' ? 0.6 : 1), 0, f.inFill || (f.fill === 'black' ? 'white' : 'black'));
    return h;
  };
  const sf = (f) => {
    let dots = '';
    const n = f.dots || 0;
    for (let i = 0; i < n; i++) dots += `<circle cx="${40 + (i - (n - 1) / 2) * 11}" cy="73" r="3.6" style="fill:var(--coral)"/>`;
    return `<svg class="nvr" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">${f.fill === 'stripes' || f.inFill === 'stripes' ? DEFS : ''}<g transform="translate(40 ${n ? 36 : 40})">${body(f)}</g>${dots}</svg>`;
  };
  const sk = (f) => [f.s, f.fill || 'white', f.size || 'm', (((f.rot || 0) % SH[f.s].sym) + SH[f.s].sym) % SH[f.s].sym, f.in || '-', f.in ? f.inFill || 'x' : '-', f.dots || 0].join('|');
  const so = (f) => ({ h: sf(f), t: sk(f) });
  const opts = (right, wrong) => { const seen = new Set([sk(right)]), out = []; for (const w of wrong) if (!seen.has(sk(w))) { seen.add(sk(w)); out.push(so(w)); } return out; };
  const ask = '<div class="nvrq">?</div>';
  const grid = (cells, w) => `<div class="nvrgrid" style="grid-template-columns:repeat(${w},auto)">${cells.map((c) => (c ? sf(c) : ask)).join('')}</div>`;
  const fills = ['white', 'grey', 'black', 'stripes'], fillName = { white: 'white', grey: 'grey', black: 'black', stripes: 'striped' };

  /* ---------- Year 2 ---------- */
  add({ id: 'nvr.pattern2', y: 2, title: 'What comes next?', gen: (r) => {
    const unit = r.pick(['AB', 'ABC', 'AAB', 'ABB', 'AABB']), ss = r.sample(SOLID, 3), byFill = r.chance(0.4);
    const mk = (i) => (byFill ? { s: ss[0], fill: ['white', 'black', 'grey'][i] } : { s: ss[i], fill: 'white' });
    const at = (i) => mk('ABC'.indexOf(unit[i % unit.length]));
    const len = unit.length === 2 ? r.int(4, 5) : unit.length === 3 ? r.int(5, 6) : r.int(6, 7);
    const seq = Array.from({ length: len }, (_, i) => at(i)), next = at(len);
    const wrong = [mk(0), mk(1), mk(2), Object.assign({}, next, { fill: next.fill === 'black' ? 'white' : 'black' }), Object.assign({}, next, { size: 's' })];
    return Q.mc(r, { prompt: 'Which shape comes next in the pattern?', vis: `<div class="nvrrow small">${seq.map(sf).join('')}${ask}</div>`, correct: so(next), wrong: opts(next, wrong), n: 4, cls: 'nvropts', hint: 'Say the pattern out loud from the start. Which part repeats?', explain: `The part that repeats is ${unit.length} shapes long. Start it again to find the next one.` });
  } });
  add({ id: 'nvr.belong2', y: 2, title: 'Which shape belongs?', gen: (r) => {
    const kind = r.pick(['fill', 'shape', 'size', 'in', 'in']);
    const other = (n, list) => r.sample(list, n);
    let three, right, wrong, why;
    const ss = r.sample(SOLID, 8);
    if (kind === 'fill') { const f = r.pick(fills), no = fills.filter((x) => x !== f); three = [0, 1, 2].map((i) => ({ s: ss[i], fill: f, size: ['s', 'l', 'm'][i] })); right = { s: ss[3], fill: f, size: r.pick(['m', 'l']) }; wrong = [4, 5, 6].map((i, j) => ({ s: ss[i], fill: no[j], size: r.pick(['s', 'm', 'l']) })); why = `They are all ${fillName[f]}.`; }
    else if (kind === 'shape') { const fs = other(4, fills); three = [0, 1, 2].map((i) => ({ s: ss[0], fill: fs[i], size: ['s', 'l', 'm'][i] })); right = { s: ss[0], fill: fs[3], size: r.pick(['s', 'l']) }; wrong = [1, 2, 3].map((i) => ({ s: ss[i], fill: fs[i], size: r.pick(['s', 'm', 'l']) })); why = `They are all the same shape: ${SH[ss[0]].name}s.`.replace('crosss', 'crosses'); }
    else if (kind === 'size') { const z = r.pick(['s', 'l']), no = z === 's' ? 'l' : 's', fs = r.shuffle(fills); three = [0, 1, 2].map((i) => ({ s: ss[i], fill: fs[i], size: z })); right = { s: ss[3], fill: fs[3], size: z }; wrong = [4, 5, 6].map((i, j) => ({ s: ss[i], fill: fs[j], size: no })); why = `They are all ${z === 's' ? 'small' : 'big'}.`; }
    else { const inn = r.pick(['circle', 'star', 'cross', 'heart']), no = ['circle', 'star', 'cross', 'heart'].filter((x) => x !== inn), out = ['circle', 'square', 'triangle', 'pentagon', 'hexagon', 'diamond']; const o = r.sample(out, 6), ff = ['white', 'grey', 'black']; three = [0, 1, 2].map((i) => ({ s: o[i], fill: ff[i], size: 'l', in: inn })); right = { s: o[3], fill: r.pick(ff), size: 'l', in: inn }; wrong = [{ s: o[4], fill: r.pick(ff), size: 'l', in: no[0] }, { s: o[5], fill: r.pick(ff), size: 'l', in: no[1] }, { s: o[4], fill: r.pick(ff), size: 'l' }]; why = `They all have a small ${SH[inn].name} in the middle.`; }
    return Q.mc(r, { prompt: 'These three shapes go together. Which one belongs with them?', vis: `<div class="nvrrow">${three.map(sf).join('')}</div>`, correct: so(right), wrong: opts(right, wrong), n: 4, cls: 'nvropts', hint: 'What is the same about all three? Look at the shape, the size, the shading and the middle.', explain: why });
  } });

  /* ---------- Year 3 ---------- */
  const CHANGES = [
    ['fill', (f) => Object.assign({}, f, { fill: 'black' }), 'It turns black.'],
    ['stripes', (f) => Object.assign({}, f, { fill: 'stripes' }), 'It becomes striped.'],
    ['small', (f) => Object.assign({}, f, { size: 's' }), 'It gets smaller.'],
    ['dot', (f) => Object.assign({}, f, { in: 'circle' }), 'A circle appears in the middle.'],
    ['turn', (f) => Object.assign({}, f, { rot: (f.rot || 0) + 180 }), 'It turns upside down.'],
    ['dots', (f) => Object.assign({}, f, { dots: (f.dots || 0) + 2 }), 'Two dots appear under it.'],
  ];
  add({ id: 'nvr.grid3', y: 3, title: 'Finish the square', gen: (r) => {
    const [name, T, why] = r.pick(CHANGES), pool = name === 'turn' ? ['triangle', 'pentagon', 'heart', 'arrow', 'halfmoon', 'star'] : SOLID;
    const [a, b] = r.sample(pool, 2), A = { s: a, fill: 'white', size: 'l' }, C = { s: b, fill: r.pick(['white', 'grey']), size: 'l' };
    if (name !== 'fill' && name !== 'stripes') A.fill = C.fill;
    const D = T(C), wrong = r.shuffle(CHANGES.filter((x) => x[0] !== name && !(x[0] === 'turn' && SH[b].sym <= 180 && 180 % SH[b].sym === 0)).map((x) => x[1](C))).slice(0, 2).concat([C, T(A)]);
    return Q.mc(r, { prompt: 'Which picture goes in the empty box?', vis: grid([A, T(A), C, null], 2), correct: so(D), wrong: opts(D, wrong), n: 4, cls: 'nvropts', hint: 'Look at the top row. What changes from left to right? Do the same on the bottom row.', explain: `Look at the top row: ${why[0].toLowerCase() + why.slice(1)} Do the same to the bottom shape.` });
  } });
  const LET = [['A', 'B', 'C'], ['P', 'Q', 'R'], ['X', 'Y', 'Z'], ['L', 'M', 'N'], ['F', 'G', 'H'], ['S', 'T', 'U']];
  const coded = (f, code) => `<div class="coded">${sf(f)}<b>${code}</b></div>`;
  add({ id: 'nvr.code3', y: 3, title: 'Shape codes', gen: (r) => {
    const [L1, L2] = r.sample(LET, 2).map((x) => r.shuffle(x)), ss = r.sample(SOLID, 3), fs = r.sample(fills, 3);
    const C = (i, j) => L1[i] + L2[j], F = (i, j) => ({ s: ss[i], fill: fs[j], size: 'l' });
    // examples: enough to work out every letter that is needed
    const ex = r.shuffle([[0, 0], [0, 1], [1, 0], [2, 1]]), [i, j] = r.pick([[1, 1], [2, 0]]), ans = C(i, j);
    const wrong = [C(i, j === 1 ? 0 : 1), C(i === 1 ? 0 : 1, j), C(0, 0), C(i === 1 ? 2 : 1, j), L2[j] + L1[i]].filter((x) => x !== ans);
    return Q.mc(r, { prompt: 'Each shape has a code. What is the code for the last shape?', vis: `<div class="nvrrow">${ex.map(([a, b]) => coded(F(a, b), C(a, b))).join('')}${coded(F(i, j), '? ?')}</div>`, correct: ans, wrong, n: 4, cls: 'words', noReadOpts: true, hint: 'Find two pictures that share a letter. What else do they share?', explain: `The first letter tells you the shape: ${SH[ss[i]].name} is ${L1[i]}. The second letter tells you the shading: ${fillName[fs[j]]} is ${L2[j]}. So the code is ${ans}.` });
  } });

  /* ---------- Year 4 ---------- */
  add({ id: 'nvr.grid4', y: 4, title: 'Finish the grid', gen: (r) => {
    const ss = r.sample(SOLID, 3), fs = r.sample(fills, 3), sw = r.chance(0.5), third = r.pick(['none', 'dots', 'none']);
    const cell = (row, col) => { const f = { s: ss[sw ? row : col], fill: fs[sw ? col : row], size: 'l' }; if (third === 'dots') { f.dots = col + 1; f.size = 'm'; } return f; };
    const cells = []; for (let i = 0; i < 9; i++) cells.push(i === 8 ? null : cell(Math.floor(i / 3), i % 3));
    const D = cell(2, 2), wrong = [Object.assign({}, D, { s: ss[0] }), Object.assign({}, D, { s: ss[1] }), Object.assign({}, D, { fill: fs[0] }), Object.assign({}, D, { fill: fs[1] })].concat(third === 'dots' ? [Object.assign({}, D, { dots: 2 }), Object.assign({}, D, { dots: 1 })] : []);
    return Q.mc(r, { prompt: 'Which picture goes in the empty box?', vis: grid(cells, 3), correct: so(D), wrong: opts(D, wrong), n: 5, cls: 'nvropts', hint: 'Look along a row, then down a column. What stays the same and what changes?', explain: `Each ${sw ? 'row' : 'column'} has the same shape, and each ${sw ? 'column' : 'row'} has the same shading${third === 'dots' ? ', and the dots go up by one across each row' : ''}.` });
  } });

  /* cubes: heights[row][col], drawn so that nothing is completely hidden */
  const cube = (x, y, z, W, H) => { const cx = (x - y) * W, cy = (x + y) * (W / 2) - z * H, p = (...a) => a.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '); return `<polygon points="${p([cx, cy - W / 2], [cx + W, cy], [cx, cy + W / 2], [cx - W, cy])}" class="ct"/><polygon points="${p([cx - W, cy], [cx, cy + W / 2], [cx, cy + W / 2 + H], [cx - W, cy + H])}" class="cl"/><polygon points="${p([cx + W, cy], [cx, cy + W / 2], [cx, cy + W / 2 + H], [cx + W, cy + H])}" class="cr"/>`; };
  const cubesSvg = (h, front) => {
    const W = 20, H = 22, n = h.length, m = h[0].length; let g = '', x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    if (front) for (let y = 0; y < n; y++) for (let x = 0; x < m; x++) { const cx = (x - y) * W, cy = (x + y) * (W / 2) + H; g += `<polygon points="${cx},${cy - W / 2} ${cx + W},${cy} ${cx},${cy + W / 2} ${cx - W},${cy}" class="cg"/>`; x0 = Math.min(x0, cx - W); x1 = Math.max(x1, cx + W); y0 = Math.min(y0, cy - W / 2); y1 = Math.max(y1, cy + W / 2); }
    for (let y = 0; y < n; y++) for (let x = 0; x < m; x++) for (let z = 0; z < h[y][x]; z++) { g += cube(x, y, z, W, H); const cx = (x - y) * W, cy = (x + y) * (W / 2) - z * H; x0 = Math.min(x0, cx - W); x1 = Math.max(x1, cx + W); y0 = Math.min(y0, cy - W / 2); y1 = Math.max(y1, cy + W / 2 + H); }
    if (front) { const ax = ((m - 1) / 2 - n + 0.5) * W - 8, ay = ((m - 1) / 2 + n - 0.5) * (W / 2) + H + 14; g += `<text x="${ax}" y="${ay}" class="cf" text-anchor="end">front ↗</text>`; x0 = Math.min(x0, ax - 46); y1 = Math.max(y1, ay + 4); }
    return `<svg class="cubes" viewBox="${x0 - 4} ${y0 - 4} ${x1 - x0 + 8} ${y1 - y0 + 8}" style="width:${Math.min(300, (x1 - x0 + 8) * 1.7)}px" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  };
  const at = (h, y, x) => (h[y] && h[y][x]) || 0;
  // can at least half of the top of a stack of height z at (y,x) be seen?
  const seen = (h, y, x, z) => { let L = false, R = false; for (let k = 1; k < 4; k++) if (at(h, y + k, x + k) >= z + k) return false; for (let k = 0; k < 4; k++) { if (at(h, y + k, x + k + 1) >= z + k + 1) R = true; if (at(h, y + k + 1, x + k) >= z + k + 1) L = true; } return !(L && R); };
  const clear = (h) => h.every((row, y) => row.every((v, x) => seen(h, y, x, Math.max(1, v))));
  const joined = (h) => { const cells = []; h.forEach((row, y) => row.forEach((v, x) => v && cells.push(y + ',' + x))); if (!cells.length) return false; const q = [cells[0]], s = new Set(q); while (q.length) { const [y, x] = q.pop().split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (y + a) + ',' + (x + b); if (cells.includes(k) && !s.has(k)) { s.add(k); q.push(k); } } } return s.size === cells.length; };
  const stack = (r, n, m, max, empty) => { for (let g = 0; g < 200; g++) { const h = Array.from({ length: n }, () => Array.from({ length: m }, () => (r.chance(empty) ? 0 : r.int(1, max)))); if (clear(h) && joined(h) && h.flat().filter(Boolean).length >= 3) return h; } return null; };
  add({ id: 'nvr.cubes4', y: 4, title: 'Counting cubes', gen: (r) => {
    const h = stack(r, r.int(2, 3), r.int(2, 3), 3, 0.2);
    if (!h) return null;
    const all = h.flat().filter(Boolean), total = all.reduce((a, b) => a + b, 0);
    if (total < 5 || total > 16 || Math.max(...all) < 2) return null;
    return Q.num({ prompt: 'How many cubes are in this tower? Every cube sits on the floor or on another cube.', vis: `<div class="nvrrow">${cubesSvg(h)}</div>`, answer: total, hint: 'Some cubes are hidden underneath. Count how tall each stack is, then add them up.', explain: `Count each stack, including the cubes hidden underneath: ${all.join(' + ')} = ${total}.` });
  } });
  /* line pictures on a 3 by 3 dot grid */
  const SEG = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { const i = y * 3 + x; if (x < 2) SEG.push([i, i + 1]); if (y < 2) SEG.push([i, i + 3]); if (x < 2 && y < 2) SEG.push([i, i + 4]); if (x > 0 && y < 2) SEG.push([i, i + 2]); }
  const cross = (a, b) => { const p = SEG[a], q = SEG[b], d = (s) => Math.abs(s[1] - s[0]); return (d(p) === 4 && d(q) === 2 && p[0] + 1 === q[0]) || (d(q) === 4 && d(p) === 2 && q[0] + 1 === p[0]); };
  const lines = (set) => `<svg class="nvr" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">${[...set].map((i) => { const [a, b] = SEG[i], P = (n) => [16 + (n % 3) * 24, 16 + Math.floor(n / 3) * 24]; const [x1, y1] = P(a), [x2, y2] = P(b); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--ink);stroke-width:4;stroke-linecap:round"/>`; }).join('')}</svg>`;
  const lk = (set) => [...set].sort((a, b) => a - b).join(','), lo = (set) => ({ h: lines(new Set([...set].sort((a, b) => a - b))), t: lk(set) });
  add({ id: 'nvr.combine4', y: 4, title: 'Putting pictures together', gen: (r) => {
    const idx = r.shuffle(SEG.map((_, i) => i)), A = new Set(), B = new Set(), ok = (S, i) => [...S].every((j) => !cross(i, j));
    // each picture is one joined-up set of lines
    const grow = (S, T, n) => { for (let g = 0; S.size < n && g < 4; g++) for (const i of idx) { if (S.size >= n) break; if (S.has(i) || T.has(i) || !ok(S, i) || !ok(T, i)) continue; if (!S.size || [...S].some((j) => SEG[j].some((p) => SEG[i].includes(p)))) S.add(i); } };
    grow(A, B, r.int(3, 4)); idx.reverse(); grow(B, A, r.int(2, 3));
    if (A.size < 3 || B.size < 2) return null;
    const U = new Set([...A, ...B]), key = lk(U), free = idx.filter((i) => !U.has(i) && ok(U, i));
    const less = (S) => { const x = new Set(U); x.delete(r.pick([...S])); return x; }, more = () => { const x = new Set(U); if (free.length) x.add(r.pick(free)); return x; }, swap = () => { const x = less(U); if (free.length) x.add(r.pick(free)); return x; };
    const wrong = [less(A), less(B), more(), swap(), swap()].filter((S) => lk(S) !== key), seenK = new Set(), w2 = wrong.filter((S) => !seenK.has(lk(S)) && seenK.add(lk(S)));
    return Q.mc(r, { prompt: 'Put the first two pictures on top of each other. What do you see?', vis: `<div class="nvrrow">${lines(A)}<span class="plus">+</span>${lines(B)}<span class="plus">=</span>${ask}</div>`, correct: lo(U), wrong: w2.map(lo), n: 4, cls: 'nvropts', hint: 'Every line from both pictures must be there, with nothing missing and nothing extra.', explain: `The first picture has ${A.size} lines and the second has ${B.size}, so the answer has ${U.size} lines, all in the same places.` });
  } });

  /* ---------- Year 5 ---------- */
  add({ id: 'nvr.code5', y: 5, title: 'Harder shape codes', gen: (r) => {
    const [L1, L2, L3] = r.sample(LET, 3).map((x) => r.shuffle(x)), ss = r.sample(SOLID, 3), fs = r.sample(fills, 2), zs = r.shuffle(['s', 'l']);
    const C = ([i, j, k]) => L1[i] + L2[j] + L3[k], F = ([i, j, k]) => ({ s: ss[i], fill: fs[j], size: zs[k] });
    const ex = r.shuffle([[0, 0, 0], [0, 1, 0], [1, 0, 1], [2, 1, 1]]), t = r.pick([[1, 1, 0], [2, 0, 0], [0, 1, 1], [0, 0, 1]]), ans = C(t), flip = (n) => { const x = t.slice(); x[n] = n === 0 ? (x[0] + 1) % 3 : 1 - x[n]; return C(x); };
    return Q.mc(r, { prompt: 'Each shape has a code. What is the code for the last shape?', vis: `<div class="nvrrow">${ex.map((e) => coded(F(e), C(e))).join('')}${coded(F(t), '? ? ?')}</div>`, correct: ans, wrong: [flip(0), flip(1), flip(2), L1[t[0]] + L2[1 - t[1]] + L3[1 - t[2]]], n: 5, cls: 'words', noReadOpts: true, hint: 'Compare two pictures that differ in only one way. Which letter changes?', explain: `The first letter is the shape (${SH[ss[t[0]]].name} = ${L1[t[0]]}), the second is the shading (${fillName[fs[t[1]]]} = ${L2[t[1]]}) and the third is the size (${zs[t[2]] === 's' ? 'small' : 'big'} = ${L3[t[2]]}).` });
  } });
  /* fold and punch: a 4 by 4 sheet, holes at cell centres */
  const sheet = (holes, o) => { o = o || {}; const [x0, y0, x1, y1] = o.box || [0, 0, 4, 4], u = 16, p = 8; let g = `<rect x="${p + x0 * u}" y="${p + y0 * u}" width="${(x1 - x0) * u}" height="${(y1 - y0) * u}" class="paper"/>`; if (o.ghost) g = `<rect x="${p}" y="${p}" width="64" height="64" class="ghost"/>` + g; if (o.line) g += `<line x1="${p + o.line[0] * u}" y1="${p + o.line[1] * u}" x2="${p + o.line[2] * u}" y2="${p + o.line[3] * u}" class="foldl"/>`; for (const [x, y] of holes) g += `<circle cx="${p + (x + 0.5) * u}" cy="${p + (y + 0.5) * u}" r="5" class="hole"/>`; return `<svg class="nvr" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">${g}</svg>`; };
  const hk = (hs) => [...new Set(hs.map((h) => h.join()))].sort().join(' '), ho = (hs) => { const k = hk(hs); return { h: sheet(k.split(' ').map((x) => x.split(',').map(Number))), t: k }; };
  add({ id: 'nvr.fold5', y: 5, title: 'Fold and punch', gen: (r) => {
    const twice = r.chance(0.35), vert = r.chance(0.5), mx = ([x, y]) => [3 - x, y], my = ([x, y]) => [x, 3 - y];
    const area = twice ? [[0, 0], [1, 0], [0, 1], [1, 1]] : vert ? [0, 1].flatMap((x) => [0, 1, 2, 3].map((y) => [x, y])) : [0, 1].flatMap((y) => [0, 1, 2, 3].map((x) => [x, y]));
    const holes = r.sample(area, twice ? 1 + (r.chance(0.3) ? 1 : 0) : r.int(1, 2)), shiftX = ([x, y]) => [x + 2, y], shiftY = ([x, y]) => [x, y + 2];
    const full = twice ? holes.flatMap((h) => [h, mx(h), my(h), mx(my(h))]) : holes.flatMap((h) => [h, vert ? mx(h) : my(h)]);
    const wrong = twice ? [holes.flatMap((h) => [h, mx(h)]), holes.flatMap((h) => [h, my(h)]), holes.flatMap((h) => [h, shiftX(h), shiftY(h), shiftX(shiftY(h))]), holes.flatMap((h) => [h, mx(my(h))])] : [holes, holes.flatMap((h) => [h, vert ? shiftX(h) : shiftY(h)]), holes.flatMap((h) => [h, mx(my(h))]), holes.flatMap((h) => [vert ? mx(h) : my(h)]), holes.flatMap((h, i) => (i ? [h] : [h, vert ? mx(h) : my(h)])), holes.flatMap((h) => [h, mx(h), my(h), mx(my(h))])];
    const key = hk(full), steps = twice ? [sheet([], { line: [2, 0, 2, 4] }), sheet([], { ghost: 1, box: [0, 0, 2, 4], line: [0, 2, 2, 2] }), sheet(holes, { ghost: 1, box: [0, 0, 2, 2] })] : [sheet([], { line: vert ? [2, 0, 2, 4] : [0, 2, 4, 2] }), sheet(holes, { ghost: 1, box: vert ? [0, 0, 2, 4] : [0, 0, 4, 2] })];
    return Q.mc(r, { prompt: `A square of paper is folded ${twice ? 'in half, then in half again' : 'in half'} and holes are punched through it. What does it look like when it is opened out?`, vis: `<div class="nvrrow">${steps.join('<span class="plus">→</span>')}<span class="plus">→</span>${ask}</div>`, correct: ho(full), wrong: wrong.filter((w) => hk(w) !== key).map(ho), n: 4, cls: 'nvropts', hint: 'The fold line works like a mirror. Every hole gets a partner on the other side, the same distance from the fold.', explain: `The fold line is a mirror, so ${twice ? 'each hole appears four times' : 'each hole appears twice'}, the same distance from the fold.` });
  } });
  /* nets of a cube, checked by folding them up */
  const foldNet = (cells) => { // returns {cell: face} by rolling a die over the net, or null if two squares land on the same face
    const has = new Set(cells.map((c) => c.join())), face = {}, start = cells[0], q = [[start, ['T', 'B', 'N', 'S', 'E', 'W']]]; face[start.join()] = 'B';
    const roll = { E: ([t, b, n, s, e, w]) => [w, e, n, s, t, b], W: ([t, b, n, s, e, w]) => [e, w, n, s, b, t], N: ([t, b, n, s, e, w]) => [s, n, t, b, e, w], S: ([t, b, n, s, e, w]) => [n, s, b, t, e, w] };
    while (q.length) { const [[x, y], d] = q.pop(); for (const [k, dx, dy] of [['E', 1, 0], ['W', -1, 0], ['N', 0, -1], ['S', 0, 1]]) { const c = [x + dx, y + dy], id = c.join(); if (!has.has(id) || face[id]) continue; const nd = roll[k](d); face[id] = nd[1]; q.push([c, nd]); } }
    return new Set(Object.values(face)).size === 6 ? face : null;
  };
  TT.foldNet = foldNet;
  const hexo = (r) => { const c = [[0, 0]], has = new Set(['0,0']); while (c.length < 6) { const [x, y] = r.pick(c), [a, b] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), n = [x + a, y + b]; if (!has.has(n.join())) { has.add(n.join()); c.push(n); } } const mx = Math.min(...c.map((p) => p[0])), my = Math.min(...c.map((p) => p[1])); return c.map(([x, y]) => [x - mx, y - my]).sort((p, q) => p[1] - q[1] || p[0] - q[0]); };
  const dims = (c) => [Math.max(...c.map((p) => p[0])) + 1, Math.max(...c.map((p) => p[1])) + 1];
  const canon = (c) => { let best = null; for (let m = 0; m < 2; m++) for (let k = 0; k < 4; k++) { let d = c.map(([x, y]) => [m ? -x : x, y]); for (let i = 0; i < k; i++) d = d.map(([x, y]) => [-y, x]); const mx = Math.min(...d.map((p) => p[0])), my = Math.min(...d.map((p) => p[1])); const s = d.map(([x, y]) => [x - mx, y - my].join()).sort().join(' '); if (!best || s < best) best = s; } return best; };
  const netSvg = (c, marks, big) => { const [w, h] = dims(c), u = big ? 26 : 72 / Math.max(w, h, 4), pad = big ? 3 : 4, W = w * u + pad * 2, H = h * u + pad * 2, vb = big ? `0 0 ${W} ${H}` : `${(W - 80) / 2} ${(H - 80) / 2} 80 80`; return `<svg class="${big ? 'net' : 'nvr'}" viewBox="${vb}" ${big ? `style="width:${w * 52}px"` : ''} xmlns="http://www.w3.org/2000/svg">${c.map(([x, y], i) => `<rect x="${pad + x * u}" y="${pad + y * u}" width="${u}" height="${u}" class="paper"/>${marks && marks[i] ? `<g transform="translate(${pad + (x + 0.5) * u} ${pad + (y + 0.5) * u}) scale(.3)">${body(marks[i])}</g>` : ''}`).join('')}</svg>`; };
  const goodNet = (r) => { for (let g = 0; g < 400; g++) { const c = hexo(r); if (foldNet(c)) return c; } return null; };
  const badNet = (r) => { for (let g = 0; g < 400; g++) { const c = hexo(r), [w, h] = dims(c); if (!foldNet(c) && Math.max(w, h) <= 5 && Math.max(w, h) >= 3) return c; } return null; };
  add({ id: 'nvr.nets5', y: 5, title: 'Nets of a cube', gen: (r) => {
    const good = goodNet(r), bad = [], used = new Set([canon(good)]);
    for (let g = 0; bad.length < 3 && g < 60; g++) { const b = badNet(r); if (b && !used.has(canon(b))) { used.add(canon(b)); bad.push(b); } }
    const o = (c) => ({ h: netSvg(c), t: canon(c) });
    return Q.mc(r, { prompt: 'Which of these would fold up to make a closed cube?', correct: o(good), wrong: bad.map(o), n: 4, cls: 'nvropts', hint: 'Choose one square to be the bottom and fold the others up in your head. No two squares can land on the same side.', explain: 'In the right one, the six squares fold to six different sides. In the others, two squares land on top of each other and a side is left open.' });
  } });
  add({ id: 'nvr.plan5', y: 5, title: 'Seen from above', gen: (r) => {
    const h = stack(r, 3, 3, 3, 0.4); if (!h || Math.max(...h.flat()) < 2) return null;
    const plan = h.map((row) => row.map((v) => (v ? 1 : 0))), n = plan.flat().reduce((a, b) => a + b, 0); if (n < 3 || n > 7) return null;
    const P = (p) => ({ h: `<svg class="nvr" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">${p.map((row, y) => row.map((v, x) => `<rect x="${10 + x * 20}" y="${10 + y * 20}" width="20" height="20" class="${v ? 'pf' : 'pe'}"/>`).join('')).join('')}</svg>`, t: p.map((x) => x.join('')).join('/') });
    const ch = () => { const p = plan.map((x) => x.slice()), a = [], b = []; p.forEach((row, y) => row.forEach((v, x) => (v ? a : b).push([y, x]))); const k = r.int(0, 2); if (k !== 1 && a.length > 2) { const [y, x] = r.pick(a); p[y][x] = 0; } if (k !== 0 && b.length) { const [y, x] = r.pick(b); p[y][x] = 1; } return p; };
    const slide = (t) => { const c = []; t.split('/').forEach((row, y) => [...row].forEach((v, x) => v === '1' && c.push([y, x]))); const a = Math.min(...c.map((p) => p[0])), b = Math.min(...c.map((p) => p[1])); return c.map(([y, x]) => (y - a) + '' + (x - b)).join(); };
    const key = slide(P(plan).t), wrong = [plan.map((x) => x.slice().reverse()), ch(), ch(), ch(), ch()].map(P).filter((x) => x.t.includes('1') && slide(x.t) !== key);
    return Q.mc(r, { prompt: 'Which picture shows this from straight above, with the front at the bottom?', vis: `<div class="nvrrow">${cubesSvg(h, true)}</div>`, correct: P(plan), wrong: wrong.filter((x, i) => wrong.findIndex((q) => q.t === x.t) === i), n: 4, cls: 'nvropts', hint: 'From above you only see which squares have a stack on them, not how tall each stack is.', explain: `There are ${n} stacks, so ${n} squares are filled in. The heights do not matter.` });
  } });

  /* ---------- Year 6 ---------- */
  add({ id: 'nvr.grid6', y: 6, title: 'Harder grids', gen: (r) => {
    const ss = r.sample(SOLID, 3), fs = r.sample(fills, 3), t = r.int(1, 2), inn = r.sample(['circle', 'star', 'cross'], 3), mode = r.pick(['size', 'dots', 'in']);
    const cell = (y, x) => { const f = { s: ss[(x + y * t) % 3], fill: fs[(x + y * (3 - t)) % 3], size: 'l' }; if (mode === 'size') f.size = ['s', 'm', 'l'][x]; if (mode === 'dots') { f.dots = x + y; f.size = 'm'; } if (mode === 'in') { f.fill = ['white', 'grey', 'black'][(x + y * (3 - t)) % 3]; f.in = inn[y]; } return f; };
    const cells = Array.from({ length: 9 }, (_, i) => (i === 8 ? null : cell(Math.floor(i / 3), i % 3))), D = cell(2, 2), P = (o) => Object.assign({}, D, o);
    const wrong = [P({ s: ss.find((s) => s !== D.s) }), P({ fill: cell(2, 0).fill }), P({ fill: cell(2, 1).fill }), mode === 'size' ? P({ size: 'm' }) : mode === 'dots' ? P({ dots: 3 }) : P({ in: inn[0] })];
    return Q.mc(r, { prompt: 'Which picture goes in the empty box?', vis: grid(cells, 3), correct: so(D), wrong: opts(D, wrong), n: 5, cls: 'nvropts', hint: 'Every row has each shape once and each shading once. Which ones are missing from the last row?', explain: `Each row has every shape once and every shading once. ${mode === 'size' ? 'The shapes get bigger from left to right.' : mode === 'dots' ? 'The dots go up by one across each row and down each column.' : 'The small shape in the middle is the same along each row.'}` });
  } });
  add({ id: 'nvr.opposite6', y: 6, title: 'Opposite faces of a cube', gen: (r) => {
    const net = goodNet(r), face = foldNet(net), OPP = { T: 'B', B: 'T', N: 'S', S: 'N', E: 'W', W: 'E' }, marks = r.sample(['circle', 'square', 'triangle', 'star', 'cross', 'heart', 'diamond'], 6).map((s, i) => ({ s, fill: i % 2 ? 'black' : 'white', size: 'l' }));
    const i = r.int(0, 5), j = net.findIndex((c) => face[c.join()] === OPP[face[net[i].join()]]);
    const next = net.map((c, k) => k).filter((k) => k !== i && k !== j);
    return Q.mc(r, { prompt: `This net is folded into a cube. Which face is opposite the ${SH[marks[i].s].name}?`, vis: `<div class="nvrrow">${netSvg(net, marks, true)}</div>`, correct: so(marks[j]), wrong: next.map((k) => so(marks[k])), n: 4, cls: 'nvropts', hint: 'Faces that touch on the net can never be opposite. In a straight line, a face is opposite the one two squares along.', explain: `When it is folded, the ${SH[marks[j].s].name} ends up opposite the ${SH[marks[i].s].name}. In a straight line, opposite faces are two squares apart.` });
  } });
  TT.shapePuzzle = { clear, stack, cubesSvg };
})();
