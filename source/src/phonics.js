/* phonics.js — phonics (Phases 2–5 and screening check practice) */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q;

  const EM = (TT.EMOJI = Object.assign(TT.EMOJI || {}, {
    pan: '🍳', pin: '📌', tin: '🥫', man: '👨', map: '🗺️', sad: '😢', tap: '🚰',
    dog: '🐶', cat: '🐱', cup: '☕', sun: '☀️', run: '🏃', red: '🟥', pen: '🖊️', sock: '🧦', rock: '🪨', duck: '🦆', ten: '🔟', rat: '🐀', nut: '🥜', kick: '🦵',
    hat: '🎩', bat: '🦇', bed: '🛏️', bus: '🚌', leg: '🦵', log: '🪵', bell: '🔔', hill: '⛰️', fog: '🌫️', hug: '🤗', bag: '👜', hen: '🐔', lip: '👄', kiss: '😘', bug: '🐛', doll: '🪆',
    van: '🚐', web: '🕸️', box: '📦', fox: '🦊', six: '6️⃣', zip: '🤐', buzz: '🐝', jet: '✈️', yak: '🐃', vet: '🩺',
    chip: '🍟', ship: '🚢', fish: '🐟', shop: '🏪', bath: '🛁', ring: '💍', king: '🤴', song: '🎵', shell: '🐚', cash: '💷', wing: '🪽', moth: '🦋',
    rain: '🌧️', bee: '🐝', feet: '🦶', teeth: '🦷', sheep: '🐑', light: '💡', night: '🌃', boat: '⛵', goat: '🐐', coat: '🧥', soap: '🧼', moon: '🌙', book: '📖', look: '👀', foot: '🦶', queen: '👑', road: '🛣️', mail: '📬', toad: '🐸', zoo: '🦓',
    car: '🚗', farm: '🚜', jar: '🫙', fork: '🍴', corn: '🌽', horn: '📯', surf: '🏄', cow: '🐄', down: '⬇️', coin: '🪙', park: '🏞️', shark: '🦈', church: '⛪', torch: '🔦',
    ear: '👂', hair: '💇', chair: '🪑', beard: '🧔', hammer: '🔨', letter: '✉️', butter: '🧈', dinner: '🍽️', fair: '🎡',
    tent: '⛺', hand: '✋', milk: '🥛', lamp: '🪔', gift: '🎁', wind: '🌬️', lunch: '🍱', toast: '🍞', fist: '✊', desk: '🪑',
    frog: '🐸', stop: '🛑', snail: '🐌', tree: '🌳', star: '⭐', drum: '🥁', crab: '🦀', flag: '🚩', plant: '🌱', swim: '🏊', clock: '🕐', spoon: '🥄', train: '🚂', brick: '🧱', dress: '👗', skunk: '🦨', black: '⬛', green: '🟩', splash: '💦', sleep: '😴',
    play: '🧸', hay: '🌾', cloud: '☁️', mouth: '👄', shout: '📢', pie: '🥧', tie: '👔', fries: '🍟', sea: '🌊', tea: '🍵', peach: '🍑', leaf: '🍃', beach: '🏖️', meat: '🍖', seal: '🦭', dream: '💭',
    boy: '👦', toy: '🧸', bird: '🐦', girl: '👧', shirt: '👕', blue: '🟦', glue: '🧴', saw: '🪚', paw: '🐾', draw: '✏️', straw: '🥤', yawn: '🥱', prawn: '🦐', first: '🥇', claw: '🦞',
    wheel: '🛞', whale: '🐳', dolphin: '🐬', screw: '🔩', toe: '🦶', launch: '🚀', monkey: '🐒', donkey: '🫏', key: '🔑', honey: '🍯', turkey: '🦃', phone: '📱', chew: '😋', haunted: '👻',
    cake: '🎂', snake: '🐍', game: '🎮', plane: '✈️', gate: '🚪', bike: '🚲', kite: '🪁', five: '5️⃣', slide: '🛝', smile: '😊', nine: '9️⃣', bone: '🦴', home: '🏠', rose: '🌹', nose: '👃', cube: '🧊', flute: '🪈', stone: '🪨', tube: '🚇',
    snow: '❄️', bread: '🍞', head: '🗣️', school: '🏫', chef: '👨‍🍳', city: '🏙️', giant: '🦣', gem: '💎', happy: '😀', fly: '🪰', sky: '🌌', cry: '😭', pony: '🐴', baby: '👶', field: '🌾', window: '🪟', bow: '🎀', crown: '👑', owl: '🦉', feather: '🪶', push: '👉', thread: '🧵',
  }));

  // words are written with graphemes separated by '-'; split digraphs use a_e style (e.g. c-a_e-k)
  TT.wordOf = function (seg) {
    const g = seg.split('-');
    let out = '';
    for (let i = 0; i < g.length; i++) {
      const m = g[i].match(/^([aeiou])_e$/);
      if (m) { out += m[1] + (g[i + 1] || '') + 'e'; i++; } else out += g[i];
    }
    return out;
  };

  const P = [
    { id: 'ph.p2a', y: 0, title: 'Phase 2: s a t p i n m d', g: 's a t p i n m d', w: 's-a-t p-a-t t-a-p p-i-n t-i-n s-i-t n-i-p p-a-n m-a-n m-a-t d-a-d d-i-p m-a-d s-a-d t-i-p p-i-t a-n-d m-a-p n-a-p d-i-n', alien: 'tid pim dap nid sim mip tas pid' },
    { id: 'ph.p2b', y: 0, title: 'Phase 2: g o c k ck e u r', g: 'g o c k ck e u r', w: 'd-o-g c-a-t p-o-t t-o-p g-o-t c-u-p s-u-n r-u-n r-e-d p-e-n n-e-t k-i-t k-i-ck s-o-ck r-o-ck d-u-ck m-u-g t-e-n c-o-t g-u-m r-a-t p-e-g n-u-t d-o-t s-a-ck', alien: 'gop keg? rud cug mek tock? nep sut'.replace(/\S+\?/g, '').trim() },
    { id: 'ph.p2c', y: 0, title: 'Phase 2: h b f ff l ll ss', g: 'h b f ff l ll ss', w: 'h-a-t b-a-t b-e-d b-u-s f-a-n l-e-g l-o-g d-o-ll b-e-ll h-i-ll f-o-g h-u-g b-a-g h-e-n l-i-p f-i-ll m-e-ss k-i-ss h-o-p b-u-g p-u-ff h-u-ff c-u-ff', alien: 'heb fass lom bim hux? fut lell bip'.replace(/\S+\?/g, '').trim() },
    { id: 'ph.p3a', y: 0, title: 'Phase 3: j v w x y z qu', g: 'j v w x y z zz qu', w: 'j-a-m v-a-n w-e-b w-i-g b-o-x f-o-x s-i-x y-e-s z-i-p b-u-zz qu-i-z j-e-t j-u-g w-e-t v-e-t y-a-k z-a-p f-i-zz j-o-g qu-i-ck', alien: 'vap jeb zid yod quep wux vom jit' },
    { id: 'ph.p3b', y: 0, title: 'Phase 3: ch sh th ng', g: 'ch sh th ng', w: 'ch-i-p sh-i-p f-i-sh d-i-sh sh-o-p th-i-n m-o-th b-a-th r-i-ng k-i-ng s-o-ng ch-i-n ch-o-p w-i-ng th-a-t ch-e-ck r-i-ch sh-e-ll c-a-sh l-o-ng', alien: 'chom shan thib chup shem thog ning chib' },
    { id: 'ph.p3c', y: 0, title: 'Phase 3: ai ee igh oa oo', g: 'ai ee igh oa oo', w: 'r-ai-n t-ai-l b-ee f-ee-t t-ee-th sh-ee-p l-igh-t n-igh-t h-igh b-oa-t g-oa-t c-oa-t s-oa-p m-oo-n z-oo f-oo-d b-oo-k l-oo-k c-oo-k f-oo-t qu-ee-n r-oa-d m-ai-l t-oa-d w-ai-t', alien: 'geeb voat poam jigh tait moob zeet shoab' },
    { id: 'ph.p3d', y: 0, title: 'Phase 3: ar or ur ow oi', g: 'ar or ur ow oi', w: 'c-ar f-ar-m j-ar f-or-k c-or-n h-or-n s-or-t t-ur-n f-ur s-ur-f b-ur-n c-ow d-ow-n t-ow-n h-ow n-ow c-oi-n b-oi-l s-oi-l j-oi-n p-ar-k sh-ar-k b-ar-n ch-ur-ch t-or-ch', alien: 'narb zort yurb foin toid jowl? parg gorn'.replace(/\S+\?/g, '').trim() },
    { id: 'ph.p3e', y: 0, title: 'Phase 3: ear air ure er', g: 'ear air ure er', w: 'ear h-ear n-ear d-ear f-ear b-ear-d f-air h-air ch-air p-air s-ure c-ure p-ure h-a-mm-er l-e-tt-er b-u-tt-er d-i-nn-er s-u-mm-er', alien: 'vear zair thure chear mair lurer? jear tair'.replace(/\S+\?/g, '').trim() },
    { id: 'ph.p4a', y: 1, title: 'Phase 4: words ending in two consonants', g: 'nt mp nd lt lk st sk ft nch', w: 't-e-n-t j-u-m-p h-a-n-d b-e-l-t m-i-l-k l-a-m-p p-o-n-d s-a-n-d g-i-f-t w-i-n-d d-e-s-k b-e-n-ch l-u-n-ch t-oa-s-t f-i-s-t h-e-l-p m-i-s-t b-u-m-p t-u-s-k s-o-f-t c-a-m-p', alien: 'lunt delk fimp tosk ganch bilt hesk pund' },
    { id: 'ph.p4b', y: 1, title: 'Phase 4: words starting with two consonants', g: 'fr st sn tr dr cr fl pl sw cl sp br bl gr sk spl', w: 'f-r-o-g s-t-o-p s-n-ai-l t-r-ee s-t-ar d-r-u-m c-r-a-b f-l-a-g p-l-a-n-t s-w-i-m c-l-o-ck s-p-oo-n t-r-ai-n b-r-i-ck d-r-e-ss s-k-u-n-k s-n-a-ck b-l-a-ck g-r-ee-n s-p-l-a-sh s-l-ee-p', alien: 'blap stib frem crint spov trelk plunt snib' },
    { id: 'ph.p5a', y: 1, title: 'Phase 5: ay ou ie ea', g: 'ay ou ie ea', w: 'd-ay p-l-ay h-ay s-t-ay c-l-ay s-p-r-ay c-l-ou-d m-ou-th sh-ou-t r-ou-n-d f-ou-n-d ou-t p-ie t-ie l-ie c-r-ie-d f-r-ie-s s-ea t-ea p-ea-ch l-ea-f b-ea-ch m-ea-t s-ea-l d-r-ea-m', alien: 'vay doud trie zeap glay jound strie keap' },
    { id: 'ph.p5b', y: 1, title: 'Phase 5: oy ir ue aw', g: 'oy ir ue aw', w: 'b-oy t-oy j-oy b-ir-d g-ir-l sh-ir-t f-ir-s-t th-ir-d b-l-ue g-l-ue c-l-ue t-r-ue s-aw p-aw d-r-aw c-l-aw s-t-r-aw y-aw-n p-r-aw-n', alien: 'snoy quirm plawk zue groy birt chawn true?'.replace(/\S+\?/g, '').trim() },
    { id: 'ph.p5c', y: 1, title: 'Phase 5: wh ph ew oe au ey', g: 'wh ph ew oe au ey', w: 'wh-ee-l wh-e-n wh-i-p d-o-l-ph-i-n n-ew c-r-ew b-l-ew ch-ew s-c-r-ew f-l-ew t-oe g-oe-s l-au-n-ch h-au-n-t-ed m-o-n-k-ey d-o-n-k-ey k-ey h-o-n-ey t-ur-k-ey', alien: 'phlen sprew whilt toaf? grew? zoe? haup voey'.replace(/\S+\?/g, '').trim() },
    { id: 'ph.p5d', y: 1, title: 'Phase 5: split digraphs (a-e, i-e, o-e, u-e)', g: 'a_e e_e i_e o_e u_e', w: 'c-a_e-k s-n-a_e-k g-a_e-m p-l-a_e-n g-a_e-t b-i_e-k k-i_e-t f-i_e-v s-l-i_e-d s-m-i_e-l n-i_e-n b-o_e-n h-o_e-m r-o_e-s n-o_e-s c-u_e-b f-l-u_e-t s-t-o_e-n t-u_e-b th-e_e-s', alien: 'blipe strade voke sloze fape glime trobe mune' },
    { id: 'ph.p5e', y: 1, title: 'Phase 5: same sound, different spelling', g: '', w: '', alt: true },
    { id: 'ph.p5f', y: 1, title: 'Phase 5: letters that make different sounds', g: '', w: '', words: 'snow bread thread school chef city gem happy fly sky cry pony baby field window bow crown owl feather push', pic: true },
    { id: 'ph.check', y: 1, title: 'Phonics check practice: real and alien words', g: '', w: '', check: true },
  ];

  // same-sound groups for "which spelling is right?"
  const ALT = {
    ai: ['ai', 'ay', 'a_e'], ee: ['ee', 'ea', 'e_e'], igh: ['igh', 'ie', 'i_e'], oa: ['oa', 'ow', 'o_e', 'oe'], oo: ['oo', 'ue', 'ew', 'u_e'],
    or: ['or', 'aw', 'au'], ur: ['ur', 'ir', 'er'], ow: ['ow', 'ou'], oi: ['oi', 'oy'],
  };
  const ALTW = 'r-ai-n:ai p-l-ay:ai c-a_e-k:ai sh-ee-p:ee b-ea-ch:ee l-igh-t:igh p-ie:igh b-i_e-k:igh b-oa-t:oa s-n-ow:oa b-o_e-n:oa t-oe:oa m-oo-n:oo b-l-ue:oo n-ew:oo f-l-u_e-t:oo f-or-k:or s-aw:or l-au-n-ch:or t-ur-n:ur b-ir-d:ur h-er:ur c-ow:ow c-l-ou-d:ow c-oi-n:oi b-oy:oi g-oa-t:oa d-r-aw:or sh-ir-t:ur t-r-ai-n:ai k-i_e-t:igh h-o_e-m:oa d-ay:ai'.split(' ').map((x) => x.split(':'));

  const HOMO = new Set('see sea tow blew tern beech lite flu two too sore bow sow row mow know nose knows rose rows bee be meat meet tail tale mail male pair pear hair hare fair fare'.split(' '));
  const CHECK_REAL = 'chip shop moon star boat feet rain light coin park fork bird tent jump frog stop snail plant clown? toast cloud shout sea play blue saw chew phone bike smile road'.split(' ').filter((w) => !w.includes('?'));
  const CHECK_REAL2 = 'farmyard sandwich rocket picnic carpet forest seaweed rainbow'.split(' ');
  const CHECK_ALIEN = 'vap jeb chom shan thib zort geeb voat narb foin quirm plawk groit phlen blipe strade voke zued toaf snoy blurst chawn theeg sprew sloze flaim troog keap jound fape spov trelk plunt'.split(' ');
  TT.PHONICS_CHECK = { real: CHECK_REAL.concat(CHECK_REAL2), alien: CHECK_ALIEN };

  const all = [];
  P.forEach((p) => {
    p.segs = p.w ? p.w.split(/\s+/).filter(Boolean) : [];
    p.words = p.words ? p.words.split(' ') : p.segs.map(TT.wordOf);
    p.aliens = p.alien ? p.alien.split(/\s+/).filter(Boolean) : [];
    p.graphemes = p.g ? p.g.split(' ') : [];
    all.push(...p.words);
  });
  const REAL = new Set(all.concat(CHECK_REAL, CHECK_REAL2));
  TT.PHONICS_REAL = REAL;

  const say = (w) => w;
  function distractWords(r, p, w, k) {
    const pool = p.words.filter((x) => x !== w);
    const sameLen = pool.filter((x) => Math.abs(x.length - w.length) <= 1 && (x[0] === w[0] || x.slice(-1) === w.slice(-1)));
    return r.shuffle(sameLen).concat(r.shuffle(pool)).filter((x, i, a) => a.indexOf(x) === i).slice(0, k);
  }

  function genStandard(r, p, ctx) {
    const i = r.int(0, p.words.length - 1), w = p.words[i], seg = p.segs[i], em = EM[w];
    const modes = [];
    if (!ctx.noAudio) modes.push('hear', 'hear', 'build');
    if (em && !ctx.noPic) modes.push('picture', 'picture', 'missing');
    if (p.aliens.length) modes.push('real');
    if (!modes.length) modes.push('hear');
    const mode = r.pick(modes);
    if (mode === 'hear') return Q.mc(r, { prompt: 'Listen. Which word do you hear?', say: `Which word says: ${say(w)}?`, speak: w, correct: w, wrong: distractWords(r, p, w, 3), n: 3, cls: 'words', noReadOpts: true, hint: 'Sound out each word, then blend the sounds together.', explain: `The word is "${w}".` });
    if (mode === 'picture') {
      const others = p.words.filter((x) => x !== w && EM[x] && EM[x] !== em);
      if (others.length < 2) return genStandard(r, Object.assign({}, p, { aliens: [] }), Object.assign({}, ctx, { noAudio: true, noPic: true })) ;
      return Q.mc(r, { prompt: 'Read the word. Which picture matches it?', say: 'Read the word. Which picture matches it?', big: w, bigCls: 'readword', correct: { t: em, a: w }, wrong: r.sample(others, 2).map((x) => ({ t: EM[x], a: x })), n: 3, cls: 'emojiopts', noReadOpts: true, hint: 'Say each sound, then blend them together.', explain: `"${w}" ${em}` });
    }
    if (mode === 'build') {
      const parts = seg.split('-').map((g) => g.replace(/^([aeiou])_e$/, '$1'));
      // split digraphs: show letters instead
      const sp = /_e/.test(seg) ? w.split('') : parts;
      return Q.tiles(r, { prompt: 'Listen. Build the word.', say: `Build the word: ${w}`, speak: w, answer: w, parts: sp, extra: p.graphemes.filter((g) => !g.includes('_')).concat(['s', 'a', 't', 'p', 'i', 'n']), nExtra: 2, vis: em ? `<div class="bigemoji">${em}</div>` : '', hint: `It starts with "${sp[0]}".`, explain: `${w} = ${sp.join(' + ')}` });
    }
    if (mode === 'missing') {
      const gs = seg.split('-'), idx = gs.map((g, j) => (p.graphemes.includes(g) ? j : -1)).filter((j) => j >= 0);
      const j = idx.length ? r.pick(idx) : r.int(0, gs.length - 1), g = gs[j];
      if (g.includes('_')) return genStandard(r, p, Object.assign({}, ctx, { noPic: true }));
      const shown = gs.map((x, k) => (k === j ? '▢' : x.replace(/^([aeiou])_e$/, '$1'))).join('') + (/_e/.test(seg) ? 'e' : '');
      const opts = p.graphemes.filter((x) => x !== g && !x.includes('_')).concat(['a', 'e', 'i', 'o', 'u', 'sh', 'ch', 'ee', 'oa']).filter((x) => x !== g);
      return Q.mc(r, { prompt: 'Which sound is missing?', say: `Which sound is missing from ${w}?`, speak: w, vis: `<div class="bigemoji">${em}</div>`, big: shown.replace(/▢/, '_'), bigCls: 'readword', correct: g, wrong: r.sample([...new Set(opts)], 3), n: 3, cls: 'words', noReadOpts: true, hint: `Say "${w}" slowly. Listen for each sound.`, explain: `${w}: the missing sound is "${g}".` });
    }
    // real or alien
    const real = r.chance(0.5) || !p.aliens.length, word = real ? w : r.pick(p.aliens);
    return realAlien(r, word, real);
  }
  function realAlien(r, word, real) {
    return TT.fixOrder(Q.mc(r, { prompt: 'Is this a real word or an alien word?', say: 'Read the word. Is it a real word, or an alien word?', big: word, bigCls: 'readword' + (real ? '' : ' alien'), correct: real ? 'Real word' : 'Alien word 👽', wrong: [real ? 'Alien word 👽' : 'Real word'], n: 2, sort: 'keep', noReadOpts: true, hint: 'Sound it out and blend it. Does it mean something?', explain: real ? `"${word}" is a real word.` : `"${word}" is an alien word: it does not mean anything.`, optFix: true }));
  }

  function genAlt(r, ctx) {
    const [seg, snd] = r.pick(ALTW), w = TT.wordOf(seg), gs = seg.split('-');
    const j = gs.findIndex((g) => ALT[snd].includes(g));
    const wrong = ALT[snd].filter((g) => g !== gs[j]).map((g) => { const c = gs.slice(); c[j] = g; return TT.wordOf(c.join('-')); }).filter((x) => x !== w && !REAL.has(x) && !HOMO.has(x));
    if (wrong.length < 1) return null;
    const em = EM[w];
    return Q.mc(r, { prompt: em ? 'Which word is spelt correctly?' : 'Listen. Which word is spelt correctly?', say: `Which is the right spelling of: ${w}?`, speak: w, vis: em ? `<div class="bigemoji">${em}</div>` : '', correct: w, wrong, n: 3, cls: 'words', noReadOpts: true, hint: 'They all sound the same. Which one looks right?', explain: `"${w}" is spelt ${w}.` });
  }
  function genPic(r, p) {
    const w = r.pick(p.words), em = EM[w];
    const others = p.words.filter((x) => x !== w && EM[x] !== em);
    return Q.mc(r, { prompt: 'Read the word. Which picture matches it?', say: 'Read the word. Which picture matches it?', big: w, bigCls: 'readword', correct: { t: em, a: w }, wrong: r.sample(others, 2).map((x) => ({ t: EM[x], a: x })), n: 3, cls: 'emojiopts', noReadOpts: true, hint: 'Some letters make a different sound in this word. Try the other sound if it does not make sense.', explain: `"${w}" ${em}` });
  }
  function genCheck(r, ctx) {
    if (!ctx.noAudio && r.chance(0.35)) {
      const w = r.pick(CHECK_REAL.concat(CHECK_REAL2));
      const pool = CHECK_REAL.concat(CHECK_REAL2).filter((x) => x !== w && Math.abs(x.length - w.length) <= 1);
      return Q.mc(r, { prompt: 'Listen. Which word do you hear?', say: `Which word says: ${w}?`, speak: w, correct: w, wrong: r.sample(pool, 2), n: 3, cls: 'words', noReadOpts: true, hint: 'Sound out each word.', explain: `The word is "${w}".` });
    }
    const real = r.chance(0.5), word = real ? r.pick(CHECK_REAL.concat(CHECK_REAL2)) : r.pick(CHECK_ALIEN);
    return realAlien(r, word, real);
  }

  P.forEach((p) => {
    TT.skill({ id: p.id, subj: 'phonics', strand: 'Phonics', y: p.y, title: p.title, gen: (r, ctx) => {
      ctx = ctx || {};
      if (p.alt) return genAlt(r, ctx);
      if (p.pic) return genPic(r, p);
      if (p.check) return genCheck(r, ctx);
      return genStandard(r, p, ctx);
    } });
  });
  // keep the Real word / Alien word buttons in a fixed order
  TT.fixOrder = (q) => { if (q.optFix) q.options.sort((a, b) => (a.t === 'Real word' ? -1 : 1) - (b.t === 'Real word' ? -1 : 1)); return q; };
})();
