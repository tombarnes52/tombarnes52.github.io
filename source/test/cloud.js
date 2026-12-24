// Runs the real store code (pull, push, live updates, delete, retry) against a stand-in Firestore shared by two devices
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const docs = new Map(), subs = []; let failNext = 0;
const clone = (x) => JSON.parse(JSON.stringify(x));
function fakeF() {
  return {
    doc: (db, ...p) => ({ path: p.join('/'), id: p[p.length - 1] }), collection: (db, ...p) => ({ path: p.join('/') }),
    getDoc: async (d) => ({ exists: () => docs.has(d.path), data: () => clone(docs.get(d.path)) }),
    getDocs: async (c) => { const l = [...docs].filter(([k]) => k.startsWith(c.path + '/')).map(([k, v]) => ({ id: k.split('/').pop(), data: () => clone(v) })); return { forEach: (f) => l.forEach(f) }; },
    setDoc: async (d, v) => { if (failNext > 0) { failNext--; throw new Error('write failed'); } docs.set(d.path, clone(v)); notify(d.path, 'modified'); },
    deleteDoc: async (d) => { docs.delete(d.path); notify(d.path, 'removed'); },
    onSnapshot: (ref, fn) => { const s = { ref, fn }; subs.push(s); return () => subs.splice(subs.indexOf(s), 1); },
  };
}
function notify(p, type) {
  for (const s of subs.slice()) {
    if (s.ref.path === p && type !== 'removed') s.fn({ exists: () => true, data: () => clone(docs.get(p)), metadata: { hasPendingWrites: false } });
    else if (p.startsWith(s.ref.path + '/') && p.split('/').length === s.ref.path.split('/').length + 1) s.fn({ metadata: { hasPendingWrites: false }, docChanges: () => [{ type, doc: { id: p.split('/').pop(), data: () => clone(docs.get(p)) } }] });
  }
}
function device() {
  const store = {}, timers = [];
  const ctx = { console: Object.assign({}, console, { warn: () => {} }), Math, Date, JSON, Set, Map, Array, Object, String, Number, Error, Promise, parseFloat, parseInt, isNaN, Infinity,
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length; }, clearTimeout: (i) => { if (timers[i - 1]) timers[i - 1].f = null; },
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => (store[k] = v), removeItem: (k) => delete store[k] }, addEventListener: () => {}, location: { hash: '' } };
  ctx.globalThis = ctx; vm.createContext(ctx);
  for (const f of ['core.js', 'engine.js', 'maths.js', 'store.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx);
  ctx.TT.store.init(); ctx.TT.store._useFb({ db: {}, F: fakeF() }, { uid: 'fam' });
  ctx.run = async () => { for (let k = 0; k < 20; k++) { const t = timers.find((x) => x.f); if (!t) break; const f = t.f; t.f = null; await f(); await new Promise((r) => setImmediate(r)); } };
  return ctx;
}
(async () => {
  const A = device(), B = device(), SA = A.TT.store, SB = B.TT.store;
  await SA.pull(); SA.listen(); await SB.pull(); SB.listen();
  const one = SA.addChild({ name: 'One', year: 3 }), two = SA.addChild({ name: 'Two', year: 1 });
  SA.prog(one.id).sessions.push({ id: 's1', t: 1, u: 1, d: '2026-12-24', n: 5, c: 4, st: 4 }); SA.saveProg(one.id);
  await A.run(); await B.run();
  assert.strictEqual(SB.data.family.children.length, 2); assert.strictEqual(SB.prog(one.id).sessions.length, 1);
  console.log('ok   children and progress reach the second device');
  // a reset on one device sticks, even though the other still holds the old progress
  const EA = A.TT.engine; SA.prog(two.id).sessions.push({ id: 'old', t: 5, u: 5, d: '2026-12-01', n: 9, c: 9, st: 9 }); SA.prog(two.id).sk['m.pv.count10'] = { n: 9, h: [1], s: 'M', t: 5 }; SA.saveProg(two.id); await A.run(); await B.run();
  assert.strictEqual(SB.prog(two.id).sessions.length, 1);
  SA.data.prog[two.id] = Object.assign(EA.newProgress(), { r0: Date.now() }); SA.saveProg(two.id); await A.run(); await B.run(); await SB.pull(); await B.run(); await A.run();
  assert.strictEqual(SA.prog(two.id).sessions.length, 0); assert.strictEqual(SB.prog(two.id).sessions.length, 0); assert.strictEqual(Object.keys(SB.prog(two.id).sk).length, 0);
  const tn = Date.now() + 5000; SB.prog(two.id).sessions.push({ id: 'new', t: tn, u: tn, d: '2026-12-24', n: 1, c: 1, st: 1 }); SB.saveProg(two.id); await B.run(); await A.run(); assert.strictEqual(SA.prog(two.id).sessions.length, 1);
  SA.prog(two.id).sessions = []; SB.prog(two.id).sessions = []; docs.set(`families/fam/kids/${two.id}`, { json: JSON.stringify(SA.prog(two.id)), u: 1 });
  console.log('ok   resetting progress sticks on every device');
  // a failed save is retried, not lost
  failNext = 1; SA.prog(two.id).sessions.push({ id: 's2', t: 2, u: 2, d: '2026-12-24', n: 5, c: 5, st: 5 }); SA.saveProg(two.id);
  await SA.pushNow(); assert.strictEqual(SA.sync.status, 'error'); assert(SA.dirty.kids.has(two.id));
  await A.run(); await B.run(); assert.strictEqual(SB.prog(two.id).sessions.length, 1); assert.strictEqual(SA.sync.status, 'synced');
  console.log('ok   a failed save is retried');
  // removing a child deletes the cloud copy, and every device drops it for good
  SA.removeChild(one.id); await A.run(); await B.run();
  assert(!docs.has(`families/fam/kids/${one.id}`), 'cloud copy gone'); assert(!SB.data.prog[one.id], 'gone on B'); assert(!SA.data.prog[one.id], 'gone on A');
  assert.strictEqual(SB.data.family.children.map((c) => c.name).join(), 'Two');
  await SB.pull(); await B.run(); await SA.pull(); await A.run();
  assert(!docs.has(`families/fam/kids/${one.id}`), 'does not come back');
  console.log('ok   removing a child deletes their progress everywhere');
  // a device that was offline and still holds the removed child cleans up and doesn't bring it back
  const C = device(), SC = C.TT.store; SC.data.family = clone(Object.assign({}, SB.data.family, { removed: [], u: 1, children: [Object.assign({}, two), Object.assign({}, one)] })); SC.data.prog[one.id] = C.TT.engine.newProgress(); SC.dirty.kids.add(one.id);
  await SC.pull(); await C.run(); assert(!SC.data.prog[one.id]); assert(!docs.has(`families/fam/kids/${one.id}`));
  console.log('ok   an out-of-date device cannot bring a removed child back');
  // restoring from a backup made before the removal
  const bk = JSON.stringify({ app: 'learning-tutor', v: 1, family: { children: [one], pin: '' }, prog: { [one.id]: Object.assign(clone(SA.prog(two.id)), { sessions: [{ id: 's1', t: 1, u: 1 }] }) } });
  SA.importJSON(bk); await A.run(); await B.run(); assert.strictEqual(SB.data.family.children.length, 2); assert.strictEqual(SB.prog(SB.data.family.children.find((c) => c.name === 'One').id).sessions.length, 1);
  console.log('ok   a removed child can be restored from a backup');
  assert.strictEqual(clone(JSON.parse(docs.get('families/fam').json)).children.length, 2);
  console.log('\nall cloud tests passed'); process.exit(0);
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
