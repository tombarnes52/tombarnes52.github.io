/* reasoning.js — verbal and non-verbal reasoning (8+ / 11+ style) */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q, S = TT.S;
  const add = (d) => TT.skill(Object.assign({ subj: 'reasoning' }, d));
  const WR = 'Word reasoning', LN = 'Letters, numbers and codes', NV = 'Shapes and patterns';
  const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const alphaStrip = `<div class="alpha">${AZ.split('').map((c) => `<span>${c}</span>`).join('')}</div>`;

  const CATS = {
    fruit: 'apple banana pear grape plum cherry mango lemon peach melon',
    animal: 'lion tiger horse sheep rabbit zebra camel otter badger goat',
    colour: 'red blue green yellow purple pink brown grey',
    vehicle: 'car bus train bike lorry van tram scooter',
    instrument: 'piano violin drum flute guitar trumpet harp cello',
    furniture: 'chair table sofa bed desk wardrobe stool shelf',
    'body part': 'arm leg knee elbow ankle wrist shoulder nose',
    weather: 'rain snow hail fog sleet wind frost storm',
    tool: 'hammer saw drill spanner chisel screwdriver pliers',
    bird: 'robin eagle owl sparrow parrot swan crow pigeon',
    vegetable: 'carrot potato onion cabbage pea leek turnip parsnip',
  };
  for (const k in CATS) CATS[k] = CATS[k].split(' ');
  const catNames = Object.keys(CATS);

  /* ---------------- word reasoning ---------------- */
  add({ id: 'vr.odd2', strand: WR, y: 2, title: 'Odd one out', gen: (r) => {
    const [c1, c2] = r.sample(catNames, 2), four = r.sample(CATS[c1], 4), odd = r.pick(CATS[c2]);
    return Q.mc(r, { prompt: 'Which word is the odd one out?', correct: odd, wrong: four, n: 5, cls: 'words', hint: 'Four of the words belong to the same group. Which one does not?', explain: `The others all belong to the group "${c1}". "${odd}" does not.` });
  } });
  const SYNSETS = ['happy glad cheerful joyful merry', 'big large huge vast enormous', 'small tiny little minute petite', 'angry cross furious irate livid', 'fast quick rapid swift speedy', 'brave bold fearless daring heroic', 'cold chilly icy frosty freezing', 'tired weary sleepy exhausted drowsy', 'sad unhappy gloomy miserable glum', 'clever bright smart wise brainy', 'shout yell bellow cry roar', 'walk stroll stride march wander'].map((s) => s.split(' '));
  add({ id: 'vr.odd5', strand: WR, y: 5, title: 'Odd one out by meaning', gen: (r) => {
    const [a, b] = r.sample(SYNSETS, 2), four = r.sample(a, 4), odd = r.pick(b);
    return Q.mc(r, { prompt: 'Which word does not belong with the others?', correct: odd, wrong: four, n: 5, cls: 'words', hint: 'Four of the words have a similar meaning.', explain: `${four.join(', ')} mean similar things. "${odd}" does not.` });
  } });
  const COMP = 'sun+flower rain+bow foot+ball butter+fly star+fish cup+board tooth+brush snow+man bed+room play+ground pan+cake tea+pot bath+room fire+work sea+side moon+light hand+bag book+shelf door+bell ear+ring home+work hair+cut birth+day lady+bird pop+corn water+fall wind+mill sand+castle jelly+fish grass+hopper eye+brow head+ache key+board pass+port snow+flake thunder+storm tooth+paste tree+house rail+way life+boat dragon+fly'.split(' ').map((x) => x.split('+'));
  const EXTRA = new Set('dragonfish swordfish lifeline lifetime starboard sunbed seabed bedside playhouse teaspoon bathhouse firehouse handball footbridge sunlight sunshine sunset sunrise rainfall raincoat raindrop football footprint footstep starlight snowball snowfall bedtime playtime teacup teatime bathtub firefly fireman seashell seaweed moonbeam handshake handball bookcase doorway doormat earache homemade haircut daylight daytime popcorn waterproof windmill sandpit jellybean eyelash headband keyhole passage snowman tooth teapot treetop railroad lifetime dragonfly cupcake pancake starfish sunflower butterball bedroom bathroom fireplace seaside bookshelf earring homework birthday ladybird waterfall sandcastle jellyfish grasshopper eyebrow headache keyboard passport snowflake thunderstorm toothpaste treehouse railway lifeboat rainbow cupboard toothbrush playground firework moonlight handbag doorbell'.split(' '));
  COMP.forEach(([a, b]) => EXTRA.add(a + b));
  add({ id: 'vr.compound3', strand: WR, y: 3, title: 'Compound words', gen: (r) => {
    const [a, b] = r.pick(COMP), wrong = [];
    let g = 0;
    while (wrong.length < 3 && g++ < 60) {
      const x = r.chance(0.5) ? a : r.pick(COMP)[0], y = x === a ? r.pick(COMP)[1] : r.chance(0.5) ? b : r.pick(COMP)[1];
      const s = `${x} + ${y}`;
      if (!EXTRA.has(x + y) && !wrong.includes(s) && x + y !== a + b) wrong.push(s);
    }
    return Q.mc(r, { prompt: 'Which pair makes one real word?', correct: `${a} + ${b}`, wrong, n: 4, cls: 'words', hint: 'Say each pair together as one word. Which one is a real word?', explain: `${a} + ${b} = ${a + b}` });
  } });
  const ANA = [['Hot', 'cold', 'up', 'down', 3], ['Puppy', 'dog', 'kitten', 'cat', 3], ['Bird', 'nest', 'bee', 'hive', 3], ['Glove', 'hand', 'sock', 'foot', 3], ['Day', 'night', 'summer', 'winter', 3], ['Teacher', 'school', 'doctor', 'hospital', 3], ['Pen', 'write', 'knife', 'cut', 3], ['Ear', 'hear', 'eye', 'see', 3], ['Finger', 'hand', 'toe', 'foot', 3], ['Monday', 'Tuesday', 'March', 'April', 3], ['Cow', 'moo', 'duck', 'quack', 3], ['Fish', 'swim', 'bird', 'fly', 3], ['Big', 'bigger', 'small', 'smaller', 3], ['Lamb', 'sheep', 'calf', 'cow', 4], ['Paris', 'France', 'Rome', 'Italy', 4], ['One', 'first', 'three', 'third', 4], ['Wool', 'sheep', 'milk', 'cow', 4], ['Painter', 'brush', 'writer', 'pen', 4], ['Flock', 'sheep', 'swarm', 'bees', 5], ['Author', 'book', 'composer', 'music', 5], ['Cub', 'bear', 'joey', 'kangaroo', 5], ['Shoal', 'fish', 'pack', 'wolves', 5], ['Ancient', 'modern', 'shallow', 'deep', 5], ['Cautious', 'careful', 'rapid', 'fast', 5]].concat(TT.MORE.ANA);
  const anaGen = (maxY) => (r) => {
    const list = ANA.filter((x) => x[4] <= maxY), [a, b, c, d] = r.pick(list);
    const pool = [...new Set(ANA.map((x) => x[3]).concat(ANA.map((x) => x[1])))].filter((x) => x !== d && x !== b);
    return Q.mc(r, { prompt: `${a} is to ${b} as ${c} is to...?`, correct: d, wrong: r.sample(pool, 3), n: 4, cls: 'words', hint: `How are "${a.toLowerCase()}" and "${b}" linked? Use the same link with "${c.toLowerCase()}".`, explain: `${a} is to ${b} as ${c} is to ${d}.` });
  };
  add({ id: 'vr.analogy3', strand: WR, y: 3, title: 'Word links (analogies)', gen: anaGen(3) });
  add({ id: 'vr.order3', strand: WR, y: 3, title: 'Alphabetical order', gen: (r) => {
    const c = r.pick(catNames), ws = r.sample(CATS[c], 4), sorted = ws.slice().sort();
    const k = r.int(1, 3), ask = ['first', 'second', 'third', 'last'][k];
    return Q.mc(r, { prompt: `Put these words in alphabetical order. Which word comes ${ask}?`, sub: ws.join(', '), correct: sorted[k], wrong: ws.filter((x) => x !== sorted[k]), n: 4, cls: 'words', hint: 'Look at the first letter of each word. If two start the same, look at the second letter.', explain: `In order: ${sorted.join(', ')}.` });
  } });
  const NAMES = ['Ali', 'Bea', 'Cal', 'Dee', 'Eli', 'Fay', 'Gus', 'Hana'];
  const logicGen = (n) => (r) => {
    const people = r.sample(NAMES, n), order = people.slice(); // order[0] tallest
    const [adj, more, less] = r.pick([['tallest', 'taller', 'shorter'], ['oldest', 'older', 'younger'], ['fastest', 'faster', 'slower']]);
    const facts = [];
    for (let i = 0; i < n - 1; i++) facts.push(r.chance(0.5) ? `${order[i]} is ${more} than ${order[i + 1]}.` : `${order[i + 1]} is ${less} than ${order[i]}.`);
    const askFirst = r.chance(0.5);
    const opp = { tallest: 'shortest', oldest: 'youngest', fastest: 'slowest' }[adj];
    const ans = askFirst ? order[0] : order[n - 1];
    return Q.mc(r, { prompt: `Who is the ${askFirst ? adj : opp}?`, sub: r.shuffle(facts).join(' '), correct: ans, wrong: people.filter((p) => p !== ans), n: Math.min(4, n), cls: 'words', hint: 'Write the names in a line, from most to least.', explain: `In order: ${order.join(', ')}.` });
  };
  add({ id: 'vr.logic3', strand: WR, y: 3, title: 'Logic puzzles', gen: logicGen(3) });
  add({ id: 'vr.analogy4', strand: WR, y: 4, title: 'Harder word links', gen: anaGen(4) });
  const HIDDEN = [['We must open the gate.', 'stop'], ['The crow nested high.', 'crown'], ['Put the cup on the shelf.', 'upon'], ['I saw Pete arrive.', 'tear'], ['Has Sam ever won?', 'same'], ['The bear thought hard.', 'earth'], ['The film ended late.', 'mend'], ['Will you go at once?', 'goat'], ['I hope nobody saw.', 'open'], ['The car toy is red.', 'cart'], ['Lift the arm up.', 'hear'], ['Our dog swims well.', 'dogs']].concat(TT.MORE.HIDDEN);
  add({ id: 'vr.hidden4', strand: WR, y: 4, title: 'Hidden words', gen: (r) => {
    const [s, w] = r.pick(HIDDEN), joined = s.toLowerCase().replace(/[^a-z]/g, '');
    const wrong = HIDDEN.map((x) => x[1]).concat(['ship', 'lamb', 'frog', 'kite', 'nest', 'bird', 'rope', 'song']).filter((x) => !joined.includes(x));
    return Q.mc(r, { prompt: 'A word is hidden across the end of one word and the start of the next. Which word is it?', sub: s, correct: w, wrong: r.sample(wrong, 3), n: 4, cls: 'words', hint: 'Run your finger along the letters, ignoring the spaces.', explain: `"${w}" is hidden in the sentence.` });
  } });
  const SMALL = 'cat bat hat mat rat sat pat can man pan fan van cap map tap nap pen hen ten men bed red led net pet wet jet pin tin bin fin win sit bit hit kit pit dog log fog hog box fox cot dot hot pot top mop hop cup pup bus sun run fun gun bun cut hut nut rug mug hug bug jug arm ear eye egg ant owl oak elk ink'.split(' ');
  const WORDSET = new Set(SMALL.concat(...Object.values(CATS), COMP.flat(), 'ape bag beg big bog bud dig dug fat fit gap gas gum had has hum jam jar job jog kid lap lid lip lot mad mud nod not now nut odd off oil one our out owe own pad pal pig pop rag ram rap rid rip rob rod rot row rub sad saw sea see set sew she shy sip six sky sob son spy sty tag tan tar tea tie tip toe ton too toy try tub tug two use wag war was wax way web who why wig won yak yam yes yet you zap zip zoo able also area army aunt baby back ball band bank barn bath bean bear bell belt bend best bike bird bite blue boat body bone book boot bowl bulb burn cake call calm camp card care cart case cave chin chip city clap clay club coat code coin cold comb cook cool corn cost crab crew crop crow dart dash date dawn deep deer desk dime dish dive door down drag draw drop drum duck dust each earn east easy edge face fact fail fair fall farm fast fear feed feel fern file fill film find fire fish fist five flag flap flat flea flip flow foam fold food fool foot fork form fort four frog fuel full game gate gift girl give glad glow glue goal goat gold golf good gown grab gram grin grip grow gull hair half hall hand harm hate have head heal heap hear heat heel help herb here hero hide high hill hint hive hold hole home hood hook hoop hope horn hose hour huge hunt hurt idea iron jail jump keen keep kick kind king kiss kite knee knit knot lake lamb lamp land lane last late lead leaf leak lean left lend lens life lift like lime line lion list live load loaf lock long look loop lose loud love luck lung made mail main make male many mark mask mast meal mean meat melt menu mild milk mind mine mint miss mist mole moon more moss most move much nail name near neck need nest news next nice nine nose note oven pack page pain pair palm park part pass past path peak pear peel pest pick pile pine pink pipe plan play plot plug plum poem pole pond pony pool poor port post pour pull pump pure push race rain ramp rare rest rice rich ride ring rise road roar rock roll roof room root rope rose rush safe sail salt sand save seal seat seed sell send ship shoe shop shot show sick side sign silk sing sink size skin skip slip slow snap snow soap sock soft soil song soon sort soup spot star stay stem step stir stop suit swan swap swim tail take talk tall tank tape task team tear tell tent test text than that them then they thin tick tide tile time tiny tire toad told tone tool town tram tree trip true tube tune turn twin vase vest view vine wait wake walk wall want warm wash wave weak wear week well west wide wife wild will wind wine wing wire wise wish wolf wood wool word work worm yard yarn year yell zero zone'.split(' ')));
  TT.WORDSET = WORDSET;
  add({ id: 'vr.missing3', strand: WR, y: 3, title: 'Missing letters', gen: (r) => {
    const w1s = SMALL.filter((w) => w.length === 3);
    for (let g = 0; g < 40; g++) {
      const a = r.pick(w1s), L = a[2];
      const bs = [...WORDSET].filter((w) => w.length === 3 && w[0] === L && w !== a);
      if (!bs.length) continue;
      const b = r.pick(bs), p1 = a.slice(0, 2), s2 = b.slice(1);
      const works = AZ.toLowerCase().split('').filter((x) => WORDSET.has(p1 + x) && WORDSET.has(x + s2));
      if (works.length !== 1) continue;
      const wrong = r.sample(AZ.toLowerCase().split('').filter((x) => x !== L && !(WORDSET.has(p1 + x) && WORDSET.has(x + s2))), 3);
      return Q.mc(r, { prompt: 'Which letter finishes the first word and starts the second?', big: `${p1} [ ? ]   [ ? ] ${s2}`, say: 'Which one letter finishes the first word and starts the second word?', correct: L, wrong, n: 4, cls: 'words', hint: 'Try each letter in both gaps. It must make two real words.', explain: `${a} and ${b}` });
    }
    return null;
  } });
  const MOVE = [['hear', 'tan', 'h', 'ear', 'than'], ['plant', 'pan', 'l', 'pant', 'plan'], ['stray', 'ear', 's', 'tray', 'ears'], ['chair', 'hat', 'c', 'hair', 'chat'], ['brush', 'rim', 'b', 'rush', 'brim'], ['clamp', 'cot', 'l', 'camp', 'clot'], ['snail', 'fat', 's', 'nail', 'fast'], ['bread', 'fog', 'r', 'bead', 'frog'], ['coast', 'pin', 'a', 'cost', 'pain'], ['spine', 'cat', 's', 'pine', 'cast']].concat(TT.MORE.MOVE);
  add({ id: 'vr.move5', strand: WR, y: 5, title: 'Moving a letter', gen: (r) => {
    const [a, b, L, a2, b2] = r.pick(MOVE);
    return Q.mc(r, { prompt: 'Move one letter from the first word to the second word to make two new words. Which letter moves?', big: `${a.toUpperCase()}    ${b.toUpperCase()}`, correct: L.toUpperCase(), wrong: [...new Set(a.split('').filter((x) => x !== L))].map((x) => x.toUpperCase()), n: 4, cls: 'words', hint: 'Take each letter out of the first word. Is what is left still a word?', explain: `${a} → ${a2}, ${b} → ${b2}` });
  } });
  const CLOSE = ['happy glad', 'big large', 'quick fast', 'begin start', 'shut close', 'angry cross', 'tired weary', 'brave bold', 'hide conceal', 'calm tranquil', 'empty vacant', 'weak feeble', 'rich wealthy', 'shy timid', 'old ancient', 'strange odd', 'fix repair', 'choose select', 'buy purchase', 'end finish'].map((x) => x.split(' ')).concat(TT.MORE.CLOSE);
  add({ id: 'vr.closest5', strand: WR, y: 5, title: 'Closest in meaning', gen: (r) => {
    const [t, x, y] = r.sample(CLOSE, 3), nr = (p, q) => p.some((m) => q.some((n) => TT.nearWords(m, n)));
    if (nr(t, x) || nr(t, y) || nr(x, y)) return null;
    const g1 = r.shuffle([t[0], x[0], y[1]]), g2 = r.shuffle([t[1], r.pick(CLOSE.filter((p) => ![t, x, y].some((q) => nr(p, q))))[0], r.pick(CLOSE.filter((p) => ![t, x, y].some((q) => nr(p, q))))[1]]);
    const pairs = []; g1.forEach((a) => g2.forEach((b) => pairs.push(`${a} – ${b}`)));
    const correct = `${t[0]} – ${t[1]}`;
    const ok = (s) => { const [a, b] = s.split(' – '); return CLOSE.some((p) => (p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)); };
    return Q.mc(r, { prompt: 'Find two words, one from each group, that are closest in meaning.', sub: `(${g1.join(', ')})   (${g2.join(', ')})`, correct, wrong: pairs.filter((p) => p !== correct && !ok(p)), n: 4, cls: 'words', hint: 'Take each word in the first group and look for a word that means the same in the second group.', explain: `"${t[0]}" and "${t[1]}" mean nearly the same.` });
  } });

  /* ---------------- letters, numbers and codes ---------------- */
  add({ id: 'vr.alpha3', strand: LN, y: 3, title: 'Alphabet positions and letter patterns', gen: (r) => {
    if (r.chance(0.5)) { const i = r.int(0, 20), k = r.int(2, 5), after = r.chance(0.6) || i - k < 0, j = after ? i + k : i - k; if (j < 0 || j > 25) return null; return Q.mc(r, { prompt: `Which letter is ${k} places ${after ? 'after' : 'before'} ${AZ[i]} in the alphabet?`, vis: alphaStrip, correct: AZ[j], wrong: [AZ[j + 1], AZ[j - 1], AZ[after ? i + k - 2 : i - k + 2]].filter(Boolean), n: 4, cls: 'words', hint: 'Use the alphabet line and count along.', explain: `${AZ[i]} → ${AZ[j]}` }); }
    const st = r.int(1, 3), s0 = r.int(0, 25 - st * 4), seq = [0, 1, 2, 3].map((i) => AZ[s0 + i * st]), ans = AZ[s0 + 4 * st];
    return Q.mc(r, { prompt: 'Which letter comes next?', big: seq.join('  ') + '  ?', vis: alphaStrip, correct: ans, wrong: [AZ[s0 + 4 * st + 1], AZ[s0 + 4 * st - 1], AZ[s0 + 3 * st + 2] || 'Z'].filter((x) => x && x !== ans), n: 4, cls: 'words', hint: 'How many letters does it jump each time?', explain: `It goes up ${st} letter${st > 1 ? 's' : ''} each time: ${ans}.` });
  } });
  add({ id: 'vr.numseq3', strand: LN, y: 3, title: 'Number sequences', gen: (r) => {
    const st = r.int(2, 9), s0 = r.int(1, 30), up = r.chance(0.7), seq = [0, 1, 2, 3, 4].map((i) => (up ? s0 + i * st : s0 + 50 - i * st));
    return Q.num({ prompt: `What comes next? ${seq.slice(0, 4).join(', ')}, ?`, big: seq.slice(0, 4).join(', ') + ', ?', answer: seq[4], hint: 'Find the difference between each number.', explain: `${up ? 'Add' : 'Take away'} ${st} each time: ${seq[4]}.` });
  } });
  add({ id: 'vr.numseq4', strand: LN, y: 4, title: 'Harder number sequences', gen: (r) => {
    const k = r.int(0, 4);
    let seq, why;
    if (k === 0) { const m = r.int(2, 3), s0 = r.int(1, 5); seq = [0, 1, 2, 3, 4].map((i) => s0 * Math.pow(m, i)); why = `multiply by ${m}`; }
    else if (k === 1) { const a = r.int(1, 4), d = r.int(1, 3); let v = r.int(1, 10); seq = [v]; for (let i = 1; i < 5; i++) { v += a + d * (i - 1); seq.push(v); } why = `the gap grows by ${d} each time`; }
    else if (k === 2) { const s0 = r.int(1, 6); seq = [0, 1, 2, 3, 4].map((i) => (s0 + i) * (s0 + i)); why = 'square numbers'; }
    else if (k === 3) { const a = r.int(2, 6), b = r.int(1, 4), s0 = r.int(5, 20); seq = [s0]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b)); why = `add ${a}, take away ${b}, and so on`; }
    else { let x = r.int(1, 3), y = r.int(1, 4); seq = [x, y]; for (let i = 2; i < 5; i++) seq.push(seq[i - 1] + seq[i - 2]); why = 'add the two numbers before'; }
    return Q.num({ prompt: `What comes next? ${seq.slice(0, 4).join(', ')}, ?`, big: seq.slice(0, 4).join(', ') + ', ?', answer: seq[4], neg: seq[4] < 0, hint: 'Look at the gaps between numbers. Do they change? Is it multiplying?', explain: `Rule: ${why}. Answer ${seq[4]}.` });
  } });
  const shift = (w, k) => w.split('').map((c) => AZ[(AZ.indexOf(c) + k + 26) % 26]).join('');
  const CODEW = 'CAT DOG SUN HAT PIG MAP BUS FISH STAR TREE BOOK FROG MILK RAIN SHIP KITE LAMP DESK'.split(' ');
  add({ id: 'vr.code4', strand: LN, y: 4, title: 'Letter codes', gen: (r) => {
    const k = r.pick([1, 2, 3, -1, -2]), [a, b] = r.sample(CODEW, 2), ca = shift(a, k), cb = shift(b, k);
    if (r.chance(0.5)) return Q.mc(r, { prompt: `If ${a} is written as ${ca}, how is ${b} written?`, vis: alphaStrip, correct: cb, wrong: [shift(b, k + 1), shift(b, k - 1), shift(b, -k), shift(b, k + 2)].filter((x) => x !== cb && x !== b), n: 4, cls: 'words', hint: `Compare each letter of ${a} with ${ca}. How many places does it move?`, explain: `Each letter moves ${Math.abs(k)} place${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'forward' : 'back'}: ${b} → ${cb}.` });
    return Q.mc(r, { prompt: `If ${a} is written as ${ca}, what does ${cb} mean?`, vis: alphaStrip, correct: b, wrong: [shift(cb, -k + 1), shift(cb, -k - 1), shift(cb, k), shift(cb, -k + 2)].filter((x) => x !== b && x !== cb), n: 4, cls: 'words', hint: 'Work backwards: move each letter the opposite way.', explain: `${cb} decodes to ${b}.` });
  } });
  add({ id: 'vr.numcode5', strand: LN, y: 5, title: 'Letters as numbers', gen: (r) => {
    const w = r.pick(CODEW), vals = w.split('').map((c) => AZ.indexOf(c) + 1);
    if (r.chance(0.5)) return Q.num({ prompt: `If A = 1, B = 2, C = 3 and so on, what do the letters of ${w} add up to?`, vis: alphaStrip, answer: vals.reduce((a, b) => a + b, 0), hint: 'Find the number for each letter, then add them.', explain: `${vals.join(' + ')} = ${vals.reduce((a, b) => a + b, 0)}` });
    const code = vals.join('-'), others = r.sample(CODEW.filter((x) => x !== w && x.length === w.length), 3);
    return Q.mc(r, { prompt: `If A = 1, B = 2, C = 3 and so on, which word is ${code}?`, vis: alphaStrip, correct: w, wrong: others.length >= 2 ? others : [shift(w, 1), shift(w, -1), w.split('').reverse().join('')], n: 4, cls: 'words', hint: 'Turn each number into a letter.', explain: `${code} = ${w}` });
  } });
  add({ id: 'vr.pairs5', strand: LN, y: 5, title: 'Letter pair sequences', gen: (r) => {
    const s1 = r.int(1, 3), s2 = r.int(1, 3) * r.sign(), a0 = r.int(0, 8), b0 = r.int(8, 16);
    const pairs = [0, 1, 2, 3, 4].map((i) => (AZ[a0 + i * s1] || '') + (AZ[b0 + i * s2] || ''));
    if (pairs.some((p) => p.length !== 2)) return null;
    const ans = pairs[4];
    const wrong = [(AZ[a0 + 4 * s1 + 1] || 'Z') + AZ[b0 + 4 * s2], AZ[a0 + 4 * s1] + (AZ[b0 + 4 * s2 + 1] || 'A'), AZ[a0 + 3 * s1] + AZ[b0 + 4 * s2]].filter((x) => x !== ans);
    return Q.mc(r, { prompt: 'Which pair of letters comes next?', big: pairs.slice(0, 4).join('  ') + '  ?', vis: alphaStrip, correct: ans, wrong, n: 4, cls: 'words', hint: 'Look at the first letters on their own, then the second letters on their own.', explain: `First letters move ${s1}, second letters move ${s2 > 0 ? '+' : ''}${s2}: ${ans}` });
  } });
  add({ id: 'vr.equation5', strand: LN, y: 5, title: 'Letter sums', gen: (r) => {
    const letters = ['A', 'B', 'C', 'D', 'E'], vals = r.sample([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 20], 5).sort((a, b) => a - b);
    const map = Object.fromEntries(letters.map((l, i) => [l, vals[i]]));
    for (let g = 0; g < 60; g++) {
      const [x, y, z] = r.sample(letters, 3), op = r.int(0, 2);
      const v = op === 0 ? map[x] + map[y] - map[z] : op === 1 ? map[x] * map[y] - map[z] : map[x] * map[y] / map[z];
      const hit = letters.find((l) => map[l] === v);
      if (!hit) continue;
      const expr = op === 0 ? `${x} + ${y} − ${z}` : op === 1 ? `${x} × ${y} − ${z}` : `${x} × ${y} ÷ ${z}`;
      return Q.mc(r, { prompt: `A = ${map.A}, B = ${map.B}, C = ${map.C}, D = ${map.D}, E = ${map.E}. What is ${expr}? Give your answer as a letter.`, correct: hit, wrong: letters.filter((l) => l !== hit), n: 5, sort: 'keep', cls: 'words', hint: 'Swap each letter for its number, work it out, then find which letter has that number.', explain: `${expr} = ${v} = ${hit}` });
    }
    return null;
  } });

  /* ---------------- shapes and patterns (non-verbal) ---------------- */
  const SHAPES = {
    flag: '<rect x="22" y="12" width="6" height="56"/><polygon points="28,12 60,22 28,34"/>',
    L: '<polygon points="22,12 36,12 36,52 62,52 62,66 22,66"/>',
    F: '<polygon points="22,12 60,12 60,24 34,24 34,36 52,36 52,48 34,48 34,68 22,68"/>',
    P: '<polygon points="24,12 54,12 54,42 36,42 36,68 24,68"/><rect x="36" y="22" width="8" height="10" class="hole"/>',
    boot: '<polygon points="26,10 40,10 40,48 62,48 62,66 26,66"/><circle cx="33" cy="20" r="4" class="hole"/>',
  };
  const FILLS = { white: 'var(--card)', black: 'var(--ink)', grey: 'var(--muted2)' };
  const fig = (f) => {
    const rr = (((f.rot || 0) % 360) + 360) % 360;
    const tr = `rotate(${rr} 40 40)${f.mir ? ' translate(80 0) scale(-1 1)' : ''}`;
    let dots = '';
    for (let i = 0; i < (f.dots || 0); i++) dots += `<circle cx="${12 + (i % 3) * 8}" cy="${74 - Math.floor(i / 3) * 8}" r="3" style="fill:var(--coral)"/>`;
    return `<svg class="nvr" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><g transform="${tr}" style="fill:${FILLS[f.fill || 'white']};stroke:var(--ink);stroke-width:2.5;stroke-linejoin:round">${SHAPES[f.s]}</g>${dots}</svg>`;
  };
  const key = (f) => [f.s, (((f.rot || 0) % 360) + 360) % 360, !!f.mir, f.fill || 'white', f.dots || 0].join('|');
  const opt = (f) => ({ h: fig(f), t: key(f) });
  const row = (figs, q) => `<div class="nvrrow">${figs.map(fig).join('')}${q ? '<div class="nvrq">?</div>' : ''}</div>`;
  const shapeKeys = Object.keys(SHAPES);

  add({ id: 'nvr.seq3', strand: NV, y: 3, title: 'Shape sequences', gen: (r) => {
    const s = r.pick(shapeKeys), k = r.int(0, 2);
    let seq, next, wrong;
    if (k === 0) { const step = r.pick([90, -90, 45]), r0 = r.int(0, 3) * 90; seq = [0, 1, 2, 3].map((i) => ({ s, rot: r0 + i * step })); next = { s, rot: r0 + 4 * step }; wrong = [{ s, rot: r0 + 3 * step }, { s, rot: r0 + 5 * step }, { s, rot: r0 + 4 * step, mir: true }, { s, rot: r0 + 4 * step + 180 }]; }
    else if (k === 1) { const d0 = r.int(0, 1); seq = [0, 1, 2, 3].map((i) => ({ s, dots: d0 + i })); next = { s, dots: d0 + 4 }; wrong = [{ s, dots: d0 + 3 }, { s, dots: d0 + 5 }, { s, dots: d0 + 4, fill: 'black' }]; }
    else { const fills = r.chance(0.5) ? ['white', 'black'] : ['white', 'grey', 'black']; seq = [0, 1, 2, 3].map((i) => ({ s, fill: fills[i % fills.length], rot: i * 90 })); next = { s, fill: fills[4 % fills.length], rot: 360 }; wrong = [{ s, fill: fills[3 % fills.length], rot: 0 }, { s, fill: fills[4 % fills.length], rot: 90 }, { s, fill: fills[4 % fills.length], rot: 0, mir: true }, { s, fill: fills[(4 + 1) % fills.length], rot: 0 }]; }
    return Q.mc(r, { prompt: 'Which shape comes next in the pattern?', vis: row(seq, true), correct: opt(next), wrong: wrong.map(opt), n: 4, cls: 'nvropts', hint: 'Look at what changes each time: does it turn, get more dots, or change colour?', explain: 'Follow the change from one picture to the next.' });
  } });
  add({ id: 'nvr.odd3', strand: NV, y: 3, title: 'Odd shape out', gen: (r) => {
    const s = r.pick(shapeKeys), k = r.int(0, 1), fill = r.pick(['white', 'grey']);
    const rots = r.sample([0, 45, 90, 135, 180, 225, 270, 315], 5);
    const same = rots.slice(0, 4).map((rot) => ({ s, rot, fill }));
    const odd = k === 0 ? { s, rot: rots[4], fill, mir: true } : { s, rot: rots[4], fill: fill === 'white' ? 'black' : 'white' };
    return Q.mc(r, { prompt: 'Which shape is the odd one out?', correct: opt(odd), wrong: same.map(opt), n: 5, cls: 'nvropts', hint: k === 0 ? 'Four of them are the same shape turned round. One has been flipped over.' : 'Look at the colour of each shape.', explain: k === 0 ? 'The odd one out is a mirror image: you cannot turn the others to make it.' : 'The odd one out is a different colour.' });
  } });
  add({ id: 'nvr.reflect4', strand: NV, y: 4, title: 'Reflections', gen: (r) => {
    const s = r.pick(shapeKeys), rot = r.int(0, 3) * 90, f = { s, rot, fill: r.pick(['white', 'grey']) };
    const mirrored = { s: f.s, rot: -rot, mir: true, fill: f.fill };
    const vis = `<div class="nvrrow">${fig(f)}<div class="mirror"></div><div class="nvrq">?</div></div>`;
    return Q.mc(r, { prompt: 'Which picture shows the shape reflected in the mirror line?', vis, correct: opt(mirrored), wrong: [f, { s, rot: rot + 180, fill: f.fill }, { s, rot: -rot + 180, mir: true, fill: f.fill }, { s, rot: rot + 90, fill: f.fill }].map(opt), n: 4, cls: 'nvropts', hint: 'In a reflection, things on the left move to the right, like in a mirror. Nothing turns upside down.', explain: 'The reflection is the same shape flipped across the line.' });
  } });
  add({ id: 'nvr.rotate4', strand: NV, y: 4, title: 'Rotations', gen: (r) => {
    const s = r.pick(shapeKeys), f = { s, rot: 0 }, rr = r.pick([90, 180, 270]);
    return Q.mc(r, { prompt: 'Which shape is the same as this one, just turned round?', vis: `<div class="nvrrow">${fig(f)}</div>`, correct: opt({ s, rot: rr }), wrong: [{ s, rot: rr, mir: true }, { s, rot: (rr + 90) % 360, mir: true }, { s, rot: 0, mir: true }].map(opt), n: 4, cls: 'nvropts', hint: 'Imagine turning the shape. Three of the options are flipped over, and turning can never make a flipped shape.', explain: `It is the shape turned ${rr}°.` });
  } });
  add({ id: 'nvr.matrix5', strand: NV, y: 5, title: 'Shape analogies', gen: (r) => {
    const [s1, s2] = r.sample(shapeKeys, 2), k = r.int(0, 3);
    const T = [(f) => ({ ...f, rot: (f.rot || 0) + 90 }), (f) => ({ ...f, mir: !f.mir }), (f) => ({ ...f, fill: f.fill === 'black' ? 'white' : 'black' }), (f) => ({ ...f, dots: (f.dots || 0) + 2 })][k];
    const A = { s: s1, rot: r.int(0, 3) * 90, fill: 'white' }, C = { s: s2, rot: r.int(0, 3) * 90, fill: 'white' };
    const B = T(A), D = T(C);
    const others = [(f) => ({ ...f, rot: (f.rot || 0) + 90 }), (f) => ({ ...f, mir: !f.mir }), (f) => ({ ...f, fill: f.fill === 'black' ? 'white' : 'black' }), (f) => ({ ...f, dots: (f.dots || 0) + 2 }), (f) => ({ ...f, rot: (f.rot || 0) + 180 })].filter((_, i) => i !== k).map((t) => t(C));
    const vis = `<div class="matrix"><div>${fig(A)}<span>→</span>${fig(B)}</div><div>${fig(C)}<span>→</span><div class="nvrq">?</div></div></div>`;
    return Q.mc(r, { prompt: 'The first shape changes into the second. Which shape does the third change into, in the same way?', vis, correct: opt(D), wrong: others.map(opt).filter((o) => o.t !== key(D)), n: 4, cls: 'nvropts', hint: 'Work out exactly what happened to the first shape: did it turn, flip, change colour or get dots?', explain: ['It turns 90° clockwise.', 'It is flipped (reflected).', 'It changes colour.', 'Two dots are added.'][k] });
  } });
  TT.nvrFig = fig;
})();
