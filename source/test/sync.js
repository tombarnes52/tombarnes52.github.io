// Simulates two devices syncing through a shared remote, using the real merge code
const fs = require('fs'), path = require('path'), vm = require('vm');
function device(name) {
  const store = {};
  const ctx = { console, Math, Date, JSON, Set, Map, Array, Object, String, Number, Error, parseFloat, parseInt, isNaN, setTimeout: () => 0, clearTimeout: () => {},
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => (store[k] = v), removeItem: (k) => delete store[k] }, addEventListener: () => {}, location: { hash: '' } };
  ctx.globalThis = ctx; ctx.window = undefined;
  vm.createContext(ctx);
  for (const f of ['core.js', 'engine.js', 'maths.js', 'store.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx);
  ctx.TT.store.init();
  ctx.name = name;
  return ctx;
}
const remote = { family: null, kids: {} };
function sync(d) {
  const St = d.TT.store, E = d.TT.engine;
  St._mergeFamily(remote.family ? JSON.parse(JSON.stringify(remote.family)) : null);
  // kids
  const pushed = [];
  for (const id of new Set(Object.keys(remote.kids).concat(Object.keys(St.data.prog)))) {
    const merged = E.mergeProgress(St.data.prog[id], remote.kids[id] ? JSON.parse(JSON.stringify(remote.kids[id])) : null);
    St.data.prog[id] = merged;
    if (!remote.kids[id] || St._canon(merged) !== St._canon(remote.kids[id])) { remote.kids[id] = JSON.parse(JSON.stringify(merged)); pushed.push(id); }
  }
  let famPushed = false;
  if (St.dirty.family || !remote.family) { remote.family = JSON.parse(JSON.stringify(St.data.family)); St.dirty.family = false; famPushed = true; }
  return { famPushed, pushed };
}
const A = device('A'), B = device('B');
// Device A: set up family with two children and do some practice
const SA = A.TT.store;
SA.data.family.pin = '1234';
const ava = SA.addChild({ name: 'Ava', year: 1 });
const leo = SA.addChild({ name: 'Leo', year: 3 });
const rA = A.TT.R(A.TT.mulberry(1));
let s = A.TT.engine.buildSession(ava, SA.prog(ava.id), { r: rA });
s.items.forEach((it, i) => A.TT.engine.answer(SA.prog(ava.id), it, i % 3 ? 1 : 0, 'sA1', Date.now()));
SA.prog(ava.id).sessions.push({ id: 'sA1', d: '2026-11-28', t: Date.now(), n: s.items.length, c: 8, st: 8 });
console.log('A first sync', JSON.stringify(sync(A)));
// Device B signs in (empty), pulls
console.log('B first sync', JSON.stringify(sync(B)));
const SB = B.TT.store;
console.log('B sees children', SB.data.family.children.map((c) => c.name).join(', '), '| Ava skills', Object.keys(SB.prog(ava.id).sk).length);
// Both devices work offline at the same time
const leoB = SB.child(leo.id);
const rB = B.TT.R(B.TT.mulberry(2));
s = B.TT.engine.buildSession(leoB, SB.prog(leo.id), { r: rB });
s.items.forEach((it) => B.TT.engine.answer(SB.prog(leo.id), it, 1, 'sB1', Date.now() + 1000));
SB.prog(leo.id).sessions.push({ id: 'sB1', d: '2026-11-28', t: Date.now() + 1000, n: s.items.length, c: s.items.length, st: s.items.length });
s = A.TT.engine.buildSession(ava, SA.prog(ava.id), { r: rA });
s.items.forEach((it) => A.TT.engine.answer(SA.prog(ava.id), it, 1, 'sA2', Date.now() + 2000));
SA.prog(ava.id).sessions.push({ id: 'sA2', d: '2026-11-28', t: Date.now() + 2000, n: s.items.length, c: s.items.length, st: s.items.length });
// B renames Leo, A adds a third child
leoB.name = 'Leo B'; SB.saveChild(leoB);
SA.addChild({ name: 'Mia', year: 0 });
// sync rounds until quiet
for (let round = 1; round <= 5; round++) {
  const a = sync(A), b = sync(B);
  console.log('round', round, 'A', JSON.stringify(a), 'B', JSON.stringify(b));
  if (!a.famPushed && !a.pushed.length && !b.famPushed && !b.pushed.length) break;
}
const same = A.TT.store._canon(SA.data) === B.TT.store._canon(SB.data);
console.log('devices identical:', same);
console.log('children A:', SA.data.family.children.map((c) => c.name).join(', '), '| B:', SB.data.family.children.map((c) => c.name).join(', '));
console.log('Ava sessions', SA.prog(ava.id).sessions.map((x) => x.id).join(','), '| Leo sessions', SB.prog(leo.id).sessions.map((x) => x.id).join(','));
// removal propagates and does not come back
SB.removeChild(leo.id);
for (let i = 0; i < 3; i++) { sync(B); sync(A); }
console.log('after removing Leo on B → A has:', SA.data.family.children.map((c) => c.name).join(', '), '| B has:', SB.data.family.children.map((c) => c.name).join(', '));
