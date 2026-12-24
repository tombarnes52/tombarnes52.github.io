/* grammar.js — grammar and punctuation, Year 1 to Year 6 */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, Q = TT.Q;
  const add = (d) => TT.skill(Object.assign({ subj: 'grammar' }, d));

  const NOUN = ['dog', 'cat', 'girl', 'boy', 'teacher', 'horse', 'bird', 'farmer', 'baby', 'robot', 'dragon', 'king', 'queen', 'monkey', 'rabbit', 'pirate', 'chef', 'giant', 'mouse', 'puppy'];
  const ADJ = ['happy', 'tiny', 'huge', 'noisy', 'sleepy', 'clever', 'brave', 'fluffy', 'old', 'muddy', 'hungry', 'grumpy', 'kind', 'silly', 'shy', 'little'];
  const VERB = ['ran', 'jumped', 'slept', 'sat', 'hid', 'danced', 'played', 'waited', 'swam', 'sang', 'laughed', 'shouted'];
  const PLACE = ['in the garden', 'under the bed', 'by the river', 'on the hill', 'in the kitchen', 'near the school', 'at the park', 'behind the shed', 'in the woods', 'on the beach'];
  const ADV = ['quickly', 'slowly', 'quietly', 'loudly', 'happily', 'sadly', 'carefully', 'bravely', 'suddenly', 'gently'];
  const NAMES = ['Sam', 'Amira', 'Leo', 'Maya', 'Jack', 'Zoe', 'Ollie', 'Ruby', 'Arjun', 'Freya'];
  const TOWNS = ['London', 'Leeds', 'Cardiff', 'Paris', 'Bristol', 'Manchester', 'York', 'Glasgow'];
  const DAYS = ['Monday', 'Tuesday', 'Friday', 'Saturday', 'Sunday'];
  const mc = (r, o) => Q.mc(r, Object.assign({ cls: 'sentences', noReadOpts: false }, o));
  const sentence = (r) => `The ${r.pick(ADJ)} ${r.pick(NOUN)} ${r.pick(VERB)} ${r.pick(PLACE)}`;

  /* ---------- Year 1 ---------- */
  const PU = 'Punctuation', WS = 'Words and sentences';
  add({ id: 'g.y1.caps', strand: PU, y: 1, title: 'Capital letters and full stops', gen: (r) => {
    const s = sentence(r), low = s[0].toLowerCase() + s.slice(1);
    return mc(r, { prompt: 'Which sentence is written correctly?', correct: s + '.', wrong: [low + '.', s, low], n: 3, hint: 'A sentence starts with a capital letter and ends with a full stop.', explain: `"${s}." starts with a capital letter and ends with a full stop.` });
  } });
  add({ id: 'g.y1.names', strand: PU, y: 1, title: 'Capital letters for names and I', gen: (r) => {
    const n = r.pick(NAMES), t = r.pick(TOWNS), d = r.pick(DAYS);
    const k = r.int(0, 1);
    const good = k ? `On ${d}, ${n} and I went to ${t}.` : `${n} and I went to ${t} on ${d}.`;
    const lc = (x) => x.toLowerCase();
    const w1 = good.replace(n, lc(n)), w2 = good.replace(t, lc(t)), w3 = good.replace(' I ', ' i '), w4 = good.replace(d, lc(d));
    return mc(r, { prompt: 'Which sentence uses capital letters correctly?', correct: good, wrong: [w1, w2, w3, w4], n: 3, hint: 'Names of people, places and days start with a capital letter. So does "I".', explain: good });
  } });
  const ENDS = [['Where is my hat', '?'], ['Can we go to the park', '?'], ['What time is it', '?'], ['Do you like pizza', '?'], ['Is it raining', '?'], ['Who ate my cake', '?'], ['Why is the sky blue', '?'], ['How old are you', '?'], ['Watch out', '!'], ['What a huge cake', '!'], ['Help me', '!'], ['Ouch, that hurt', '!'], ['How amazing that is', '!'], ['I like my bike', '.'], ['The cat is asleep', '.'], ['We went to the beach', '.'], ['My brother is seven', '.'], ['The bus was late', '.'], ['It is my turn', '.'], ['The stars are out tonight', '.']].concat(TT.MORE.ENDS);
  add({ id: 'g.y1.endmark', strand: PU, y: 1, title: 'Full stops, question marks and exclamation marks', gen: (r) => {
    const [s, e] = r.pick(ENDS);
    return Q.mc(r, { prompt: 'Which mark should go at the end?', big: s + ' ▢', say: s + '. Which mark should go at the end?', correct: e, wrong: ['.', '?', '!'], n: 3, sort: 'keep', cls: 'marks', hint: 'A question asks something (?). An exclamation shows strong feeling (!). Otherwise use a full stop (.).', explain: `${s}${e}` });
  } });
  const PAIRS = [['I like cats', 'I like dogs'], ['We went to the beach', 'we built a sandcastle'], ['Mum made a cake', 'we ate it all'], ['The sun came out', 'the snow melted'], ['I fed the fish', 'I fed the cat'], ['Dad sang a song', 'we all danced'], ['The bell rang', 'we went inside'], ['Zoe found a shell', 'she put it in her bag']].concat(TT.MORE.PAIRS);
  add({ id: 'g.y1.and', strand: WS, y: 1, title: 'Joining sentences with and', gen: (r) => {
    const [a, b] = r.pick(PAIRS), b2 = b[0].toLowerCase() + b.slice(1);
    return mc(r, { prompt: `Join these with "and": ${a}. ${b[0].toUpperCase() + b.slice(1)}.`, correct: `${a} and ${b2}.`, wrong: [`${a}. and ${b2}.`, `${a} and. ${b2}`, `${a} and ${b2}`, `${a}, ${b2} and.`], n: 3, hint: 'Take away the first full stop, put "and" in the middle, and keep one full stop at the end.', explain: `${a} and ${b2}.` });
  } });

  /* ---------- Year 2 ---------- */
  function classQ(r, classes, hint) {
    const adj = r.pick(ADJ), noun = r.pick(NOUN), verb = r.pick(VERB), adv = r.pick(ADV), place = r.pick(PLACE);
    const useAdv = classes.includes('adverb') || r.chance(0.3);
    const s = `The ${adj} ${noun} ${verb}${useAdv ? ' ' + adv : ''} ${place}.`;
    const ask = r.pick(classes);
    const ans = { noun, verb, adjective: adj, adverb: adv }[ask];
    const others = [adj, noun, verb, useAdv ? adv : null, place.split(' ').pop()].filter((x) => x && x !== ans && !(ask === 'noun' && x === place.split(' ').pop()));
    return Q.mc(r, { prompt: `Which word is ${ask === 'adjective' || ask === 'adverb' ? 'an' : 'a'} ${ask}?`, sub: s, correct: ans, wrong: others, n: 4, cls: 'words', hint, explain: `"${ans}" is ${ask === 'adjective' || ask === 'adverb' ? 'an' : 'a'} ${ask}.` });
  }
  add({ id: 'g.y2.class', strand: WS, y: 2, title: 'Nouns, verbs and adjectives', gen: (r) => classQ(r, ['noun', 'verb', 'adjective'], 'A noun is a person, place or thing. A verb is a doing word. An adjective describes a noun.') });
  const CONJ = [['I wore my coat', 'it was cold', 'because', 'but or that'], ['We can play football', 'we can go swimming', 'or', 'because when that'], ['I wanted to play', 'it was raining', 'but', 'or that if'], ['You can have pudding', 'you eat your peas', 'if', 'but or that'], ['I was sad', 'my balloon popped', 'when', 'or but if'], ['She ran fast', 'she still missed the bus', 'but', 'because or if'], ['We stayed inside', 'there was a storm', 'because', 'or but that'], ['Would you like juice', 'would you like milk', 'or', 'because when that'], ['I will call you', 'I get home', 'when', 'but or that'], ['The dog barked', 'the postman came', 'when', 'or that if'], ['I know', 'you are right', 'that', 'or because if'], ['Take an umbrella', 'it rains', 'if', 'but that or'], ['He likes apples', 'he does not like pears', 'but', 'because or if'], ['I brushed my teeth', 'I went to bed', 'and', 'because or if']].concat(TT.MORE.CONJ);
  add({ id: 'g.y2.conj', strand: WS, y: 2, title: 'Joining words: and, but, or, because, when, if, that', gen: (r) => {
    const [a, b, c, w] = r.pick(CONJ);
    return Q.mc(r, { prompt: 'Which joining word fits best?', sub: `${a} ____ ${b}.`, say: `${a}, blank, ${b}. Which joining word fits best?`, correct: c, wrong: w.split(' '), n: 4, cls: 'words', hint: '"because" gives a reason, "but" shows a contrast, "or" gives a choice, "if" is a condition, "when" is about time.', explain: `${a} ${c} ${b}.` });
  } });
  const VERBS = [['go', 'went', 'goes', 'going'], ['see', 'saw', 'sees', 'seeing'], ['eat', 'ate', 'eats', 'eating'], ['run', 'ran', 'runs', 'running'], ['swim', 'swam', 'swims', 'swimming'], ['sing', 'sang', 'sings', 'singing'], ['come', 'came', 'comes', 'coming'], ['take', 'took', 'takes', 'taking'], ['make', 'made', 'makes', 'making'], ['write', 'wrote', 'writes', 'writing'], ['buy', 'bought', 'buys', 'buying'], ['catch', 'caught', 'catches', 'catching'], ['fly', 'flew', 'flies', 'flying'], ['give', 'gave', 'gives', 'giving'], ['find', 'found', 'finds', 'finding'], ['sleep', 'slept', 'sleeps', 'sleeping'], ['drink', 'drank', 'drinks', 'drinking'], ['think', 'thought', 'thinks', 'thinking'], ['jump', 'jumped', 'jumps', 'jumping'], ['play', 'played', 'plays', 'playing']].concat(TT.MORE.VERBS);
  const OBJ = Object.assign({ go: 'to the shops', see: 'a fox', eat: 'an apple', run: 'to school', swim: 'in the pool', sing: 'a song', come: 'home', take: 'the bus', make: 'a sandwich', write: 'a letter', buy: 'some bread', catch: 'the ball', fly: 'a kite', give: 'Gran a hug', find: 'a coin', sleep: 'all night', drink: 'some milk', think: 'about it', jump: 'over the puddle', play: 'outside' }, TT.MORE.OBJ);
  add({ id: 'g.y2.tense', strand: WS, y: 2, title: 'Past and present tense', gen: (r) => {
    const v = r.pick(VERBS), [base, past, s, ing] = v, n = r.pick(NAMES), k = r.int(0, 2);
    const sent = [`Yesterday, ${n} ____ ${OBJ[base]}.`, `Every day, ${n} ____ ${OBJ[base]}.`, `Right now, ${n} is ____ ${OBJ[base]}.`][k];
    const ans = [past, s, ing][k];
    return Q.mc(r, { prompt: 'Which word fits?', sub: sent, say: sent.replace('____', 'blank') + ' Which word fits?', correct: ans, wrong: [base, past, s, ing].filter((x) => x !== ans), n: 4, cls: 'words', hint: k === 0 ? '"Yesterday" means it already happened: use the past tense.' : k === 1 ? '"Every day" means it happens now, again and again.' : '"is ...ing" shows it is happening right now.', explain: sent.replace('____', ans) });
  } });
  const OWN = [['dog', 'bone'], ['girl', 'bike'], ['teacher', 'desk'], ['cat', 'tail'], ['boy', 'kite'], ['baby', 'bottle'], ['farmer', 'tractor'], ['king', 'crown'], ['bird', 'nest'], ['chef', 'hat']].concat(TT.MORE.OWN);
  add({ id: 'g.y2.apos', strand: PU, y: 2, title: 'Apostrophes to show belonging', gen: (r) => {
    const [o, t] = r.pick(OWN);
    return mc(r, { prompt: `How do you write "the ${t} belonging to the ${o}"?`, correct: `the ${o}'s ${t}`, wrong: [`the ${o}s ${t}`, `the ${o}s' ${t}`, `the ${o}'s' ${t}`], n: 3, hint: "For one owner, add 's to the owner.", explain: `the ${o}'s ${t}` });
  } });
  const LISTS = [['I bought', ['apples', 'pears', 'plums', 'grapes']], ['In my bag I have', ['a pen', 'a book', 'a ruler', 'a snack']], ['At the zoo we saw', ['lions', 'zebras', 'monkeys', 'penguins']], ['My favourite colours are', ['red', 'blue', 'green', 'yellow']], ['We need', ['eggs', 'flour', 'sugar', 'butter']]].concat(TT.MORE.LISTS);
  add({ id: 'g.y2.commas', strand: PU, y: 2, title: 'Commas in a list', gen: (r) => {
    const [st, it] = r.pick(LISTS), xs = r.shuffle(it);
    const good = `${st} ${xs[0]}, ${xs[1]}, ${xs[2]} and ${xs[3]}.`;
    return mc(r, { prompt: 'Which sentence uses commas correctly?', correct: good, wrong: [`${st} ${xs[0]} ${xs[1]} ${xs[2]} and ${xs[3]}.`, `${st}, ${xs[0]}, ${xs[1]}, ${xs[2]}, and, ${xs[3]}.`, `${st} ${xs[0]}, ${xs[1]} ${xs[2]}, and ${xs[3]}.`], n: 3, hint: 'Put a comma between items in a list. Use "and" before the last item, with no comma before it.', explain: good });
  } });
  const TYPES = [['Shut the door.', 'command'], ['Please sit down.', 'command'], ['Put your shoes on.', 'command'], ['Wash your hands.', 'command'], ['Stir the mixture slowly.', 'command'], ['Where do you live?', 'question'], ['Are you ready?', 'question'], ['What is your name?', 'question'], ['Can I help?', 'question'], ['What a beautiful day it is!', 'exclamation'], ['How tall you have grown!', 'exclamation'], ['What a mess this is!', 'exclamation'], ['How exciting this is!', 'exclamation'], ['The dog is asleep.', 'statement'], ['I have two brothers.', 'statement'], ['It rained all day.', 'statement'], ['Our school has a pond.', 'statement']].concat(TT.MORE.TYPES);
  add({ id: 'g.y2.types', strand: WS, y: 2, title: 'Statements, questions, commands and exclamations', gen: (r) => {
    const [s, t] = r.pick(TYPES);
    return Q.mc(r, { prompt: 'What type of sentence is this?', sub: s, correct: t, wrong: ['statement', 'question', 'command', 'exclamation'], n: 4, sort: 'keep', cls: 'words', hint: 'A command tells you to do something. An exclamation starts with "What" or "How" and ends with !', explain: `"${s}" is a ${t}.` });
  } });
  const COMP = [['big', 'bigger', 'biggest', 'biger', 'bigest'], ['tall', 'taller', 'tallest', 'tallor', 'tallist'], ['happy', 'happier', 'happiest', 'happyer', 'happyest'], ['small', 'smaller', 'smallest', 'smallor', 'smallist'], ['fast', 'faster', 'fastest', 'fastor', 'fastist'], ['hot', 'hotter', 'hottest', 'hoter', 'hotest'], ['funny', 'funnier', 'funniest', 'funnyer', 'funnyest'], ['long', 'longer', 'longest', 'longor', 'longist'], ['sad', 'sadder', 'saddest', 'sader', 'sadest'], ['wet', 'wetter', 'wettest', 'weter', 'wetest']].concat(TT.MORE.COMP);
  add({ id: 'g.y2.er', strand: WS, y: 2, title: 'Comparing with er and est', gen: (r) => {
    const c = r.pick(COMP), sup = r.chance(0.5);
    const s = sup ? `This is the ____ (${c[0]}) one of all.` : `My dog is ____ (${c[0]}) than your dog.`;
    const ans = sup ? c[2] : c[1];
    return Q.mc(r, { prompt: 'Which word fits?', sub: s, correct: ans, wrong: [c[1], c[2], c[3], c[4]].filter((x) => x !== ans), n: 3, cls: 'words', hint: 'Use -er to compare two things, and -est for the most of all.', explain: s.replace(/____ \(\w+\)/, ans) });
  } });

  /* ---------- Year 3 ---------- */
  add({ id: 'g.y3.class2', strand: WS, y: 3, title: 'Nouns, verbs, adjectives and adverbs', gen: (r) => classQ(r, ['noun', 'verb', 'adjective', 'adverb'], 'An adverb tells you how, when or where something happens, and often ends in -ly.') });
  const PREP = ['under', 'behind', 'above', 'beside', 'inside', 'during', 'after', 'before', 'over', 'between'];
  add({ id: 'g.y3.prep', strand: WS, y: 3, title: 'Prepositions', gen: (r) => {
    const n = r.pick(NOUN), p = r.pick(['under', 'behind', 'inside', 'beside', 'above', 'over']);
    const s = `The ${r.pick(ADJ)} ${n} hid ____ the old box.`;
    return Q.mc(r, { prompt: 'Which word is a preposition that fits?', sub: s, correct: p, wrong: [r.pick(ADV), r.pick(ADJ), r.pick(['jumped', 'quick', 'happily', 'slowly', 'sang'])], n: 4, cls: 'words', hint: 'A preposition tells you where or when something is: under, behind, after...', explain: s.replace('____', p) });
  } });
  const AAN = [['elephant', 'an'], ['apple', 'an'], ['egg', 'an'], ['owl', 'an'], ['umbrella', 'an'], ['igloo', 'an'], ['hour', 'an'], ['honest answer', 'an'], ['banana', 'a'], ['dog', 'a'], ['unicorn', 'a'], ['uniform', 'a'], ['house', 'a'], ['cat', 'a'], ['orange', 'an'], ['ice cream', 'an'], ['useful tool', 'a'], ['big egg', 'a'], ['old man', 'an'], ['eagle', 'an']].concat(TT.MORE.AAN);
  add({ id: 'g.y3.aan', strand: WS, y: 3, title: 'Using a or an', gen: (r) => {
    const [w, a] = r.pick(AAN);
    return Q.mc(r, { prompt: `Which word goes before "${w}"?`, big: `____ ${w}`, correct: a, wrong: [a === 'a' ? 'an' : 'a'], n: 2, sort: 'keep', cls: 'words', hint: 'Use "an" before a vowel sound (a, e, i, o, u). Listen to the sound, not the letter: "an hour", "a unicorn".', explain: `${a} ${w}` });
  } });
  const CONJ3 = [['We waited inside', 'the rain stopped', 'until', 'although so since'], ['I tidied my room', 'I went out to play', 'before', 'although so while'], ['She read a book', 'she waited for the bus', 'while', 'although so until'], ['It was sunny', 'it was very cold', 'although', 'so until since'], ['I was tired', 'I went to bed early', 'so', 'although until while'], ['We have lived here', 'I was a baby', 'since', 'although so while'], ['We had pudding', 'we finished dinner', 'after', 'although so until'], ['He kept running', 'his legs were aching', 'although', 'so until since'], ['Wash your hands', 'you eat', 'before', 'although so since']].concat(TT.MORE.CONJ3);
  add({ id: 'g.y3.conj3', strand: WS, y: 3, title: 'More conjunctions: although, until, while, since', gen: (r) => {
    const [a, b, c, w] = r.pick(CONJ3);
    return Q.mc(r, { prompt: 'Which conjunction fits best?', sub: `${a} ____ ${b}.`, correct: c, wrong: w.split(' '), n: 4, cls: 'words', hint: 'Think about time (before, after, while, until), reason (so) and contrast (although).', explain: `${a} ${c} ${b}.` });
  } });
  const PP = [['finish', 'finished', 'finish', 'finishing'], ['eat', 'eaten', 'ate', 'eating'], ['go', 'gone', 'went', 'going'], ['see', 'seen', 'saw', 'seeing'], ['write', 'written', 'wrote', 'writing'], ['take', 'taken', 'took', 'taking'], ['break', 'broken', 'broke', 'breaking'], ['draw', 'drawn', 'drew', 'drawing'], ['fly', 'flown', 'flew', 'flying'], ['do', 'done', 'did', 'doing']].concat(TT.MORE.PP);
  add({ id: 'g.y3.perfect', strand: WS, y: 3, title: 'Present perfect: has and have', gen: (r) => {
    const v = r.pick(PP), sub = r.pick([['I', 'have'], ['We', 'have'], ['They', 'have'], ['She', 'has'], ['He', 'has'], [r.pick(NAMES), 'has']]);
    const ans = `${sub[1]} ${v[1]}`;
    return Q.mc(r, { prompt: `Which words fit? (${v[0]})`, sub: `${sub[0]} ____ the job.`.replace('the job', { finish: 'the puzzle', eat: 'all the grapes', go: 'home', see: 'that film', write: 'a story', take: 'the last one', break: 'the vase', draw: 'a map', fly: 'to Spain', do: 'my homework', ...TT.MORE.PPOBJ }[v[0]]), correct: ans, wrong: [`${sub[1] === 'has' ? 'have' : 'has'} ${v[1]}`, `${sub[1]} ${v[2]}`, `${sub[1]} ${v[3]}`], n: 4, cls: 'words', hint: 'Use has or have with the past participle (eaten, gone, seen...).', explain: `${sub[0]} ${ans}...` });
  } });
  const SPEAK = [['Come here', 'said Mum'], ['I love this game', 'shouted Leo'], ['Where are my keys', 'asked Dad'], ['It is time for lunch', 'said the teacher'], ['Watch out', 'yelled Maya'], ['Can I come too', 'asked Ruby'], ['The bus is late', 'grumbled Jack']].concat(TT.MORE.SPEAK);
  add({ id: 'g.y3.speech', strand: PU, y: 3, title: 'Inverted commas for speech', gen: (r) => {
    const [w, s, m] = r.pick(SPEAK), q = m || (/^(Where|Can)/.test(w) ? '?' : /^(Watch|I love)/.test(w) ? '!' : ',');
    const good = `“${w}${q}” ${s}.`;
    return mc(r, { prompt: 'Which sentence is punctuated correctly?', correct: good, wrong: [`“${w}” ${s}.`, `${w}${q} “${s}.”`, `“${w}${q} ${s}.”`, `“${w}”${q} ${s}.`], n: 3, hint: 'The spoken words go inside the inverted commas, with their punctuation (, ? or !) inside too.', explain: good });
  } });
  const FAM = [['solve', 'solution', ['solar', 'sole', 'solid']], ['sign', 'signature', ['sing', 'sigh', 'sting']], ['act', 'action', ['apt', 'tact', 'attic']], ['child', 'childhood', ['chilled', 'chill', 'chime']], ['help', 'helpful', ['hello', 'helmet', 'held']], ['magic', 'magician', ['magnet', 'magpie', 'major']], ['know', 'knowledge', ['knot', 'knee', 'knock']], ['move', 'movement', ['moon', 'moth', 'mould']]].concat(TT.MORE.FAM);
  add({ id: 'g.y3.wordfam', strand: WS, y: 3, title: 'Word families', gen: (r) => {
    const [root, a, ws] = r.pick(FAM);
    return Q.mc(r, { prompt: `Which word is in the same family as "${root}"?`, correct: a, wrong: ws, n: 3, cls: 'words', hint: 'Words in the same family share a root and a meaning.', explain: `"${a}" comes from "${root}".` });
  } });

  /* ---------- Year 4 ---------- */
  const FRONT = ['After lunch', 'Later that day', 'In the morning', 'Without a sound', 'As quick as a flash', 'Before the match', 'Under the bridge', 'Carefully', 'Suddenly', 'At midnight'];
  const MAIN = ['we played football', 'the fox crept away', 'Maya opened the box', 'the children sang', 'the dog barked loudly', 'the door creaked open', 'Leo finished his book'];
  add({ id: 'g.y4.fronted', strand: PU, y: 4, title: 'Commas after fronted adverbials', gen: (r) => {
    const f = r.pick(FRONT), m = r.pick(MAIN), fw = f.split(' '), mw = m.split(' ');
    const good = `${f}, ${m}.`;
    const w1 = fw.length > 1 ? `${fw[0]}, ${fw.slice(1).join(' ')} ${m}.` : `${f} ${mw[0]}, ${mw.slice(1).join(' ')}.`;
    const w2 = `${f} ${mw.slice(0, 2).join(' ')}, ${mw.slice(2).join(' ')}.`;
    const w3 = `${f} ${m}.`;
    return mc(r, { prompt: 'Which sentence uses a comma correctly?', correct: good, wrong: [w1, w2, w3], n: 3, hint: 'When a sentence starts with a "when, where or how" phrase, put a comma after the phrase.', explain: good });
  } });
  const PRON = [['The children packed ____ bags.', 'their', ['there', "they're", 'them']], ['The cat licked ____ paws.', 'its', ["it's", 'it', 'their']], ['I made ____ bed.', 'my', ['me', 'mine', 'I']], ['We ate ____ lunch outside.', 'our', ['us', 'we', 'are']], ['You forgot ____ hat.', 'your', ["you're", 'you', 'yours']], ['The tree lost all ____ leaves.', 'its', ["it's", 'it', 'their']], ['Mia and I went to see ____ gran.', 'our', ['us', 'we', 'my and her']], ['The team lifted ____ trophy.', 'their', ['there', "they're", 'them']], ['Give the book to ____.', 'me', ['I', 'my', 'mine']], ['That bike is ____.', 'mine', ['my', 'me', 'I']]].concat(TT.MORE.PRON);
  add({ id: 'g.y4.pronoun', strand: WS, y: 4, title: 'Pronouns and possessive pronouns', gen: (r) => {
    const [s, a, ws] = r.pick(PRON);
    return Q.mc(r, { prompt: 'Which word fits?', sub: s, correct: a, wrong: ws, n: 4, cls: 'words', hint: '"its" (no apostrophe) means belonging to it. "it\'s" means "it is".', explain: s.replace('____', a) });
  } });
  const STD = [['We ____ playing in the park.', 'were', 'was'], ['I ____ my homework last night.', 'did', 'done'], ['I ____ a fox in the garden.', 'saw', 'seen'], ['They ____ late for school.', 'were', 'was'], ['He ____ like sprouts.', "doesn't", "don't"], ['Can I have ____ sweets?', 'those', 'them'], ['You ____ brilliant in the play.', 'were', 'was'], ['She ____ home early yesterday.', 'came', 'come'], ['I ____ not going.', 'am', 'ain\'t'], ['We ____ to the shop yesterday.', 'went', 'gone'], ['I haven\'t got ____ money.', 'any', 'no']].concat(TT.MORE.STD);
  add({ id: 'g.y4.standard', strand: WS, y: 4, title: 'Standard English', gen: (r) => {
    const [s, a, w] = r.pick(STD);
    return Q.mc(r, { prompt: 'Which word is Standard English?', sub: s, correct: a, wrong: [w], n: 2, cls: 'words', hint: 'Standard English is the formal English used in writing.', explain: s.replace('____', a) });
  } });
  const DET = ['the', 'a', 'an', 'some', 'those', 'every', 'my', 'this', 'two'];
  add({ id: 'g.y4.det', strand: WS, y: 4, title: 'Determiners', gen: (r) => {
    const d = r.pick(['those', 'every', 'some', 'this', 'my', 'two']), n = r.pick(NOUN);
    const s = `${TT.cap(d)} ${d === 'those' || d === 'some' || d === 'two' ? n + 's' : n} ${r.pick(VERB)} ${r.pick(ADV)}.`.replace('mouses', 'mice').replace('babys', 'babies').replace('puppys', 'puppies').replace('chefs', 'chefs');
    const words = s.replace('.', '').split(' ');
    return Q.mc(r, { prompt: 'Which word is the determiner?', sub: s, correct: words[0], wrong: words.slice(1), n: 3, cls: 'words', hint: 'A determiner comes before a noun and tells you which one or how many.', explain: `"${words[0]}" is the determiner.` });
  } });

  /* ---------- Year 5 ---------- */
  const REL = [['The girl ____ won the race is my friend.', 'who'], ['The book, ____ was very old, fell apart.', 'which'], ['This is the park ____ we play football.', 'where'], ['The boy ____ dog barked said sorry.', 'whose'], ['My uncle, ____ lives in Spain, is visiting.', 'who'], ['The cake ____ Mum baked was delicious.', 'that'], ['The house ____ I was born is now a shop.', 'where'], ['The man ____ car broke down called for help.', 'whose'], ['The film, ____ lasted three hours, was boring.', 'which'], ['Our teacher, ____ loves music, plays the piano.', 'who']].concat(TT.MORE.REL);
  add({ id: 'g.y5.relative', strand: WS, y: 5, title: 'Relative clauses', gen: (r) => {
    const [s, a] = r.pick(REL);
    return Q.mc(r, { prompt: 'Which relative pronoun fits best?', sub: s, correct: a, wrong: ['who', 'which', 'where', 'whose'].filter((x) => x !== a && !(a === 'that' && x === 'which')), n: 4, cls: 'words', hint: 'who = people, which = things, where = places, whose = belonging to.', explain: s.replace('____', a) });
  } });
  const EVS = [['It', 'rain tomorrow'], ['We', 'win the match'], ['It', 'snow tonight'], ['The bus', 'be late'], ['We', 'finish today']].concat(TT.MORE.EVS);
  add({ id: 'g.y5.modal', strand: WS, y: 5, title: 'Modal verbs and how certain they are', gen: (r) => {
    const [who, ev] = r.pick(EVS);
    if (r.chance(0.5)) {
      const sure = r.pick(['will', 'must']);
      return mc(r, { prompt: 'Which sentence is the most certain?', correct: `${who} ${sure} ${ev}.`, wrong: ['might', 'could', 'may'].map((m) => `${who} ${m} ${ev}.`), n: 4, hint: '"will" and "must" are certain. "might", "could" and "may" are only possible.', explain: `"${sure}" shows it is certain.` });
    }
    const s = r.pick(['We ____ go to the beach if it stays sunny.'].concat(TT.MORE.MOD2));
    return Q.mc(r, { prompt: 'Which modal verb shows it is only possible, not certain?', sub: s, correct: r.pick(['might', 'could', 'may']), wrong: ['will', 'must', 'shall'], n: 3, cls: 'words', hint: 'might, could and may show possibility.', explain: 'might, could and may show it is possible.' });
  } });
  const PAREN = [['My uncle', 'who lives in Spain', 'is visiting us'], ['The castle', 'built in 1066', 'is very old'], ['Our dog', 'a lazy spaniel', 'sleeps all day'], ['The winner', 'a girl from Year 5', 'got a medal'], ['Mount Everest', 'the highest mountain on Earth', 'is in Nepal']].concat(TT.MORE.PAREN);
  add({ id: 'g.y5.paren', strand: PU, y: 5, title: 'Brackets, dashes and commas for extra information', gen: (r) => {
    const [a, x, b] = r.pick(PAREN), k = r.int(0, 2);
    const open = ['(', ' – ', ', '][k], close = [')', ' – ', ', '][k];
    const good = k === 0 ? `${a} (${x}) ${b}.` : `${a}${open}${x}${close}${b}.`;
    const xw = x.split(' ');
    const bad1 = k === 0 ? `${a} (${xw[0]}) ${xw.slice(1).join(' ')} ${b}.` : `${a}${open}${xw[0]}${close}${xw.slice(1).join(' ')} ${b}.`;
    const bad2 = k === 0 ? `(${a}) ${x} ${b}.` : `${a} ${x}${open}${b}${close.trim() === ',' ? '' : ''}.`;
    const bad3 = k === 0 ? `${a} ${x} (${b}).` : `${a}${open}${x} ${b}.`;
    return mc(r, { prompt: `Which sentence uses ${['brackets', 'dashes', 'commas'][k]} correctly?`, correct: good, wrong: [bad1, bad2, bad3], n: 3, hint: 'The extra information goes inside the pair of brackets, dashes or commas. The sentence still makes sense without it.', explain: good });
  } });
  const ADVP = [['Perhaps we will go to the zoo.', 'Perhaps'], ['It will surely rain today.', 'surely'], ['She is certainly the fastest runner.', 'certainly'], ['We could possibly finish by tonight.', 'possibly'], ['Maybe the cat is hiding.', 'Maybe'], ['He will definitely be there.', 'definitely'], ['They probably took the bus.', 'probably']].concat(TT.MORE.ADVP);
  add({ id: 'g.y5.advposs', strand: WS, y: 5, title: 'Adverbs of possibility', gen: (r) => {
    const [s, a] = r.pick(ADVP), ws = s.replace('.', '').split(' ').filter((w) => w !== a && w.length > 2);
    return Q.mc(r, { prompt: 'Which word is an adverb of possibility?', sub: s, correct: a, wrong: ws, n: 3, cls: 'words', hint: 'These adverbs show how likely something is: perhaps, surely, maybe, possibly, certainly.', explain: `"${a}" shows how likely it is.` });
  } });

  /* ---------- Year 6 ---------- */
  const PAS = [['The dog', 'chased', 'the ball'], ['The chef', 'cooked', 'the meal'], ['The wind', 'broke', 'the window'], ['The teacher', 'marked', 'the test'], ['The children', 'painted', 'the fence'], ['The cat', 'caught', 'the mouse'], ['The storm', 'damaged', 'the roof'], ['Our class', 'planted', 'the trees']].concat(TT.MORE.PAS);
  add({ id: 'g.y6.passive', strand: WS, y: 6, title: 'Active and passive voice', gen: (r) => {
    const [a, v, o] = r.pick(PAS), O = TT.cap(o), lo = a.toLowerCase();
    const plural = /children|trees|plants|runners/.test(o);
    const part = { broke: 'broken' }[v] || v, ing = { broke: 'breaking', caught: 'catching', won: 'winning' }[v] || v.replace(/ed$/, 'ing');
    const pass = `${O} ${plural ? 'were' : 'was'} ${part} by ${lo}.`;
    return mc(r, { prompt: 'Which sentence is in the passive voice?', correct: pass, wrong: [`${a} ${v} ${o}.`, `${a} ${/children|builders|police|waves|girls/.test(a) ? 'were' : 'was'} ${ing} ${o}.`, `${O} ${v} ${lo}.`], n: 3, hint: 'In the passive voice, the thing the action happens to comes first: "The ball was kicked by Sam."', explain: pass });
  } });
  const SUBJ = [['If I ____ you, I would say sorry.', 'were', ['was', 'am']], ['I suggest that he ____ early.', 'leave', ['leaves', 'left']], ['If she ____ taller, she could reach.', 'were', ['was', 'is']], ['The teacher asked that every child ____ quiet.', 'be', ['is', 'was']], ['I wish it ____ the weekend.', 'were', ['was', 'is']], ['It is important that he ____ on time.', 'arrive', ['arrives', 'arrived']]].concat(TT.MORE.SUBJ);
  add({ id: 'g.y6.subj', strand: WS, y: 6, title: 'The subjunctive', gen: (r) => {
    const [s, a, ws] = r.pick(SUBJ);
    return Q.mc(r, { prompt: 'Which word completes this formal sentence?', sub: s, correct: a, wrong: ws, n: 3, cls: 'words', hint: 'The subjunctive is used in formal writing: "If I were...", "I suggest that he leave..."', explain: s.replace('____', a) });
  } });
  const COLON = [['I need three things: a pen, a ruler and a rubber.', ['I need three things, a pen: a ruler and a rubber.', 'I need: three things a pen, a ruler and a rubber.', 'I need three things; a pen; a ruler, and a rubber.']], ['It was late; we went home.', ['It was late we; went home.', 'It; was late we went home.', 'It was; late we went home.']], ['Pack the following: a coat, a hat and gloves.', ['Pack the: following a coat, a hat and gloves.', 'Pack the following a coat: a hat and gloves.', 'Pack: the following, a coat, a hat and gloves.']], ['The sun was shining; the birds were singing.', ['The sun; was shining the birds were singing.', 'The sun was shining the birds; were singing.', 'The sun was; shining the birds were singing.']]].concat(TT.MORE.COLON);
  add({ id: 'g.y6.colon', strand: PU, y: 6, title: 'Colons and semi-colons', gen: (r) => {
    const [a, ws] = r.pick(COLON);
    return mc(r, { prompt: 'Which sentence is punctuated correctly?', correct: a, wrong: ws, n: 3, hint: 'A colon introduces a list or explanation. A semi-colon joins two closely linked sentences.', explain: a });
  } });
  const FORM = [['Please could you send me the information?', ['Send me the info.', 'Gimme the stuff.', 'Oi, send it over!']], ['I would be grateful for your help.', ['Help me out, yeah?', 'Can you help?', 'Gonna help me?']], ['The meeting has been cancelled.', ['The meeting\'s off.', 'No meeting, mate.', 'Meeting\'s been binned.']], ['We regret to inform you that the shop is closed.', ['Sorry, shop\'s shut.', 'The shop\'s closed, guys.', 'Shop shut!']], ['Children must not enter the building.', ['Kids, keep out!', 'Don\'t go in, OK?', 'No kids allowed in there.']]].concat(TT.MORE.FORM);
  add({ id: 'g.y6.formal', strand: WS, y: 6, title: 'Formal and informal language', gen: (r) => {
    const [a, ws] = r.pick(FORM);
    return mc(r, { prompt: 'Which sentence is the most formal?', correct: a, wrong: ws, n: 3, hint: 'Formal writing uses full words (no shortenings) and polite, serious language.', explain: a });
  } });
})();
