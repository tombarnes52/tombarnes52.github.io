/* store.js — saving progress on the device, backups, and Firebase family sync */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const TT = G.TT, E = TT.engine;
  const KEY = 'tutor.v1', CFG = 'tutor.firebase';
  const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

  const ls = {
    get(k) { try { return G.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { G.localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { G.localStorage.removeItem(k); } catch (e) {} },
  };

  const sortKeys = (o) => (Array.isArray(o) ? o.map(sortKeys) : o && typeof o === 'object' ? Object.keys(o).sort().reduce((a, k) => ((a[k] = sortKeys(o[k])), a), {}) : o);
  const canon = (o) => JSON.stringify(sortKeys(o));
  const listeners = {};
  const St = (TT.store = {
    data: null,
    on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    emit(ev, x) { (listeners[ev] || []).forEach((f) => { try { f(x); } catch (e) { console.error(e); } }); },
    sync: { status: 'off', user: null, error: '' },
  });

  const blankFamily = () => ({ children: [], pin: '', voice: { uri: '', rate: 0.9 }, u: 0 });
  St.init = function () {
    let d = null;
    try { d = JSON.parse(ls.get(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || !d.family) d = { family: blankFamily(), prog: {} };
    d.family = Object.assign(blankFamily(), d.family);
    d.prog = d.prog || {};
    St.data = d;
    St.dirty = { family: false, kids: new Set() };
    return d;
  };
  let saveT = null;
  St.persist = function () {
    clearTimeout(saveT);
    saveT = setTimeout(() => { if (!ls.set(KEY, JSON.stringify(St.data))) St.emit('storageError'); }, 250);
  };
  St.flush = function () { clearTimeout(saveT); ls.set(KEY, JSON.stringify(St.data)); St.pushNow && St.pushNow(); };
  St.saveFamily = function () { St.data.family.u = Date.now(); St.dirty.family = true; St.persist(); St.schedulePush(); };
  St.prog = function (id) { if (!St.data.prog[id]) St.data.prog[id] = E.newProgress(); if (!St.data.prog[id].fx) E.repair(St.data.prog[id]); return St.data.prog[id]; };
  St.saveProg = function (id) { St.dirty.kids.add(id); St.persist(); St.schedulePush(); };
  St.child = (id) => St.data.family.children.find((c) => c.id === id);
  St.saveChild = function (c) { c.u = Date.now(); St.saveFamily(); };

  St.addChild = function (o) {
    const t = Date.now(), n = St.data.family.children.length;
    const c = { id: TT.uid(), added: t + n, u: t, name: o.name, year: o.year, yearSetAt: t, avatar: o.avatar || '🦊', settings: Object.assign({ autoRead: o.year <= 2, hints: 'hint', typing: o.year >= 3, eightPlus: o.year >= 2 && o.year <= 3, elevenPlus: o.year >= 4, phonicsCheck: o.year <= 2 }, o.settings || {}) };
    St.data.family.children.push(c);
    St.data.prog[c.id] = E.newProgress();
    St.saveFamily(); St.saveProg(c.id);
    return c;
  };
  // removes the child and deletes their progress here and in the family's cloud data
  St.removeChild = function (id) {
    const f = St.data.family; f.children = f.children.filter((c) => c.id !== id); f.removed = (f.removed || []).concat(id);
    dropKid(id); St.saveFamily();
  };
  const isRemoved = (id) => (St.data.family.removed || []).includes(id);
  function dropKid(id) {
    delete St.data.prog[id]; St.dirty.kids.delete(id);
    if (fb && St.sync.user) { try { const p = fb.F.deleteDoc(fb.F.doc(fb.db, 'families', St.sync.user.uid, 'kids', id)); if (p && p.catch) p.catch((e) => console.warn('delete failed', e)); } catch (e) { console.warn('delete failed', e); } }
  }

  /* ---------- backup ---------- */
  St.exportJSON = () => JSON.stringify({ app: 'learning-tutor', v: 1, at: new Date().toISOString(), family: St.data.family, prog: St.data.prog });
  St.importJSON = function (txt) {
    const d = JSON.parse(txt);
    if (!d || !d.family || !d.prog) throw new Error('That file is not a tutor backup.');
    const fam = St.data.family;
    // a child removed since the backup was made comes back as a new child, so the removal can't delete them again
    for (const c of d.family.children) if (isRemoved(c.id)) { const nid = TT.uid(); if (d.prog[c.id]) { d.prog[nid] = d.prog[c.id]; } delete d.prog[c.id]; c.id = nid; c.u = Date.now(); }
    for (const id in d.prog) if (isRemoved(id)) delete d.prog[id];
    for (const c of d.family.children) if (!fam.children.find((x) => x.id === c.id)) fam.children.push(c);
    if (!fam.pin && d.family.pin) fam.pin = d.family.pin;
    for (const id in d.prog) St.data.prog[id] = E.mergeProgress(St.data.prog[id], d.prog[id]);
    St.saveFamily();
    Object.keys(d.prog).forEach((id) => St.saveProg(id));
  };

  /* ---------- Firebase sync ---------- */
  St.config = function () {
    if (G.TUTOR_FIREBASE && G.TUTOR_FIREBASE.apiKey) return G.TUTOR_FIREBASE;
    try { const c = JSON.parse(ls.get(CFG) || 'null'); if (c && c.apiKey) return c; } catch (e) {}
    return null;
  };
  St.readSetupLink = function () {
    const h = (G.location && G.location.hash) || '';
    const m = h.match(/^#setup=(.+)$/);
    if (!m) return false;
    try {
      const cfg = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      if (cfg && cfg.apiKey && cfg.projectId) { ls.set(CFG, JSON.stringify(cfg)); G.history.replaceState(null, '', G.location.pathname); return true; }
    } catch (e) { console.warn('bad setup link', e); }
    return false;
  };
  St.setupLink = function () {
    const cfg = St.config();
    if (!cfg) return '';
    return G.location.origin + G.location.pathname + '#setup=' + btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
  };
  St.forgetConfig = () => ls.del(CFG);

  let fb = null, pushT = null, unsub = [];
  const setStatus = (s, err) => { St.sync.status = s; St.sync.error = err || ''; St.emit('sync', St.sync); };
  St.schedulePush = function () { if (!fb || !St.sync.user) return; clearTimeout(pushT); pushT = setTimeout(St.pushNow, 1500); };
  St.pushNow = async function () {
    if (!fb || !St.sync.user) return;
    clearTimeout(pushT);
    const { db, F } = fb, uid = St.sync.user.uid;
    const famDirty = St.dirty.family, kids = [...St.dirty.kids].filter((id) => !isRemoved(id));
    St.dirty.family = false; St.dirty.kids.clear();
    try {
      setStatus('syncing');
      if (famDirty) await F.setDoc(F.doc(db, 'families', uid), { json: JSON.stringify(St.data.family), u: St.data.family.u || Date.now() });
      while (kids.length) { const id = kids[0], p = St.data.prog[id]; if (p) await F.setDoc(F.doc(db, 'families', uid, 'kids', id), { json: JSON.stringify(p), u: Date.now() }); kids.shift(); }
      setStatus(G.navigator && G.navigator.onLine === false ? 'offline' : 'synced');
    } catch (e) {
      // keep whatever didn't save marked as unsaved, and try again shortly
      console.warn('push failed', e);
      if (famDirty) St.dirty.family = true;
      kids.forEach((id) => St.dirty.kids.add(id));
      setStatus('error', e.message);
      clearTimeout(pushT); pushT = setTimeout(St.pushNow, 60000);
    }
  };

  St.startSync = async function () {
    const cfg = St.config();
    if (!cfg) { setStatus('off'); return false; }
    setStatus('loading');
    try {
      const [A, AU, FS] = await Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')]);
      const app = A.initializeApp(cfg);
      const auth = AU.getAuth(app);
      let db;
      try { db = FS.initializeFirestore(app, { localCache: FS.persistentLocalCache({ tabManager: FS.persistentMultipleTabManager() }) }); }
      catch (e) { db = FS.getFirestore(app); }
      fb = { app, auth, db, F: FS, AU };
      try { await AU.setPersistence(auth, AU.browserLocalPersistence); } catch (e) {}
      return await new Promise((resolve) => {
        let first = true;
        AU.onAuthStateChanged(auth, async (user) => {
          unsub.forEach((u) => u()); unsub = [];
          St.sync.user = user ? { uid: user.uid, email: user.email } : null;
          if (user) { await St.pull(); St.listen(); } else setStatus('signedout');
          St.emit('auth', St.sync.user);
          if (first) { first = false; resolve(true); }
        });
      });
    } catch (e) {
      console.warn('Firebase failed to load', e);
      setStatus('error', 'Could not reach the sync service. Your progress is still saved on this device.');
      return false;
    }
  };

  function mergeFamily(remote) {
    const local = St.data.family;
    if (!remote) { St.dirty.family = true; return; }
    const newer = (remote.u || 0) >= (local.u || 0) ? remote : local, older = newer === remote ? local : remote;
    const removed = [...new Set((local.removed || []).concat(remote.removed || []))];
    const kids = new Map();
    for (const c of (older.children || []).concat(newer.children || [])) { if (removed.includes(c.id)) continue; const prev = kids.get(c.id); if (!prev || (c.u || 0) >= (prev.u || 0)) kids.set(c.id, c); }
    const merged = Object.assign(blankFamily(), older, newer, { children: [...kids.values()].sort((a, b) => (a.added || a.yearSetAt || 0) - (b.added || b.yearSetAt || 0) || (a.id < b.id ? -1 : 1)), removed, pin: newer.pin || older.pin, u: Math.max(local.u || 0, remote.u || 0) });
    const changedRemote = canon(merged) !== canon(Object.assign(blankFamily(), remote));
    St.data.family = merged;
    for (const c of merged.children) if (!St.data.prog[c.id]) St.data.prog[c.id] = E.newProgress();
    for (const id of removed) if (St.data.prog[id]) { delete St.data.prog[id]; St.dirty.kids.delete(id); }
    if (changedRemote) { St.data.family.u = Date.now(); St.dirty.family = true; }
  }
  function mergeKid(id, remote) {
    if (isRemoved(id)) { dropKid(id); return; }
    const local = St.data.prog[id];
    const merged = E.mergeProgress(local, remote);
    St.data.prog[id] = merged;
    if (!remote || canon(merged) !== canon(remote)) St.dirty.kids.add(id);
  }
  St.pull = async function () {
    const { db, F } = fb, uid = St.sync.user.uid;
    setStatus('syncing');
    try {
      const fs = await F.getDoc(F.doc(db, 'families', uid));
      const hadLocal = St.data.family.children.length > 0;
      mergeFamily(fs.exists() ? JSON.parse(fs.data().json) : null);
      if (!fs.exists() && !hadLocal) St.dirty.family = false;
      const ks = await F.getDocs(F.collection(db, 'families', uid, 'kids'));
      const seen = new Set();
      ks.forEach((d) => { seen.add(d.id); mergeKid(d.id, JSON.parse(d.data().json)); });
      for (const id of Object.keys(St.data.prog)) { if (isRemoved(id)) delete St.data.prog[id]; else if (!seen.has(id)) St.dirty.kids.add(id); }
      St.persist();
      await St.pushNow();
      St.emit('remote');
    } catch (e) { console.warn('pull failed', e); setStatus('error', e.message); }
  };
  St.listen = function () {
    const { db, F } = fb, uid = St.sync.user.uid;
    unsub.push(F.onSnapshot(F.doc(db, 'families', uid), (snap) => {
      if (!snap.exists() || snap.metadata.hasPendingWrites) return;
      const remote = JSON.parse(snap.data().json);
      if ((remote.u || 0) > (St.data.family.u || 0)) { mergeFamily(remote); St.persist(); St.emit('remote'); if (St.dirty.family) St.schedulePush(); }
    }, () => {}));
    unsub.push(F.onSnapshot(F.collection(db, 'families', uid, 'kids'), (qs) => {
      if (qs.metadata.hasPendingWrites) return;
      let changed = false;
      qs.docChanges().forEach((ch) => { if (ch.type === 'removed') return; const before = canon(St.data.prog[ch.doc.id] || null); mergeKid(ch.doc.id, JSON.parse(ch.doc.data().json)); if (canon(St.data.prog[ch.doc.id] || null) !== before) changed = true; });
      if (changed) { St.persist(); St.emit('remote'); St.schedulePush(); }
    }, () => {}));
  };
  const friendly = (e) => {
    const c = (e && e.code) || '';
    if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'That email or password is not right.';
    if (c.includes('email-already-in-use')) return 'There is already a family account with that email. Try signing in.';
    if (c.includes('weak-password')) return 'Please use a password of at least 6 characters.';
    if (c.includes('invalid-email')) return 'That email address does not look right.';
    if (c.includes('network')) return 'No internet connection. Try again when you are online.';
    if (c.includes('too-many-requests')) return 'Too many tries. Please wait a few minutes.';
    if (c.includes('operation-not-allowed')) return 'Email sign-in is not switched on in Firebase yet.';
    return (e && e.message) || 'Something went wrong.';
  };
  St.signIn = async (email, pw) => { try { await fb.AU.signInWithEmailAndPassword(fb.auth, email, pw); return null; } catch (e) { return friendly(e); } };
  St.signUp = async (email, pw) => { try { await fb.AU.createUserWithEmailAndPassword(fb.auth, email, pw); return null; } catch (e) { return friendly(e); } };
  St.resetPw = async (email) => { try { await fb.AU.sendPasswordResetEmail(fb.auth, email); return null; } catch (e) { return friendly(e); } };
  St.signOut = async () => { await St.pushNow(); await fb.AU.signOut(fb.auth); };
  St.hasCloud = () => !!fb;
  St._mergeFamily = mergeFamily; St._canon = canon;
  St._useFb = (x, user) => { fb = x; St.sync.user = user; }; // for tests: a stand-in Firebase

  // Natural read-aloud voice: a Cloud Function (source/server) returns MP3 audio as base64
  let speakFn = null;
  St.speakCloud = async function (data) {
    if (!fb || !St.sync.user) { const e = new Error('Not signed in'); e.code = 'functions/unauthenticated'; throw e; }
    if (!speakFn) { const FN = await import(FB + 'firebase-functions.js'); speakFn = FN.httpsCallable(FN.getFunctions(fb.app, 'europe-west2'), 'speak', { timeout: 15000 }); }
    const res = await speakFn(data);
    if (!res || !res.data || !res.data.audio) throw new Error('No audio came back');
    return res.data.audio;
  };

  if (G.addEventListener) {
    G.addEventListener('pagehide', () => St.flush());
    G.addEventListener('visibilitychange', () => { if (G.document && G.document.visibilityState === 'hidden') St.flush(); });
    G.addEventListener('online', () => { if (St.sync.user) { St.dirty.family = true; St.pushNow(); } });
    G.addEventListener('offline', () => { if (St.sync.user) setStatus('offline'); });
  }
})();
