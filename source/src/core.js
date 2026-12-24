/* core.js — shared helpers, question builders and SVG drawings */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = (G.TT = G.TT || {});

  TT.esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  TT.mulberry = function (seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  TT.R = function (rnd) {
    rnd = rnd || Math.random;
    const r = {
      f: rnd,
      int(a, b) { return a + Math.floor(rnd() * (b - a + 1)); },
      pick(a) { return a[Math.floor(rnd() * a.length)]; },
      shuffle(a) {
        a = a.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
      },
      sample(a, k) { return r.shuffle(a).slice(0, k); },
      chance(p) { return rnd() < p; },
      sign() { return rnd() < 0.5 ? -1 : 1; },
      intEx(a, b, ex) { let v, g = 0; do { v = r.int(a, b); g++; } while (ex.includes(v) && g < 50); return v; },
    };
    return r;
  };

  TT.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  TT.cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  TT.fmt = (n) => (Math.abs(n) >= 10000 ? n.toLocaleString('en-GB') : String(n));
  TT.commas = (n) => n.toLocaleString('en-GB');
  TT.money = (p) => (p < 100 ? p + 'p' : '£' + (p / 100).toFixed(2));
  TT.pounds = (p) => '£' + (p / 100).toFixed(2);
  TT.yearName = (y) => (y <= 0 ? 'Reception' : 'Year ' + y);
  TT.yearShort = (y) => (y <= 0 ? 'R' : 'Y' + y);
  TT.ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  TT.numWord = (n) =>
    ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'][n] || String(n);
  TT.gcd = (a, b) => (b ? TT.gcd(b, a % b) : Math.abs(a));
  TT.round = (n, dp) => Math.round(n * Math.pow(10, dp)) / Math.pow(10, dp);

  /* ---------- question builders ---------- */
  const Q = (TT.Q = {});
  const norm = (x) => (typeof x === 'object' && x !== null ? Object.assign({}, x) : { t: String(x) });
  const keyOf = (x) => (x.h ? 'h:' + x.h : 't:' + x.t);

  // Multiple choice. o.correct, o.wrong[], o.n (options count), o.sort ('num'|'keep')
  Q.mc = function (r, o) {
    const c = norm(o.correct);
    const seen = new Set([keyOf(c)]);
    const ws = [];
    for (const w0 of o.wrong || []) {
      const w = norm(w0);
      const k = keyOf(w);
      if (!seen.has(k)) { seen.add(k); ws.push(w); }
    }
    const n = o.n || 4;
    let opts = [c].concat(r.shuffle(ws).slice(0, n - 1));
    if (o.sort === 'num') opts.sort((a, b) => parseFloat(String(a.t).replace(/[^0-9.\-]/g, '')) - parseFloat(String(b.t).replace(/[^0-9.\-]/g, '')));
    else if (o.sort !== 'keep') opts = r.shuffle(opts);
    opts.forEach((x, i) => (x.k = 'o' + i));
    const q = Object.assign({}, o, { type: 'choice', options: opts, answer: c.k });
    delete q.correct; delete q.wrong;
    return q;
  };
  // Yes / No or True / False style
  Q.tf = function (r, o) {
    const labels = o.labels || ['Yes', 'No'];
    const q = Q.mc(r, Object.assign({}, o, { correct: o.truth ? labels[0] : labels[1], wrong: [o.truth ? labels[1] : labels[0]], sort: 'keep' }));
    q.options.sort((a, b) => labels.indexOf(a.t) - labels.indexOf(b.t));
    return q;
  };
  Q.num = (o) => Object.assign({ type: 'number' }, o);
  Q.text = (o) => Object.assign({ type: 'text' }, o);
  Q.tiles = function (r, o) {
    const parts = o.parts || o.answer.split('');
    const extra = (o.extra || []).filter((x) => !parts.includes(x));
    const tiles = r.shuffle(parts.concat(r.sample(extra, o.nExtra == null ? 2 : o.nExtra)));
    return Object.assign({ type: 'tiles' }, o, { parts, tiles });
  };
  Q.order = function (r, o) {
    let shown = r.shuffle(o.items);
    let g = 0;
    while (shown.join('|') === o.items.join('|') && g++ < 10) shown = r.shuffle(o.items);
    return Object.assign({ type: 'order' }, o, { shown });
  };
  Q.read = (o) => Object.assign({ type: 'read' }, o);

  TT.normText = (s) =>
    String(s == null ? '' : s).replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

  TT.check = function (q, resp) {
    if (resp == null) return false;
    switch (q.type) {
      case 'choice': return resp === q.answer;
      case 'number': {
        const v = parseFloat(String(resp).replace(/,/g, ''));
        return !isNaN(v) && Math.abs(v - Number(q.answer)) < 1e-9;
      }
      case 'text': {
        const n = q.caseSensitive ? String(resp).trim() : TT.normText(resp);
        const all = [q.answer].concat(q.accept || []).map((a) => (q.caseSensitive ? String(a).trim() : TT.normText(a)));
        return all.includes(n);
      }
      case 'tiles': return TT.normText(Array.isArray(resp) ? resp.join('') : resp) === TT.normText(q.answer);
      case 'order': return Array.isArray(resp) && resp.join('|') === q.items.join('|');
      case 'read': return resp === 'yes';
    }
    return false;
  };
  TT.answerText = function (q) {
    switch (q.type) {
      case 'choice': { const o = q.options.find((x) => x.k === q.answer); return o ? (o.t != null ? o.t : '') : ''; }
      case 'number': return (q.prefix || '') + (q.prefix === '£' && (q.decimal || !Number.isInteger(q.answer)) ? Number(q.answer).toFixed(2) : TT.commas ? (Math.abs(q.answer) >= 10000 ? Number(q.answer).toLocaleString('en-GB') : q.answer) : q.answer) + (q.unit || '');
      case 'text': return q.answer;
      case 'tiles': return q.answer;
      case 'order': return q.items.join(', ');
      case 'read': return q.word;
    }
    return '';
  };

  /* ---------- SVG drawings ---------- */
  const S = (TT.S = {});
  const svg = (w, h, body, cls) => `<svg class="pic ${cls || ''}" viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  S.svg = svg;
  const f1 = (n) => Math.round(n * 10) / 10;

  S.clock = function (h, m) {
    const cx = 110, cy = 110, R0 = 96;
    let b = `<circle cx="${cx}" cy="${cy}" r="${R0}" class="sc sk"/>`;
    for (let i = 0; i < 60; i++) {
      const a = (i * 6 * Math.PI) / 180, l = i % 5 ? 6 : 12;
      b += `<line x1="${f1(cx + Math.sin(a) * (R0 - 4))}" y1="${f1(cy - Math.cos(a) * (R0 - 4))}" x2="${f1(cx + Math.sin(a) * (R0 - 4 - l))}" y2="${f1(cy - Math.cos(a) * (R0 - 4 - l))}" class="sk" style="stroke-width:${i % 5 ? 1.5 : 3}"/>`;
    }
    for (let n = 1; n <= 12; n++) {
      const a = (n * 30 * Math.PI) / 180;
      b += `<text x="${f1(cx + Math.sin(a) * (R0 - 30))}" y="${f1(cy - Math.cos(a) * (R0 - 30) + 7)}" text-anchor="middle" class="st" style="font-size:20px">${n}</text>`;
    }
    const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180, ma = (m * 6 * Math.PI) / 180;
    b += `<line x1="${cx}" y1="${cy}" x2="${f1(cx + Math.sin(ha) * 50)}" y2="${f1(cy - Math.cos(ha) * 50)}" class="sk" style="stroke-width:8;stroke:var(--blue)"/>`;
    b += `<line x1="${cx}" y1="${cy}" x2="${f1(cx + Math.sin(ma) * 76)}" y2="${f1(cy - Math.cos(ma) * 76)}" class="sk" style="stroke-width:5;stroke:var(--coral)"/>`;
    b += `<circle cx="${cx}" cy="${cy}" r="6" class="sf"/>`;
    return svg(220, 220, b, 'clock');
  };

  const COINS = {
    1: { r: 20, c: '#c77b4b', l: '1p', s: 0 }, 2: { r: 26, c: '#c77b4b', l: '2p', s: 0 }, 5: { r: 18, c: '#c9ced6', l: '5p', s: 0 },
    10: { r: 25, c: '#c9ced6', l: '10p', s: 0 }, 20: { r: 22, c: '#c9ced6', l: '20p', s: 7 }, 50: { r: 28, c: '#c9ced6', l: '50p', s: 7 },
    100: { r: 25, c: '#e2b84c', l: '£1', s: 12 }, 200: { r: 29, c: '#e2b84c', l: '£2', s: 0, inner: '#c9ced6' },
  };
  S.coinVals = [1, 2, 5, 10, 20, 50, 100, 200];
  S.coins = function (list) {
    let x = 4, b = '';
    const H = 64;
    list.forEach((v) => {
      const c = COINS[v];
      const cx = x + c.r, cy = H / 2;
      let shape;
      if (c.s) {
        let pts = [];
        for (let i = 0; i < c.s; i++) { const a = (i / c.s) * 2 * Math.PI - Math.PI / 2; pts.push(f1(cx + Math.cos(a) * c.r) + ',' + f1(cy + Math.sin(a) * c.r)); }
        shape = `<polygon points="${pts.join(' ')}" fill="${c.c}" stroke="#555" stroke-width="1.5"/>`;
      } else shape = `<circle cx="${cx}" cy="${cy}" r="${c.r}" fill="${c.c}" stroke="#555" stroke-width="1.5"/>`;
      if (c.inner) shape += `<circle cx="${cx}" cy="${cy}" r="${c.r * 0.68}" fill="${c.inner}" stroke="#777" stroke-width="1"/>`;
      b += shape + `<text x="${cx}" y="${cy + 5}" text-anchor="middle" style="font:700 ${c.r > 21 ? 14 : 12}px Andika,sans-serif;fill:#222">${c.l}</text>`;
      x += c.r * 2 + 8;
    });
    return svg(Math.max(x, 60), H, b, 'coins');
  };

  S.poly = function (n, r, cx, cy, rot) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = rot + (i / n) * 2 * Math.PI; pts.push(f1(cx + Math.cos(a) * r) + ',' + f1(cy + Math.sin(a) * r)); }
    return pts.join(' ');
  };
  const SHAPE2D = {
    circle: () => `<circle cx="80" cy="70" r="55"/>`,
    oval: () => `<ellipse cx="80" cy="70" rx="68" ry="44"/>`,
    triangle: () => `<polygon points="${S.poly(3, 62, 80, 80, -Math.PI / 2)}"/>`,
    square: () => `<rect x="30" y="20" width="100" height="100" rx="2"/>`,
    rectangle: () => `<rect x="10" y="35" width="140" height="70" rx="2"/>`,
    pentagon: () => `<polygon points="${S.poly(5, 60, 80, 74, -Math.PI / 2)}"/>`,
    hexagon: () => `<polygon points="${S.poly(6, 60, 80, 70, 0)}"/>`,
    octagon: () => `<polygon points="${S.poly(8, 60, 80, 70, Math.PI / 8)}"/>`,
    semicircle: () => `<path d="M20 100 A60 60 0 0 1 140 100 Z"/>`,
    rhombus: () => `<polygon points="80,8 135,70 80,132 25,70"/>`,
    kite: () => `<polygon points="80,8 125,50 80,132 35,50"/>`,
    parallelogram: () => `<polygon points="45,30 150,30 115,110 10,110"/>`,
    trapezium: () => `<polygon points="50,30 110,30 150,110 10,110"/>`,
    'right-angled triangle': () => `<polygon points="25,20 25,120 145,120"/>`,
    heptagon: () => `<polygon points="${S.poly(7, 60, 80, 74, -Math.PI / 2)}"/>`,
  };
  S.shape2D = function (name, fill) {
    const inner = SHAPE2D[name]();
    return svg(160, 140, `<g style="fill:${fill || 'var(--sunSoft)'};stroke:var(--ink);stroke-width:3;stroke-linejoin:round">${inner}</g>`, 'shape');
  };
  S.shape2DNames = Object.keys(SHAPE2D);

  const SHAPE3D = {
    cube: `<polygon points="30,50 90,50 90,110 30,110" class="p1"/><polygon points="30,50 60,25 120,25 90,50" class="p2"/><polygon points="90,50 120,25 120,85 90,110" class="p3"/>`,
    cuboid: `<polygon points="15,55 105,55 105,105 15,105" class="p1"/><polygon points="15,55 45,30 135,30 105,55" class="p2"/><polygon points="105,55 135,30 135,80 105,105" class="p3"/>`,
    cylinder: `<path d="M35 35 L35 105 A40 13 0 0 0 115 105 L115 35" class="p1"/><ellipse cx="75" cy="35" rx="40" ry="13" class="p2"/>`,
    cone: `<path d="M75 15 L35 105 A40 13 0 0 0 115 105 Z" class="p1"/><path d="M35 105 A40 13 0 0 1 115 105" class="dash"/>`,
    sphere: `<circle cx="75" cy="68" r="52" class="p1"/><ellipse cx="75" cy="68" rx="52" ry="15" class="dash"/>`,
    'square-based pyramid': `<polygon points="75,12 25,100 95,118" class="p1"/><polygon points="75,12 95,118 130,92" class="p3"/><path d="M25 100 L60 76 L130 92" class="dash"/><path d="M75 12 L60 76" class="dash"/>`,
    'triangular prism': `<polygon points="20,105 50,45 80,105" class="p1"/><polygon points="50,45 110,25 140,85 80,105" class="p3"/><path d="M20 105 L80 105" /><path d="M20 105 L80 85 L140 85" class="dash"/><path d="M80 85 L110 25" class="dash"/>`,
  };
  S.shape3D = (name) => svg(150, 130, `<g class="s3d">${SHAPE3D[name]}</g>`, 'shape');
  S.shape3DNames = Object.keys(SHAPE3D);

  // base-10 blocks
  S.blocks = function (h, t, o) {
    let b = '', x = 6;
    const u = 9;
    for (let i = 0; i < h; i++) { b += `<rect x="${x}" y="6" width="${u * 10}" height="${u * 10}" class="blk"/>`; for (let k = 1; k < 10; k++) b += `<line x1="${x}" y1="${6 + k * u}" x2="${x + u * 10}" y2="${6 + k * u}" class="blkl"/><line x1="${x + k * u}" y1="6" x2="${x + k * u}" y2="${6 + u * 10}" class="blkl"/>`; x += u * 10 + 10; }
    for (let i = 0; i < t; i++) { b += `<rect x="${x}" y="6" width="${u}" height="${u * 10}" class="blk"/>`; for (let k = 1; k < 10; k++) b += `<line x1="${x}" y1="${6 + k * u}" x2="${x + u}" y2="${6 + k * u}" class="blkl"/>`; x += u + 6; }
    x += 6;
    for (let i = 0; i < o; i++) { const col = Math.floor(i / 5), row = i % 5; b += `<rect x="${x + col * (u + 4)}" y="${6 + (u * 10 - (row + 1) * (u + 4)) + 4}" width="${u}" height="${u}" class="blk"/>`; }
    x += Math.ceil(o / 5) * (u + 4) + 6;
    return svg(Math.max(x, 40), u * 10 + 12, b, 'blocks');
  };

  // fraction shapes: kind circle|bar|square-grid
  S.fraction = function (kind, parts, shaded, size) {
    size = size || 1;
    let b = '';
    if (kind === 'circle') {
      const cx = 70, cy = 70, r0 = 60;
      if (parts === 1) b += `<circle cx="${cx}" cy="${cy}" r="${r0}" class="${shaded ? 'fsh' : 'fun'}"/>`;
      for (let i = 0; i < parts && parts > 1; i++) {
        const a0 = (i / parts) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        b += `<path d="M${cx} ${cy} L${f1(cx + Math.cos(a0) * r0)} ${f1(cy + Math.sin(a0) * r0)} A${r0} ${r0} 0 ${large} 1 ${f1(cx + Math.cos(a1) * r0)} ${f1(cy + Math.sin(a1) * r0)} Z" class="${i < shaded ? 'fsh' : 'fun'}"/>`;
      }
      return svg(140, 140, b, 'frac');
    }
    const W = 240, H = 60;
    for (let i = 0; i < parts; i++) b += `<rect x="${f1(4 + (i * (W - 8)) / parts)}" y="4" width="${f1((W - 8) / parts)}" height="${H - 8}" class="${i < shaded ? 'fsh' : 'fun'}"/>`;
    return svg(W, H, b, 'frac bar');
  };

  // number line with arrow at value (or marked positions)
  S.numberLine = function (a, bnd, step, arrowAt, labelEvery, opts) {
    opts = opts || {};
    const W = 320, L = 20, Rr = W - 20, y = 40;
    const sc = (v) => L + ((v - a) / (bnd - a)) * (Rr - L);
    let b = `<line x1="${L}" y1="${y}" x2="${Rr}" y2="${y}" class="sk"/>`;
    const n = Math.round((bnd - a) / step);
    for (let i = 0; i <= n; i++) {
      const v = a + i * step, x = f1(sc(v));
      b += `<line x1="${x}" y1="${y - 8}" x2="${x}" y2="${y + 8}" class="sk" style="stroke-width:2"/>`;
      if (labelEvery && i % labelEvery === 0) b += `<text x="${x}" y="${y + 28}" text-anchor="middle" class="st" style="font-size:14px">${opts.fmt ? opts.fmt(v) : TT.round(v, 3)}</text>`;
    }
    if (arrowAt != null) { const x = f1(sc(arrowAt)); b += `<path d="M${x} ${y - 12} L${x - 8} ${y - 28} L${x + 8} ${y - 28} Z" style="fill:var(--coral)"/>`; }
    return svg(W, 76, b, 'nline');
  };

  S.array = function (rows, cols, emoji) {
    let b = '';
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) b += `<circle cx="${18 + j * 26}" cy="${18 + i * 26}" r="9" style="fill:var(--blue)"/>`;
    return svg(cols * 26 + 10, rows * 26 + 10, b, 'array');
  };

  S.bars = function (labels, values, step, unit) {
    const max = Math.max(...values), top = Math.ceil(max / step) * step || step;
    const W = 340, H = 220, L = 42, B = 182, T = 12, bw = Math.min(46, (W - L - 10) / labels.length - 12);
    let b = '';
    for (let v = 0; v <= top; v += step) {
      const y = f1(B - (v / top) * (B - T));
      b += `<line x1="${L}" y1="${y}" x2="${W - 6}" y2="${y}" style="stroke:var(--line);stroke-width:1"/><text x="${L - 6}" y="${y + 5}" text-anchor="end" class="st" style="font-size:13px">${v}</text>`;
    }
    labels.forEach((lab, i) => {
      const x = L + 10 + i * ((W - L - 10) / labels.length), h = (values[i] / top) * (B - T);
      b += `<rect x="${f1(x)}" y="${f1(B - h)}" width="${f1(bw)}" height="${f1(h)}" rx="3" style="fill:var(--blue)"/>`;
      b += `<text x="${f1(x + bw / 2)}" y="${B + 20}" text-anchor="middle" class="st" style="font-size:13px">${TT.esc(lab)}</text>`;
    });
    b += `<line x1="${L}" y1="${B}" x2="${W - 6}" y2="${B}" class="sk" style="stroke-width:2"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" class="sk" style="stroke-width:2"/>`;
    return svg(W, H, b, 'chart');
  };

  S.line = function (labels, values, step) {
    const max = Math.max(...values), top = Math.ceil(max / step) * step || step;
    const W = 340, H = 220, L = 42, B = 182, T = 12;
    let b = '';
    for (let v = 0; v <= top; v += step) { const y = f1(B - (v / top) * (B - T)); b += `<line x1="${L}" y1="${y}" x2="${W - 6}" y2="${y}" style="stroke:var(--line);stroke-width:1"/><text x="${L - 6}" y="${y + 5}" text-anchor="end" class="st" style="font-size:13px">${v}</text>`; }
    const xs = labels.map((_, i) => L + 18 + (i * (W - L - 36)) / (labels.length - 1));
    const pts = values.map((v, i) => f1(xs[i]) + ',' + f1(B - (v / top) * (B - T)));
    b += `<polyline points="${pts.join(' ')}" style="fill:none;stroke:var(--coral);stroke-width:3"/>`;
    pts.forEach((p, i) => { const [x, y] = p.split(','); b += `<circle cx="${x}" cy="${y}" r="5" style="fill:var(--coral)"/><text x="${x}" y="${B + 20}" text-anchor="middle" class="st" style="font-size:12px">${TT.esc(labels[i])}</text>`; });
    b += `<line x1="${L}" y1="${B}" x2="${W - 6}" y2="${B}" class="sk" style="stroke-width:2"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" class="sk" style="stroke-width:2"/>`;
    return svg(W, H, b, 'chart');
  };

  S.ruler = function (len, maxCm) {
    maxCm = maxCm || 15;
    const u = 20, W = maxCm * u + 30;
    let b = `<rect x="8" y="46" width="${maxCm * u + 14}" height="44" rx="4" style="fill:var(--sunSoft);stroke:var(--ink);stroke-width:2"/>`;
    for (let i = 0; i <= maxCm * 2; i++) { const x = 15 + i * (u / 2); b += `<line x1="${x}" y1="46" x2="${x}" y2="${i % 2 ? 56 : 64}" class="sk" style="stroke-width:1.5"/>`; if (i % 2 === 0) b += `<text x="${x}" y="82" text-anchor="middle" class="st" style="font-size:12px">${i / 2}</text>`; }
    b += `<rect x="15" y="18" width="${len * u}" height="18" rx="4" style="fill:var(--coral)"/>`;
    return svg(W, 96, b, 'ruler');
  };

  // vertical scale (jug / thermometer style)
  S.scale = function (max, step, labelEvery, value, unit, min) {
    min = min || 0;
    const H = 230, T = 14, B = 214, X = 70;
    const sc = (v) => B - ((v - min) / (max - min)) * (B - T);
    let b = `<rect x="${X - 14}" y="${T - 6}" width="56" height="${B - T + 12}" rx="10" style="fill:var(--card);stroke:var(--ink);stroke-width:2.5"/>`;
    b += `<rect x="${X - 11}" y="${f1(sc(value))}" width="50" height="${f1(B + 3 - sc(value))}" rx="6" style="fill:var(--blueSoft)"/>`;
    const n = Math.round((max - min) / step);
    for (let i = 0; i <= n; i++) {
      const v = min + i * step, y = f1(sc(v)), big = i % labelEvery === 0;
      b += `<line x1="${X - 14}" y1="${y}" x2="${X - 14 + (big ? 18 : 10)}" y2="${y}" class="sk" style="stroke-width:2"/>`;
      if (big) b += `<text x="${X - 20}" y="${y + 5}" text-anchor="end" class="st" style="font-size:13px">${v}${unit ? ' ' + unit : ''}</text>`;
    }
    b += `<path d="M${X + 46} ${f1(sc(value))} l14 -8 l0 16 z" style="fill:var(--coral)"/>`;
    return svg(140, H, b, 'scale');
  };

  S.grid = function (pts, size) {
    size = size || 8;
    const u = 26, O = 30, W = O + size * u + 14;
    let b = '';
    for (let i = 0; i <= size; i++) {
      b += `<line x1="${O + i * u}" y1="${10}" x2="${O + i * u}" y2="${10 + size * u}" style="stroke:var(--line);stroke-width:1"/><line x1="${O}" y1="${10 + i * u}" x2="${O + size * u}" y2="${10 + i * u}" style="stroke:var(--line);stroke-width:1"/>`;
      b += `<text x="${O + i * u}" y="${10 + size * u + 18}" text-anchor="middle" class="st" style="font-size:12px">${i}</text><text x="${O - 8}" y="${10 + (size - i) * u + 4}" text-anchor="end" class="st" style="font-size:12px">${i}</text>`;
    }
    b += `<line x1="${O}" y1="${10 + size * u}" x2="${O + size * u}" y2="${10 + size * u}" class="sk" style="stroke-width:2"/><line x1="${O}" y1="10" x2="${O}" y2="${10 + size * u}" class="sk" style="stroke-width:2"/>`;
    pts.forEach((p) => { b += `<circle cx="${O + p[0] * u}" cy="${10 + (size - p[1]) * u}" r="6" style="fill:var(--coral)"/>${p[2] ? `<text x="${O + p[0] * u + 9}" y="${10 + (size - p[1]) * u - 8}" class="st" style="font-size:14px">${p[2]}</text>` : ''}`; });
    return svg(W, 10 + size * u + 26, b, 'grid');
  };

  S.angle = function (deg, rot) {
    rot = rot || 0;
    const cx = 80, cy = 110, L = 90;
    const a0 = (-rot * Math.PI) / 180, a1 = (-(rot + deg) * Math.PI) / 180;
    let b = `<line x1="${cx}" y1="${cy}" x2="${f1(cx + Math.cos(a0) * L)}" y2="${f1(cy + Math.sin(a0) * L)}" class="sk" style="stroke-width:4"/>`;
    b += `<line x1="${cx}" y1="${cy}" x2="${f1(cx + Math.cos(a1) * L)}" y2="${f1(cy + Math.sin(a1) * L)}" class="sk" style="stroke-width:4"/>`;
    if (deg === 90) {
      const p = (a, d) => [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
      const q1 = p(a0, 18), q3 = p(a1, 18), q2 = [q1[0] + (q3[0] - cx), q1[1] + (q3[1] - cy)];
      b += `<path d="M${f1(q1[0])} ${f1(q1[1])} L${f1(q2[0])} ${f1(q2[1])} L${f1(q3[0])} ${f1(q3[1])}" style="fill:none;stroke:var(--coral);stroke-width:3"/>`;
    } else {
      const r0 = 26, large = deg > 180 ? 1 : 0;
      b += `<path d="M${f1(cx + Math.cos(a0) * r0)} ${f1(cy + Math.sin(a0) * r0)} A${r0} ${r0} 0 ${large} 0 ${f1(cx + Math.cos(a1) * r0)} ${f1(cy + Math.sin(a1) * r0)}" style="fill:none;stroke:var(--coral);stroke-width:3"/>`;
    }
    return svg(200, 200, `<g transform="translate(20,-10)">${b}</g>`, 'angle');
  };

  S.tally = function (n) {
    let b = '', x = 6;
    for (let g = 0; g < Math.ceil(n / 5); g++) {
      const k = Math.min(5, n - g * 5);
      for (let i = 0; i < Math.min(k, 4); i++) b += `<line x1="${x + i * 10}" y1="6" x2="${x + i * 10}" y2="40" class="sk"/>`;
      if (k === 5) b += `<line x1="${x - 4}" y1="34" x2="${x + 34}" y2="12" class="sk"/>`;
      x += 52;
    }
    return svg(Math.max(x, 20), 46, b, 'tally');
  };

  S.thermo = function (t) {
    return S.scale(10, 1, 2, t, '°C', -10);
  };

  // Pip the mascot (original character)
  S.pip = function (mood) {
    const eye = mood === 'happy' ? `<path d="M44 52 q6 -7 12 0" class="pe"/><path d="M74 52 q6 -7 12 0" class="pe"/>` : `<circle cx="50" cy="52" r="6" class="pk"/><circle cx="80" cy="52" r="6" class="pk"/><circle cx="52" cy="50" r="2" style="fill:#fff"/><circle cx="82" cy="50" r="2" style="fill:#fff"/>`;
    return `<svg class="pip" viewBox="0 0 130 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="65" cy="122" rx="34" ry="6" style="fill:rgba(0,0,0,.12)"/>
      <path d="M22 70 C22 30 108 30 108 70 C108 104 88 118 65 118 C42 118 22 104 22 70 Z" style="fill:var(--sun)"/>
      <path d="M30 86 C40 112 90 112 100 86 C96 100 80 110 65 110 C50 110 34 100 30 86 Z" style="fill:rgba(255,255,255,.35)"/>
      <path d="M20 74 q-14 4 -10 20 q10 -2 14 -10 z" style="fill:var(--coral)"/><path d="M110 74 q14 4 10 20 q-10 -2 -14 -10 z" style="fill:var(--coral)"/>
      <path d="M58 22 q7 -16 14 0" style="fill:none;stroke:var(--coral);stroke-width:5;stroke-linecap:round"/>
      ${eye}
      <path d="M58 64 l7 9 l7 -9 z" style="fill:var(--coral)"/>
      <circle cx="40" cy="68" r="5" style="fill:rgba(255,107,90,.35)"/><circle cx="90" cy="68" r="5" style="fill:rgba(255,107,90,.35)"/>
    </svg>`;
  };

  /* ---------- word data helpers ---------- */
  TT.emojiFor = {}; // filled by english content
})();
