/* ui.js — screens and interaction */
(function () {
  const TT = window.TT, E = TT.engine, St = TT.store, esc = TT.esc, W = TT.weekly;
  const app = document.getElementById('app');
  const UI = (TT.ui = { view: 'boot', p: {} });
  const AVATARS = ['🦊', '🐼', '🐯', '🐸', '🐨', '🦁', '🐙', '🦄', '🐧', '🐢', '🐰', '🐶', '🦉', '🐳'];
  const COL = { maths: 'var(--c-maths)', phonics: 'var(--c-phonics)', spelling: 'var(--c-spelling)', grammar: 'var(--c-grammar)', reading: 'var(--c-reading)', reasoning: 'var(--c-reasoning)' };
  const ICON = { maths: '1+2', phonics: 'sh', spelling: 'abc', grammar: '?!', reading: 'Aa', reasoning: '◆▲' };
  const now = () => Date.now();
  const fam = () => St.data.family;
  const kid = () => St.child(UI.childId);
  const prog = () => St.prog(UI.childId);
  const plain = (h) => String(h || '').replace(/<span class="frac"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, ' $1/$2 ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/ ([?.,])/g, '$1').trim();

  /* ---------------- read-aloud ---------------- */
  // Two voices: a natural Google voice (through the family's Firebase project) when signed in, and the
  // device's own voice as a backup (offline, device-only mode, or if the natural voice can't be reached).
  const tts = (TT.tts = { dev: typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined', voice: null, voices: [], clips: new Map(), seq: 0, downAt: 0 });
  TT.CLOUD_VOICES = [['Aoede', 'Aoede (woman)'], ['Kore', 'Kore (woman)'], ['Leda', 'Leda (woman)'], ['Puck', 'Puck (man)'], ['Charon', 'Charon (man)']];
  tts.cloudOn = () => !!(St.data && St.config() && St.sync.user && fam().voice.cloud !== false && Date.now() - tts.downAt > 5 * 60000);
  Object.defineProperty(tts, 'ok', { get: () => tts.cloudOn() || tts.dev });
  // device voices: prefer clear British voices; Apple's novelty and older "Eloquence" voices come last
  const vScore = (v) => (/en[-_]GB/i.test(v.lang) ? 40 : /en[-_](AU|IE|NZ)/i.test(v.lang) ? 12 : 0) + (/natural|neural|online|premium|enhanced/i.test(v.name) ? 30 : 0)
    + (/google uk english|serena|kate|martha|libby|sonia|stephanie|daniel|arthur|jamie|oliver|ryan|maisie/i.test(v.name) ? 15 : 0)
    - (/grandma|grandpa|rocko|bad news|good news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|junior|ralph/i.test(v.name) ? 60 : /\b(eddy|flo|reed|sandy|shelley|fred|kathy)\b/i.test(v.name) ? 20 : 0);
  tts.load = () => {
    if (!tts.dev) return;
    tts.voices = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => vScore(b) - vScore(a));
    const want = St.data && fam().voice && fam().voice.uri;
    tts.voice = tts.voices.find((v) => v.voiceURI === want) || tts.voices[0] || null;
  };
  tts.clean = (t) => String(t).replace(/□|▢/g, ' box ').replace(/_{2,}/g, ' blank ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/−/g, ' minus ').replace(/ = /g, ' equals ').replace(/ \+ /g, ' plus ').replace(/£(\d+)\.(\d\d)/g, '£$1 $2').replace(/(\d)\s?cm²/g, '$1 square centimetres').replace(/°C/g, ' degrees').replace(/°/g, ' degrees').replace(/\bY(\d)\b/g, 'Year $1').replace(/\s+/g, ' ').trim();
  const rate = () => (St.data && fam().voice && Number(fam().voice.rate)) || 0.9;
  function devSpeak(text) {
    if (!tts.dev || !text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB'; u.rate = rate(); u.pitch = 1.05;
      if (tts.voice) u.voice = tts.voice;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  // one <audio> element, "unlocked" by the first tap, because iPads and Kindles only allow sound after a tap
  const audio = typeof Audio !== 'undefined' ? new Audio() : null;
  const silentWav = () => { const n = 400, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
  let unlocked = false;
  const unlock = () => { if (unlocked || !audio) return; unlocked = true; try { audio.src = silentWav(); const p = audio.play(); if (p && p.catch) p.catch(() => { unlocked = false; }); } catch (e) { unlocked = false; } };
  ['pointerdown', 'touchend', 'keydown'].forEach((ev) => document.addEventListener(ev, unlock, true));
  if (audio) { audio.preservesPitch = true; audio.webkitPreservesPitch = true; }
  // clips are kept in memory and in the browser's cache, so each phrase is fetched once per device
  const clipKey = (text) => (fam().voice.cloudVoice || 'Aoede') + '|' + text;
  function clip(text) {
    const k = clipKey(text);
    if (tts.clips.has(k)) return tts.clips.get(k);
    const p = (async () => {
      const ck = 'https://tts.cache/' + encodeURIComponent(k);
      let blob = null;
      try { if (window.caches) { const r = await (await caches.open('tts-v1')).match(ck); if (r) blob = await r.blob(); } } catch (e) {}
      if (!blob) {
        const b64 = await St.speakCloud({ text, voice: fam().voice.cloudVoice || 'Aoede' });
        const bin = atob(b64), u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        blob = new Blob([u8], { type: 'audio/mpeg' });
        try { if (window.caches) await (await caches.open('tts-v1')).put(ck, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } })); } catch (e) {}
      }
      return URL.createObjectURL(blob);
    })();
    tts.clips.set(k, p);
    p.catch(() => tts.clips.delete(k));
    return p;
  }
  function cloudFailed(e) {
    const code = String((e && e.code) || '');
    if (/resource-exhausted/.test(code)) { tts.downAt = Date.now(); if (!tts.warned) { tts.warned = true; toast("Today's read-aloud limit is used up, so the device voice is being used."); } }
    else if (/not-found|unavailable|internal|permission|unauthenticated|failed-precondition/.test(code) || !navigator.onLine) tts.downAt = Date.now();
    tts.lastError = code || (e && e.message) || 'error';
  }
  tts.speak = (t) => {
    if (!t) return;
    const text = tts.clean(t).slice(0, 500);
    if (!text) return;
    tts.stop();
    const my = ++tts.seq;
    if (!tts.cloudOn() || !audio) return devSpeak(text);
    clip(text).then((url) => {
      if (my !== tts.seq) return;
      audio.onended = null; audio.src = url; audio.playbackRate = Math.max(0.6, Math.min(1.3, rate() / 0.9));
      const p = audio.play(); if (p && p.catch) p.catch(() => { if (my === tts.seq) devSpeak(text); });
    }).catch((e) => { cloudFailed(e); if (my === tts.seq) devSpeak(text); });
  };
  // say several parts one after another with a pause between (weekly spellings: word … sentence … word)
  function devSpeakThen(text, done) {
    if (!tts.dev) return setTimeout(done, 300);
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-GB'; u.rate = rate(); u.pitch = 1.05; if (tts.voice) u.voice = tts.voice;
      let fired = false; const once = () => { if (!fired) { fired = true; done(); } };
      u.onend = once; u.onerror = once; setTimeout(once, 1500 + text.length * 120); // some browsers never fire onend
      speechSynthesis.speak(u);
    } catch (e) { setTimeout(done, 300); }
  }
  tts.speakParts = (parts, gap) => {
    parts = (parts || []).map((p) => tts.clean(p || '').slice(0, 500)).filter(Boolean);
    if (!parts.length) return;
    if (parts.length === 1) return tts.speak(parts[0]);
    tts.stop();
    const my = ++tts.seq, pause = gap == null ? 900 : gap;
    const cloud = tts.cloudOn() && audio, clips = cloud ? parts.map((p) => clip(p)) : null;
    if (clips) clips.forEach((c) => c.catch(() => {}));
    let i = 0;
    const next = () => {
      if (my !== tts.seq || i >= parts.length) return;
      const k = i++, text = parts[k];
      const done = () => { if (my === tts.seq && i < parts.length) setTimeout(next, pause); };
      if (!clips) return devSpeakThen(text, done);
      clips[k].then((url) => {
        if (my !== tts.seq) return;
        audio.onended = () => { audio.onended = null; done(); };
        audio.src = url; audio.playbackRate = Math.max(0.6, Math.min(1.3, rate() / 0.9));
        const p = audio.play(); if (p && p.catch) p.catch(() => { audio.onended = null; if (my === tts.seq) devSpeakThen(text, done); });
      }).catch((e) => { cloudFailed(e); if (my === tts.seq) devSpeakThen(text, done); });
    };
    next();
  };
  tts.prefetchParts = (parts) => (parts || []).forEach((p) => tts.prefetch(p));
  // fetch a clip ahead of time (the next question), without playing it
  tts.prefetch = (t) => { if (!t || !tts.cloudOn() || !audio) return; const text = tts.clean(t).slice(0, 500); if (text) clip(text).catch(cloudFailed); };
  tts.stop = () => { tts.seq++; try { if (audio) { audio.onended = null; if (!audio.paused) audio.pause(); } } catch (e) {} try { tts.dev && speechSynthesis.cancel(); } catch (e) {} };
  if (tts.dev) { tts.load(); speechSynthesis.onvoiceschanged = tts.load; }

  /* ---------------- helpers ---------------- */
  const toast = (msg, ms) => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms || 2600); };
  const starPop = (s) => { const d = document.createElement('div'); d.className = 'starpop'; d.textContent = s || '⭐'; document.body.appendChild(d); setTimeout(() => d.remove(), 1000); };
  const confetti = () => { const box = document.createElement('div'); box.className = 'confetti'; const cs = ['#ffc93c', '#ff6b5a', '#2f6fed', '#12a150', '#7c4ddb']; for (let i = 0; i < 40; i++) { const x = document.createElement('i'); x.style.left = Math.random() * 100 + 'vw'; x.style.background = cs[i % cs.length]; x.style.animationDelay = Math.random() * 0.8 + 's'; box.appendChild(x); } document.body.appendChild(box); setTimeout(() => box.remove(), 3600); };
  const top = (left, title, right) => `<header class="top"><div class="in">${left || ''}<div class="title">${title || ''}</div><div class="spacer"></div>${right || ''}</div></header>`;
  const back = (act) => `<button class="iconbtn" data-a="${act || 'home'}" aria-label="Back">←</button>`;
  const syncDot = () => (St.config() ? `<span class="chip small" title="Sync"><span class="syncdot ${St.sync.status}"></span>${St.sync.status === 'synced' ? 'Synced' : St.sync.status === 'syncing' || St.sync.status === 'loading' ? 'Syncing' : St.sync.status === 'offline' ? 'Offline' : St.sync.status === 'error' ? 'Sync problem' : ''}</span>` : '');
  const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
  const fmtDate = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const minutes = (ms) => Math.max(1, Math.round(ms / 60000));
  function go(view, p) { tts.stop(); UI.view = view; UI.p = p || {}; render(); window.scrollTo(0, 0); }
  UI.go = go;
  function render() {
    const v = VIEWS[UI.view] || VIEWS.profiles;
    app.innerHTML = v();
    const after = AFTER[UI.view]; if (after) after();
  }
  UI.render = render;

  /* ---------------- views ---------------- */
  const VIEWS = {}, AFTER = {}, A = {};

  VIEWS.boot = () => `<div class="wrap center" style="padding-top:20vh">${TT.S.pip()}<h2>Loading…</h2></div>`;

  VIEWS.signin = () => {
    const p = UI.p, mode = p.mode || 'in';
    return `${top('', 'Learning Tutor')}<div class="wrap"><div class="signin">
      <div class="center">${TT.S.pip()}</div>
      <h1 class="center">${mode === 'up' ? 'Create your family account' : mode === 'reset' ? 'Reset your password' : 'Family sign in'}</h1>
      <p class="muted center">${mode === 'up' ? 'One account for the whole family. Use it on every device so progress stays in sync.' : mode === 'reset' ? 'We will email you a link to choose a new password.' : 'Sign in once on each device. It will stay signed in.'}</p>
      <form id="sf">
        <div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="username" required value="${esc(p.email || '')}"></div>
        ${mode !== 'reset' ? `<div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" minlength="6" required></div>` : ''}
        <p class="err" id="err">${esc(p.err || '')}</p>
        <button class="btn primary big" type="submit">${mode === 'up' ? 'Create account' : mode === 'reset' ? 'Send reset email' : 'Sign in'}</button>
      </form>
      <div class="row" style="justify-content:center;margin-top:12px">
        ${mode !== 'in' ? '<button class="link" data-a="signmode" data-m="in">I already have an account</button>' : '<button class="link" data-a="signmode" data-m="up">Create a family account</button><button class="link" data-a="signmode" data-m="reset">Forgot password?</button>'}
      </div>
      <p class="center small muted" style="margin-top:22px">${St.sync.status === 'error' ? esc(St.sync.error) + '<br>' : ''}<button class="link" data-a="localmode">Use on this device only, without syncing</button></p>
    </div></div>`;
  };
  AFTER.signin = () => {
    const f = document.getElementById('sf');
    f.onsubmit = async (e) => {
      e.preventDefault();
      const mode = UI.p.mode || 'in', em = f.querySelector('#em').value.trim(), pw = (f.querySelector('#pw') || {}).value;
      const err = f.querySelector('#err'); err.textContent = 'Please wait…';
      const res = mode === 'up' ? await St.signUp(em, pw) : mode === 'reset' ? await St.resetPw(em) : await St.signIn(em, pw);
      if (res) { err.textContent = res; return; }
      if (mode === 'reset') { UI.p = { mode: 'in', email: em, err: 'Check your email for a reset link.' }; render(); }
    };
  };
  A.signmode = (el) => { UI.p = { mode: el.dataset.m, email: (document.getElementById('em') || {}).value }; render(); };
  A.localmode = () => { try { sessionStorage.setItem('tutor.local', '1'); } catch (e) {} UI.localOnly = true; start(); };

  /* setup */
  VIEWS.setup = () => {
    const p = UI.p, step = p.step || 1;
    if (step === 1) return `${top('', fam().pin && UI.afterPin ? 'Change PIN' : 'Welcome')}<div class="wrap"><div class="hero">${TT.S.pip('happy')}<div class="speech">${UI.afterPin ? 'Choose a new PIN for the grown-ups area.' : "Hello! I'm Pip. Let's set things up for your family. It takes about two minutes."}</div></div>
      <div class="panel"><h3>${p.confirm ? 'Type the PIN again to check' : 'Choose a grown-ups PIN'}</h3><p class="muted">The PIN keeps the grown-ups area (progress, settings and marking) away from little fingers. Pick 4 numbers you'll remember.</p>
      <div class="pinpad">${pinDots(p.confirm ? p.pin2 || '' : p.pin1 || '')}${pinKeys('setpin')}</div></div></div>`;
    if (step === 2) return `${top('', 'Add your children')}<div class="wrap">
      <div class="panel"><h3>Who is learning?</h3>${(fam().children || []).map((c) => `<div class="row" style="padding:6px 0"><span style="font-size:34px">${c.avatar}</span><b>${esc(c.name)}</b><span class="pill">${TT.yearName(c.year)}</span></div>`).join('') || '<p class="muted">No one yet.</p>'}</div>
      ${childForm(p)}
      ${(fam().children || []).length ? '<button class="btn primary big" data-a="setupdone">All done, let\'s go!</button>' : ''}</div>`;
    return '';
  };
  const childForm = (p, c) => `<form class="panel" id="cf"><h3>${c ? 'Edit ' + esc(c.name) : 'Add a child'}</h3>
    <div class="field"><label for="cn">First name or nickname</label><input id="cn" maxlength="20" required value="${esc(c ? c.name : '')}" autocomplete="off"></div>
    <div class="field"><label for="cy">School year now</label><select id="cy">${[0, 1, 2, 3, 4, 5, 6].map((y) => `<option value="${y}" ${(c ? TT.childYear(c) : p.year != null ? p.year : 1) === y ? 'selected' : ''}>${TT.yearName(y)}</option>`).join('')}</select><span class="small muted">They move up automatically every 1 September.</span></div>
    <div class="field"><label>Picture</label><div class="avatars">${AVATARS.map((a) => `<button type="button" data-a="pickav" data-v="${a}" class="${(p.av || (c && c.avatar) || '🦊') === a ? 'on' : ''}">${a}</button>`).join('')}</div></div>
    <button class="btn blue" type="submit">${c ? 'Save' : 'Add child'}</button></form>`;
  AFTER.setup = () => {
    const f = document.getElementById('cf');
    if (f) f.onsubmit = (e) => { e.preventDefault(); const name = f.querySelector('#cn').value.trim(); if (!name) return; St.addChild({ name, year: Number(f.querySelector('#cy').value), avatar: UI.p.av || '🦊' }); UI.p = { step: 2 }; render(); };
  };
  A.pickav = (el) => { UI.p.av = el.dataset.v; el.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el)); };
  A.setupdone = () => go('profiles');
  const pinDots = (v) => `<div class="pindots">${[0, 1, 2, 3].map((i) => `<i class="${i < v.length ? 'on' : ''}"></i>`).join('')}</div>`;
  const pinKeys = (act) => `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="k" data-a="${act}" data-v="${n}">${n}</button>`).join('')}<button class="k" data-a="${act}" data-v="del" aria-label="Delete">⌫</button><button class="k" data-a="${act}" data-v="0">0</button><button class="k" data-a="${act}" data-v="clr" aria-label="Clear">✕</button></div>`;
  A.setpin = (el) => {
    const p = UI.p, v = el.dataset.v, key = p.confirm ? 'pin2' : 'pin1';
    let cur = p[key] || '';
    if (v === 'del') cur = cur.slice(0, -1); else if (v === 'clr') cur = ''; else if (cur.length < 4) cur += v;
    p[key] = cur;
    if (cur.length === 4 && !p.confirm) { p.confirm = true; p.pin2 = ''; }
    else if (cur.length === 4 && p.confirm) {
      if (p.pin2 === p.pin1) {
        fam().pin = p.pin1; St.saveFamily();
        if (UI.afterPin) { const f = UI.afterPin; UI.afterPin = null; toast('PIN saved.'); return f(); }
        UI.p = { step: 2 };
      } else { toast("Those didn't match. Let's try again."); UI.p = { step: 1 }; }
    }
    render();
  };
  /* PIN gate */
  VIEWS.pin = () => `${top(back(UI.p.back || 'profiles'), 'Grown-ups only')}<div class="wrap"><div class="panel" style="margin-top:24px"><h2 class="center">Enter the PIN</h2>${pinDots(UI.p.v || '')}${pinKeys('pinkey')}<p class="center" style="margin-top:14px"><button class="link" data-a="forgotpin">Forgot the PIN?</button></p></div></div>`;
  const askPin = (then, backTo) => { if (!fam().pin || (UI.unlockedAt && now() - UI.unlockedAt < 10 * 60000)) return then(); UI.pinThen = then; go('pin', { back: backTo || 'profiles', v: '' }); };
  A.pinkey = (el) => {
    const v = el.dataset.v; let cur = UI.p.v || '';
    if (v === 'del') cur = cur.slice(0, -1); else if (v === 'clr') cur = ''; else if (cur.length < 4) cur += v;
    UI.p.v = cur;
    if (cur.length === 4) { if (cur === fam().pin) { UI.unlockedAt = now(); const f = UI.pinThen; UI.pinThen = null; return f ? f() : go('parent'); } toast('That is not the right PIN.'); UI.p.v = ''; }
    render();
  };
  A.forgotpin = () => go('forgotpin');
  VIEWS.forgotpin = () => `${top(back('profiles'), 'Reset the PIN')}<div class="wrap"><form class="panel" id="fp" style="margin-top:20px"><h3>Grown-up check</h3>
    ${St.sync.user ? `<p>Type the family account email to reset the PIN.</p><div class="field"><label for="fpv">Family email</label><input id="fpv" type="email" autocomplete="off"></div>` : '<p>To reset the PIN, type the answer to this sum: <b>23 × 17</b></p><div class="field"><label for="fpv">Answer</label><input id="fpv" inputmode="numeric" autocomplete="off"></div>'}
    <button class="btn blue" type="submit">Reset PIN</button><p class="err" id="fperr"></p></form></div>`;
  AFTER.forgotpin = () => { const f = document.getElementById('fp'); f.onsubmit = (e) => { e.preventDefault(); const v = f.querySelector('#fpv').value.trim().toLowerCase(); const ok = St.sync.user ? v === String(St.sync.user.email).toLowerCase() : v === '391'; if (!ok) { f.querySelector('#fperr').textContent = 'That is not right.'; return; } fam().pin = ''; St.saveFamily(); UI.afterPin = () => go('parent'); go('setup', { step: 1 }); }; };

  /* profiles */
  VIEWS.profiles = () => {
    const kids = fam().children;
    return `${top('', 'Learning Tutor', syncDot() + `<button class="iconbtn" data-a="parent" aria-label="Grown-ups">⚙︎</button>`)}<div class="wrap">
      <div class="hero">${TT.S.pip('happy')}<div class="speech">${greet()} Who is learning today?</div></div>
      <div class="profiles">${kids.map((c) => `<button class="profile" data-a="pick" data-id="${c.id}"><span class="av">${c.avatar}</span><span class="nm">${esc(c.name)}</span><br><span class="yr">${TT.yearName(TT.childYear(c))}</span></button>`).join('')}</div>
      <p class="center"><button class="btn ghost" data-a="parent">Grown-ups</button></p>
      ${St.sync.status === 'error' ? `<div class="banner">${esc(St.sync.error)}</div>` : ''}</div>`;
  };
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning!' : h < 18 ? 'Good afternoon!' : 'Good evening!'; };
  A.pick = (el) => { UI.childId = el.dataset.id; UI.unlockedAt = 0; go('home'); };
  A.parent = () => askPin(() => go('parent', { tab: (fam().children[0] || {}).id || 'family' }));

  /* child home */
  VIEWS.home = () => {
    const c = kid(); if (!c) return VIEWS.profiles();
    const pr = prog(), y = TT.childYear(c), stars = E.stars(pr), streak = E.streak(pr), subs = E.enabledSubjects(c);
    const todayN = pr.sessions.filter((s) => s.d === E.dayKey(now())).length;
    const tiles = subs.map((s) => {
      const lv = E.subjectLevel(pr, s, y), stt = E.subjectStats(pr, s);
      const upto = TT.skills.filter((k) => k.subj === s && k.y <= y + 1), m = upto.filter((k) => E.isM(pr.sk[k.id])).length;
      const placed = E.strandsCached(s).every((st) => pr.plS[s + '|' + st.name]);
      return `<button class="tile" style="background:${COL[s]}" data-a="practise" data-s="${s}"><span class="ic">${ICON[s]}</span><span><span class="nm">${TT.subjectById[s].short}</span><br><span class="lv">${placed && lv != null ? (lv > 6 ? 'All done!' : 'Working at ' + TT.yearName(lv)) : 'Find your level'}</span><span class="bar"><i style="width:${pct(m, upto.length)}%"></i></span></span></button>`;
    }).join('');
    const tests = TT.testsFor(c);
    return `${top(back('profiles'), `${c.avatar} ${esc(c.name)}`, `<span class="chip">⭐ ${stars}</span>`)}<div class="wrap">
      <div class="hero">${TT.S.pip(todayN ? 'happy' : '')}<div class="speech">${todayN ? `Brilliant, ${esc(c.name)}! You've done ${todayN} today. Want to do another?` : streak > 1 ? `${streak} days in a row! Let's keep it going.` : `Hi ${esc(c.name)}! Ready to learn something new?`}</div></div>
      <button class="btn primary big" data-a="practise">▶ Start today's practice</button>
      ${c.wk && c.wk.words && c.wk.words.length ? (() => { const sm = W.summary(pr, c.wk), when = W.whenText(c.wk, now()); return `<button class="btn big wkbtn" data-a="wk">📝 This week's spellings<span class="small">${sm.learnt} of ${sm.total} learnt${when ? ' · ' + when : ''}</span></button>`; })() : ''}
      ${showTables(c, pr) ? (() => { const s = TB.summary(pr); return `<button class="btn big ttbtn" data-a="tables">✖ Times tables<span class="small">${s.known} of ${s.total} known${s.due ? ` · ${s.due} to practise` : ''}</span></button>`; })() : ''}
      <div class="statrow"><span class="stat">⭐ <b>${stars}</b> stars</span><span class="stat">🔥 <b>${streak}</b> day streak</span><span class="stat">🎁 <b>${Math.floor(stars / E.STICKER_EVERY)}</b> stickers</span></div>
      <h2>Pick a subject</h2><div class="tiles">${tiles}
      ${tests.length ? `<button class="tile" style="background:var(--c-tests)" data-a="tests"><span class="ic">✎</span><span><span class="nm">Practice tests</span><br><span class="lv">${tests.length} available</span></span></button>` : ''}
      <button class="tile" style="background:var(--c-stickers)" data-a="stickers"><span class="ic">★</span><span><span class="nm">Sticker book</span><br><span class="lv">${E.STICKER_EVERY - (stars % E.STICKER_EVERY)} stars to the next one</span></span></button></div>
      ${!tts.ok ? '<div class="banner">Read-aloud is not available in this browser, so listening questions are switched off.</div>' : ''}</div>`;
  };
  A.home = () => go('home');
  A.profiles = () => go('profiles');

  /* stickers */
  VIEWS.stickers = () => { const st = E.stars(prog()), got = Math.floor(st / E.STICKER_EVERY); return `${top(back(), 'Sticker book')}<div class="wrap"><p class="muted" style="margin-top:16px">You get a new sticker every ${E.STICKER_EVERY} stars. You have ${st} stars.</p><div class="stickers">${E.STICKERS.map((s, i) => `<div class="stk ${i < got ? 'got' : 'locked'}">${i < got ? s : '?'}</div>`).join('')}</div></div>`; };
  A.stickers = () => go('stickers');

  /* ---------------- practice session ---------------- */
  A.practise = (el) => startSession(el && el.dataset.s);
  function startSession(subj) {
    const c = kid(), pr = prog();
    const noAudio = !tts.ok;
    const r = TT.R(), ctx = { noAudio, typing: !!c.settings.typing };
    const s = E.buildSession(c, pr, { subj, r, ctx });
    St.saveProg(c.id);
    if (!s.items.length) { toast('Nothing to practise here yet!'); return; }
    const y = TT.childYear(c);
    UI.ses = { id: TT.uid(), kind: 'practice', starsBefore: E.stars(pr), subj: subj || 'mixed', items: s.items, i: 0, start: now(), stars: 0, correct: 0, answered: 0, levelUps: [], jumps: [], log: [], tries: 0, st: {}, r, ctx: Object.assign({ year: y, child: c }, ctx), allow: (c.settings.autoRead ? 3 : 0) + (y <= 1 ? 2 : 0), placing: s.items.some((x) => x.mode === 'place'), checking: s.items.some((x) => x.mode === 'check') };
    if (!maybeLesson()) go('play');
  }
  const qTag = (it) => {
    const sk = TT.skillById[it.skillId], s = sk.subj;
    const lab = it.mode === 'place' ? 'Finding your level' : it.mode === 'check' ? 'Check-in: a harder one' : it.mode === 'review' ? 'Remember this?' : it.mode === 'stretch' ? 'Challenge!' : it.mode === 'scaffold' ? 'Warm-up' : it.mode === 'again' ? 'Another go' : it.mode === 'focus' ? 'From your test' : TT.subjectById[s].short;
    return `<span class="qtag" style="background:${COL[s]}">${lab}</span>`;
  };
  function qBody(q, withPassage) {
    let h = '';
    if (q.passage && withPassage) {
      // after a mistake, the words that prove the answer are marked in the passage itself
      const st = UI.ses && UI.ses.st, look = st && st.fb && st.fb.k === 'bad' && q.look ? esc(q.look) : '';
      h += `<div class="pwrap"><div class="passage ${q.passage.kind === 'poem' ? 'poem' : ''}" data-title="${esc(q.passage.title)}" tabindex="0"><h3>${esc(q.passage.title)}</h3><div class="kind">${esc(q.passage.kind)}</div>${q.passage.text.split('\n').map((l) => { const e = esc(l); return `<p>${look && e.includes(look) ? e.replace(look, () => `<mark>${look}</mark>`) : e}</p>`; }).join('')}</div><div class="pmore" aria-hidden="true">More below ▼</div></div>`;
    }
    const sayBtn = tts.ok ? `<button class="say" data-a="say" aria-label="Read it to me">🔊</button>` : '';
    let pr = q.ph || esc(q.prompt || '');
    if (!q.ph && q.big && q.prompt) { const b = String(q.big); if (q.prompt.trim() === b.trim()) pr = q.type === 'number' ? 'What number goes in the box?' : 'Look carefully.'; else if (q.prompt.includes(b)) pr = esc(q.prompt.replace(b, '').replace(/\s+([?.:])/g, '$1').trim()); }
    h += `<div class="qprompt">${sayBtn}<div>${pr}</div></div>`;
    if (q.sub) h += `<div class="qsub">${esc(q.sub)}</div>`;
    if (q.big != null && q.big !== '') h += `<div class="qbig ${q.bigCls || ''}">${esc(q.big)}</div>`;
    if (q.vis) h += `<div class="qvis">${q.vis}</div>`;
    return h;
  }
  function answerArea(q, state) {
    const S = state || {};
    if (q.type === 'choice') {
      const cls = (q.cls || '') + (q.options.length === 3 ? ' n3' : q.options.length >= 5 ? ' n5' : '');
      return `<div class="opts ${cls}">${q.options.map((o, i) => `<button class="opt ${S.sel === o.k ? 'sel' : ''} ${S.wrong && S.wrong.includes(o.k) ? 'wrong' : ''} ${S.reveal && o.k === q.answer ? 'right' : ''}" data-a="choose" data-k="${o.k}" ${S.lock || (S.wrong && S.wrong.includes(o.k)) ? 'disabled' : ''} aria-label="Option ${i + 1}">${o.h || esc(o.t)}</button>`).join('')}</div>`;
    }
    if (q.type === 'number') {
      const v = S.v || '';
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', q.decimal ? '.' : q.neg ? '−' : '', '0', '⌫'];
      return `<div class="answerbox">${q.prefix ? `<span>${esc(q.prefix)}</span>` : ''}<span id="nv">${v ? esc(v) : '<span class="ph">?</span>'}</span>${q.unit ? `<span class="muted" style="font-size:26px">${esc(q.unit)}</span>` : ''}</div>
        ${S.lock ? '' : `<div class="keypad">${keys.map((k) => (k ? `<button class="k" data-a="nkey" data-v="${k}" ${S.lock ? 'disabled' : ''}>${k}</button>` : '<span></span>')).join('')}<button class="k go" data-a="ncheck" ${S.lock ? 'disabled' : ''}>${UI.ses && UI.ses.kind === 'test' ? 'Save answer' : 'Check ✓'}</button></div>`}`;
    }
    if (q.type === 'text') return `<input class="textin" id="ti" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${esc(S.v || '')}" ${S.lock ? 'disabled' : ''} aria-label="Your answer"><div class="actions"><button class="btn primary" data-a="tcheck" ${S.lock ? 'disabled' : ''}>${UI.ses && (UI.ses.kind === 'test' || UI.ses.mock) ? 'Save answer' : 'Check ✓'}</button></div>`;
    if (q.type === 'tiles') {
      const used = S.used || [];
      return `<div class="built">${used.map((ti, j) => `<button class="ltile" data-a="untile" data-j="${j}" ${S.lock ? 'disabled' : ''}>${esc(q.tiles[ti])}</button>`).join('')}</div>
        <div class="tilepool">${q.tiles.map((t, ti) => `<button class="ltile ${used.includes(ti) ? 'used' : ''}" data-a="tile" data-t="${ti}" ${S.lock ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>
        <div class="actions"><button class="btn" data-a="tileclear" ${S.lock ? 'disabled' : ''}>Start again</button><button class="btn primary" data-a="tilecheck" ${S.lock || !used.length ? 'disabled' : ''}>${UI.ses && UI.ses.mock ? 'Save answer' : 'Check ✓'}</button></div>`;
    }
    if (q.type === 'order') {
      const used = S.used || [];
      return `<div class="ordered">${used.map((ix, j) => `<button class="otile" data-a="unorder" data-j="${j}" ${S.lock ? 'disabled' : ''}>${esc(q.shown[ix])}</button>`).join('') || '<span class="muted">Tap them in order</span>'}</div>
        <div class="tilepool">${q.shown.map((t, ix) => `<button class="otile ${used.includes(ix) ? 'ltile used' : ''}" data-a="order" data-i="${ix}" ${S.lock ? 'disabled' : ''}>${esc(t)}</button>`).join('')}</div>
        <div class="actions"><button class="btn" data-a="orderclear" ${S.lock ? 'disabled' : ''}>Start again</button><button class="btn primary" data-a="ordercheck" ${S.lock || used.length !== q.shown.length ? 'disabled' : ''}>Check ✓</button></div>`;
    }
    if (q.type === 'read') return `<p class="center muted">Grown-up: did they read it correctly?</p><div class="actions"><button class="btn danger big" style="width:auto" data-a="readmark" data-v="no">✗ Not yet</button><button class="btn primary big" style="width:auto" data-a="readmark" data-v="yes">✓ Read it</button></div>`;
    return '';
  }

  /* ---------------- teaching ---------------- */
  const stepList = (l, cls) => `<ol class="steps ${cls || ''}">${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
  const skillName = (id) => TT.skillById[id].title.replace(/ \(set (\d+)\).*$/, ' (set $1)');
  // a worked example to go with the lesson: a question of the same kind, with its working and answer
  function lessonExample(id, r, ctx) {
    const sk = TT.skillById[id];
    if (sk.subj === 'phonics' || /^(s\.y\d+\.(cew|list|days)|r\.p\.)/.test(id)) return null;
    for (let i = 0; i < 8; i++) { const q = E.gen(sk, r, Object.assign({}, ctx, { noAudio: true, typing: false })); if (q && !Array.isArray(q) && ['choice', 'number', 'order', 'text'].includes(q.type)) return q; }
    return null;
  }
  // how this question is worked out: step-by-step working if there is some, else its explanation
  const workFor = (id, q) => TT.working(id, q) || (q.explain && !/^(The answer is|Answer:|It is spelt)/.test(q.explain) ? [q.explain] : null);
  const ansHtml = (q) => { if (q.type !== 'choice') return esc(TT.answerText(q)); const o = q.options.find((x) => x.k === q.answer) || {}; return o.h || esc(o.t); };
  VIEWS.lesson = () => {
    const s = UI.ses, L = s.lesson, sk = TT.skillById[L.id], ex = L.ex, how = TT.LESSONS[L.id];
    const w = ex && workFor(L.id, ex);
    return `<header class="top"><div class="in qtop"><button class="iconbtn" data-a="quit" aria-label="Stop">✕</button><div class="prog"><i style="width:${pct(s.i, s.items.length)}%"></i></div><span class="chip">⭐ ${s.stars}</span></div></header>
      <div class="wrap"><div class="qcard lesson"><span class="qtag" style="background:${COL[sk.subj]}">${L.again ? 'How to do it' : 'Something new'}</span>
      <div class="qprompt">${tts.ok ? '<button class="say" data-a="lessonsay" aria-label="Read it to me">🔊</button>' : ''}<div><b>${esc(skillName(L.id))}</b></div></div>
      ${stepList(how)}
      ${ex ? `<div class="example"><h3>Watch one</h3>${qBody(ex).replace(/<button class="say"[^>]*>.*?<\/button>/, '')}${L.show ? `${w ? stepList(w, 'work') : ''}<p class="exans">Answer: <b>${ansHtml(ex)}</b></p>` : `<button class="btn blue" data-a="lessonshow">Show me how it's done</button>`}</div>` : ''}
      <div class="actions"><button class="btn primary big" data-a="lessongo">My turn!</button></div></div></div>`;
  };
  AFTER.lesson = () => { const s = UI.ses, L = s.lesson; if (!L.spoken) { L.spoken = true; if (tts.ok && kid().settings.autoRead) A.lessonsay(); } };
  A.lessonsay = () => { const L = UI.ses.lesson; tts.speakParts([skillName(L.id)].concat(TT.LESSONS[L.id]), 500); };
  A.lessonshow = () => {
    const s = UI.ses, L = s.lesson; L.show = true; render();
    if (tts.ok && kid().settings.autoRead) { const w = workFor(L.id, L.ex); tts.speakParts((w || []).concat('The answer is ' + (plain(ansHtml(L.ex)) || 'this one')), 500); }
  };
  A.lessongo = () => { const s = UI.ses, id = s.lesson.id; tts.stop(); E.lessonSeen(prog(), id, now()); St.saveProg(kid().id); s.lesson = null; s.st.shownAt = 0; go('play'); };
  // before showing question i: is it the first time they have met this skill?
  function maybeLesson() {
    const s = UI.ses, it = s.items[s.i];
    if (s.kind !== 'practice' || !E.needsLesson(prog(), it) || kid().settings.lessons === false) return false;
    s.lesson = { id: it.skillId, ex: lessonExample(it.skillId, s.r, s.ctx) }; go('lesson'); return true;
  }
  // "Show me how" during a question: the steps appear, and the answer then counts as helped rather than right first time
  A.how = () => { const s = UI.ses, st = s.st; st.how = !st.how; if (st.how) { st.helped = true; if (tts.ok && kid().settings.autoRead) tts.speakParts(TT.LESSONS[s.items[s.i].skillId], 400); } render(); };

  VIEWS.play = () => {
    const s = UI.ses, it = s.items[s.i], q = it.q;
    const st = s.st || (s.st = {});
    const canHelp = !['place', 'check'].includes(it.mode) && TT.LESSONS[it.skillId] && !st.lock;
    const fb = st.fb ? `<div class="fb ${st.fb.k}">${st.fb.h}</div>` : '';
    return `<header class="top"><div class="in qtop"><button class="iconbtn" data-a="quit" aria-label="Stop">✕</button><div class="prog"><i style="width:${pct(s.i, s.items.length)}%"></i></div><span class="chip">⭐ ${s.stars}</span></div></header>
      <div class="wrap"><div class="qcard">${qTag(it)}${s.placing && s.i === 0 ? '<div class="banner blue">Let\'s find your level! Some questions might be easy and some tricky. Just do your best.</div>' : s.checking && s.i === 0 ? '<div class="banner blue">Check-in time! A few harder questions to see if you\'re ready to jump ahead. Just do your best.</div>' : ''}${qBody(q, true)}<div id="aa">${answerArea(q, st)}</div>${canHelp && !st.how ? '<p class="center"><button class="link" data-a="how">💡 Show me how</button></p>' : ''}${canHelp && st.how ? `<div class="howbox"><h3>How to do it</h3>${stepList(TT.LESSONS[it.skillId])}</div>` : ''}${fb}
      ${st.next ? `<div class="actions"><button class="btn primary big" data-a="next">Next →</button></div>` : ''}</div></div>`;
  };
  /* a passage box: keeps its place between questions, shows when there is more to read, and jumps to the proof */
  function passageBox() {
    const el = document.querySelector('.passage'); if (!el) return;
    const t = el.dataset.title, m = el.querySelector('mark'), more = el.parentNode.querySelector('.pmore');
    if (!UI.pscroll || UI.pscroll.t !== t) UI.pscroll = { t, y: 0 };
    if (m) el.scrollTop = Math.max(0, m.offsetTop - 60); else el.scrollTop = UI.pscroll.y;
    const upd = () => { UI.pscroll.y = el.scrollTop; if (more) more.classList.toggle('on', el.scrollHeight - el.scrollTop - el.clientHeight > 24); };
    el.onscroll = upd; upd();
  }
  AFTER.play = () => {
    passageBox();
    const s = UI.ses, it = s.items[s.i], q = it.q, c = kid();
    if (!s.st.shownAt) s.st.shownAt = now();
    if (!s.st.spoken) { s.st.spoken = true; if (tts.ok && (q.speak || (c.settings.autoRead && q.type !== 'read'))) tts.speak(q.say || plain(q.ph) || q.prompt); }
    const nx = s.items[s.i + 1]; if (nx && nx.q && (nx.q.speak || (c.settings.autoRead && nx.q.type !== 'read'))) tts.prefetch(nx.q.say || plain(nx.q.ph) || nx.q.prompt);
    const ti = document.getElementById('ti');
    if (ti && !s.st.lock) { ti.focus(); ti.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); A.tcheck(); } }; ti.oninput = () => (s.st.v = ti.value); }
  };
  A.say = () => { const q = curQ(); if (UI.ses.kind === 'weekly' && q.sayParts && q.mode !== 'choose') return tts.speakParts(q.sayParts); tts.speak(q.say || plain(q.ph) || q.prompt); };
  const curQ = () => (UI.ses.kind === 'test' ? UI.ses.items[UI.ses.i].q : UI.ses.items[UI.ses.i].q);

  // generic answer handling
  A.choose = (el) => { if (UI.ses.kind === 'test') return testChoose(el.dataset.k); submit(el.dataset.k, el); };
  A.nkey = (el) => { const s = UI.ses, st = s.st; let v = st.v || ''; const k = el.dataset.v; if (k === '⌫') v = v.slice(0, -1); else if (k === '−') v = v.startsWith('-') ? v.slice(1) : '-' + v; else if (k === '.') { if (!v.includes('.')) v = (v || '0') + '.'; } else if (v.replace(/[-.]/g, '').length < 9) v += k; st.v = v; const nv = document.getElementById('nv'); if (nv) nv.innerHTML = v ? esc(v) : '<span class="ph">?</span>'; if (s.kind === 'test') s.ans[s.i] = v; };
  A.ncheck = () => { const st = UI.ses.st; if (!st.v) return; if (UI.ses.kind === 'test') return testSave(st.v); submit(st.v); };
  A.tcheck = () => { const ti = document.getElementById('ti'); const v = ti ? ti.value.trim() : ''; if (!v) return; UI.ses.st.v = v; if (UI.ses.kind === 'test') return testSave(v); submit(v); };
  A.tile = (el) => { const st = UI.ses.st; st.used = (st.used || []).concat(Number(el.dataset.t)); rerenderAnswer(); };
  A.untile = (el) => { const st = UI.ses.st; st.used.splice(Number(el.dataset.j), 1); rerenderAnswer(); };
  A.tileclear = () => { UI.ses.st.used = []; rerenderAnswer(); };
  A.tilecheck = () => { const q = curQ(), st = UI.ses.st; submit((st.used || []).map((i) => q.tiles[i]).join('')); };
  A.order = (el) => { const st = UI.ses.st; st.used = (st.used || []).concat(Number(el.dataset.i)); rerenderAnswer(); };
  A.unorder = (el) => { const st = UI.ses.st; st.used.splice(Number(el.dataset.j), 1); rerenderAnswer(); };
  A.orderclear = () => { UI.ses.st.used = []; rerenderAnswer(); };
  A.ordercheck = () => { const q = curQ(), st = UI.ses.st; const resp = (st.used || []).map((i) => q.shown[i]); if (UI.ses.kind === 'test') return testSave(resp); submit(resp); };
  A.readmark = (el) => { if (UI.ses.kind === 'test') return testSave(el.dataset.v, true); submit(el.dataset.v); };
  function rerenderAnswer() { const aa = document.getElementById('aa'); if (aa) aa.innerHTML = answerArea(curQ(), UI.ses.st); }

  const PRAISE = ['Brilliant!', 'Well done!', 'Super!', 'Fantastic!', 'You got it!', 'Great thinking!', 'Amazing!', 'Spot on!'];
  function submit(resp, el) {
    if (UI.ses.kind === 'weekly') return wkSubmit(resp);
    const s = UI.ses, it = s.items[s.i], q = it.q, st = s.st, c = kid();
    if (st.lock) return;
    const ok = TT.check(q, resp);
    if (ok) {
      const first = s.tries === 0 && !st.helped, score = first ? 1 : 0.5;
      record(it, score, first ? now() - (st.shownAt || now()) : 0);
      st.lock = true; if (q.type === 'choice') { st.sel = resp; st.reveal = true; }
      if (first) { s.stars++; s.correct++; starPop(); }
      st.fb = { k: 'good', h: `<b class="fbh">${PRAISE[Math.floor(Math.random() * PRAISE.length)]}</b>${first ? '' : 'You worked it out.'}` };
      render();
      if (c.settings.autoRead && tts.ok) tts.speak(plain(st.fb.h));
      clearTimeout(s.adv); s.adv = setTimeout(() => { if (UI.view === 'play' && UI.ses === s) A.next(); }, q.type === 'choice' ? 1100 : 1300);
      return;
    }
    if (s.tries === 0 && c.settings.hints !== 'answer' && it.mode !== 'place' && it.mode !== 'check') {
      s.tries = 1;
      if (q.type === 'choice') st.wrong = (st.wrong || []).concat(resp);
      if (q.type === 'number' || q.type === 'text') st.v = '';
      if (q.type === 'tiles' || q.type === 'order') st.used = [];
      st.fb = { k: 'hint', h: `<b class="fbh">Not quite, try again.</b>${esc(q.hint || 'Have another look.')}` };
      render();
      const card = document.querySelector('.qcard'); card && card.classList.add('shake');
      if (tts.ok && c.settings.autoRead) tts.speak('Not quite. ' + (q.hint || ''));
      return;
    }
    record(it, 0);
    st.lock = true; st.reveal = true; if (q.type === 'choice') st.wrong = (st.wrong || []).concat(resp);
    const quiet = it.mode === 'place' || it.mode === 'check', opt = q.type === 'choice' && (q.options.find((o) => o.k === q.answer) || {});
    const ans = opt ? plain(opt.h) || TT.answerText(q) : TT.answerText(q), pic = opt && opt.h;
    if (quiet) st.fb = { k: 'bad', h: `<b class="fbh">That's OK!</b>The answer was ${pic ? 'the one shown in green' : '<b>' + esc(ans) + '</b>'}.` };
    else {
      const sk = TT.skillById[it.skillId], work = TT.working(it.skillId, q), how = TT.LESSONS[it.skillId];
      const given = q.type === 'choice' ? (q.options.find((o) => o.k === resp) || {}).t || '' : typeof resp === 'string' ? resp : '';
      const spelt = /\.(cew|list|days)/.test(it.skillId) && !/ /.test(ans) && given && TT.normText(given) !== TT.normText(ans) ? W.diff(given, ans) : null;
      const body = work ? stepList(work, 'work') : `${q.explain && !/^(The answer is|Answer:|It is spelt)/.test(q.explain) ? `<p>${esc(q.explain)}</p>` : ''}${q.look ? `<p class="look">Look back here: <q>${esc(q.look)}</q></p>` : ''}${how && !q.look ? `<p class="howt">Remember:</p>${stepList(how)}` : ''}`;
      const again = E.another(s, prog(), s.r, s.ctx);
      st.fb = { k: 'bad', h: `<b class="fbh">The answer is${/ /.test(ans) && /^[A-Z]/.test(ans) && !pic ? ':' : ''} ${pic ? 'the one in green' : spelt ? `<span class="wkans">${spelt.map((x) => (x.ok ? esc(x.ch) : `<mark>${esc(x.ch)}</mark>`)).join('')}</span>` : / /.test(ans) && /^[A-Z]/.test(ans) ? `<br>${esc(ans)}` : esc(ans)}${/[.!?]$/.test(ans) ? '' : '.'}</b>${body}${again ? '<p class="muted">You\'ll get another one like this in a moment.</p>' : ''}`,
        say: `The answer is ${pic ? 'the one in green' : ans}. ` + (work || [q.explain && !/^(The answer is|Answer:|It is spelt)/.test(q.explain) ? q.explain : ''].concat(q.look ? ['Look back here: ' + q.look] : how || [])).filter(Boolean).join(' ') };
    }
    st.next = true;
    render();
    if (tts.ok && c.settings.autoRead) tts.speak(st.fb.say || plain(st.fb.h));
  }
  function record(it, score, ms) {
    const s = UI.ses, c = kid(), pr = prog();
    s.answered++;
    const ev = E.answer(pr, it, score, s.id, now(), ms, s.allow);
    s.log.push({ skillId: it.skillId, score, ms });
    if (ev.jumped) { s.jumps.push(ev.jumped); setTimeout(() => { toast('🚀 You jumped ahead in ' + ev.jumped + '!'); confetti(); }, 300); }
    else if (ev.mastered) { s.levelUps.push(ev.mastered); setTimeout(() => { toast('⭐ Level up! ' + TT.skillById[ev.mastered].title.replace(/ \(set.*$/, '')); confetti(); }, 300); }
    const ad = E.adapt(s, pr, s.r, s.ctx);
    if (ad === 'up') setTimeout(() => toast("You're flying! Let's try something harder."), ev.mastered ? 2900 : 400);
    // a right first answer adds its star just after this, so count it here
    logSession(s, pr, score === 1 ? 1 : 0);
    St.saveProg(c.id);
  }
  const bonusOf = (s) => s.levelUps.length * 3 + s.jumps.length * 5;
  function logSession(s, pr, plus) {
    const t = now();
    E.saveSession(pr, { id: s.id, d: E.dayKey(s.start), t: s.start, u: t, ms: t - s.start, n: s.answered, c: s.correct + (plus || 0), st: s.stars + (plus || 0) + bonusOf(s), subj: s.subj, lv: s.levelUps, jp: s.jumps });
  }
  A.next = () => {
    const s = UI.ses; clearTimeout(s.adv);
    if (s.kind === 'weekly') return wkNext();
    if (s.i + 1 >= s.items.length) return finishSession();
    s.i++; s.tries = 0; s.st = {}; if (!maybeLesson()) render(); window.scrollTo(0, 0);
  };
  A.quit = () => { const s = UI.ses; clearTimeout(s && s.adv); tts.stop(); if (s && s.kind === 'tables') return ttFinish(); if (s && s.kind === 'weekly') { if (s.mock) return confirmBox('Stop the practice test? Your score will not be saved.', () => go('wk'), () => {}); return s.answered ? wkFinish() : go('wk'); } if (s && s.kind === 'test') return confirmBox('Stop this test? It will not be saved.', () => { clearInterval(s.timer); go('tests'); }, () => {}); if (s && s.answered) finishSession(); else go('home'); };
  function finishSession() {
    const s = UI.ses, c = kid(), pr = prog(), t = now();
    const bonus = bonusOf(s), before = s.starsBefore;
    logSession(s, pr);
    E.snapshot(pr, c, t);
    St.saveProg(c.id); St.flush();
    const after = E.stars(pr);
    s.newSticker = Math.floor(after / E.STICKER_EVERY) > Math.floor(before / E.STICKER_EVERY) ? E.STICKERS[(Math.floor(after / E.STICKER_EVERY) - 1) % E.STICKERS.length] : null;
    s.bonus = bonus;
    go('done');
    if (s.levelUps.length || s.jumps.length || s.newSticker) confetti();
  }
  VIEWS.done = () => {
    const s = UI.ses, c = kid();
    return `${top('', 'All done!')}<div class="wrap done">${TT.S.pip('happy')}
      <h1>Great work, ${esc(c.name)}!</h1>
      <div class="bigstars">⭐ ${s.stars + s.bonus}</div>
      <p class="muted">${s.correct} out of ${s.answered} right first time${s.bonus ? `, plus ${s.bonus} bonus stars for moving up` : ''}.</p>
      ${s.newSticker ? `<div class="banner" style="font-size:20px">You earned a new sticker! <span style="font-size:44px">${s.newSticker}</span></div>` : ''}
      ${s.jumps.length ? `<h3>You jumped ahead in:</h3><ul class="levelups">${s.jumps.map((j) => `<li>🚀 ${esc(j)}</li>`).join('')}</ul>` : ''}
      ${s.levelUps.length ? `<h3>You levelled up in:</h3><ul class="levelups">${s.levelUps.map((id) => `<li>⭐ ${esc(TT.skillById[id].title.replace(/ \(set.*$/, ''))}</li>`).join('')}</ul>` : ''}
      <div class="actions"><button class="btn primary big" style="max-width:420px" data-a="home">Back home</button></div></div>`;
  };

  /* ---------------- weekly spellings (the school's list) ---------------- */
  A.wk = () => go('wk');
  VIEWS.wk = () => {
    const c = kid(); if (!c) return VIEWS.profiles();
    const L = c.wk, pr = prog();
    if (!L || !L.words || !L.words.length) return `${top(back(), "This week's spellings")}<div class="wrap"><div class="hero">${TT.S.pip()}<div class="speech">No spellings yet. Ask a grown-up to add this week's words.</div></div></div>`;
    const sm = W.summary(pr, L), when = W.whenText(L, now());
    const msg = sm.learnt === sm.total ? `You know all ${sm.total} words! Try a practice test to be sure.` : sm.learnt ? `You've learnt ${sm.learnt} of your ${sm.total} words. Keep going!` : sm.started ? 'Great start! A little practice each day turns your words into stars ⭐' : `You have ${sm.total} words to learn this week. Let's start!`;
    return `${top(back(), "This week's spellings", when ? `<span class="chip">${when}</span>` : '')}<div class="wrap">
      <div class="hero">${TT.S.pip(sm.learnt === sm.total ? 'happy' : '')}<div class="speech">${msg}</div></div>
      <button class="btn primary big" data-a="wkgo">▶ Practise my words</button>
      ${tts.ok ? '<button class="btn blue big" data-a="wktest" style="margin-top:12px">✎ Practice test</button>' : '<div class="banner">Practice tests need read-aloud, which this browser cannot do. A grown-up can read the words out instead.</div>'}
      ${sm.last ? `<p class="center muted" style="margin-top:12px">Last practice test: <b>${sm.last.score} out of ${sm.last.max}</b> on ${fmtDate(sm.last.t)}.</p>` : ''}
      <h2>My words</h2>${tts.ok ? '<p class="small muted">Tap a word to hear it.</p>' : ''}
      <div class="wklist">${sm.words.map((x) => `<button class="wkw ${x.learnt ? 'got' : ''}" data-a="wksay" data-w="${esc(x.w)}"><span>${esc(x.w)}</span><span class="st">${x.learnt ? '⭐' : ''}</span></button>`).join('')}</div></div>`;
  };
  A.wksay = (el) => { const c = kid(), x = ((c.wk || {}).words || []).find((y) => y.w === el.dataset.w); if (x) tts.speakParts(W.sayParts(x)); };
  A.wkgo = () => wkStart(false);
  A.wktest = () => wkStart(true);
  function wkStart(mock) {
    const c = kid(), pr = prog(), r = TT.R(), y = TT.childYear(c);
    const items = mock ? W.buildTest(c, r) : W.buildPractice(c, pr, r);
    if (!items.length) return toast('No words to practise yet!');
    UI.ses = { id: TT.uid(), kind: 'weekly', starsBefore: E.stars(pr), mock, items, i: 0, start: now(), stars: 0, correct: 0, answered: 0, tries: 0, st: {}, r, ans: [], ctx: { year: y, typing: !!c.settings.typing, noAudio: !tts.ok, mock } };
    if (mock) items.forEach((it) => { it.q = W.question(r, it, 'test', UI.ses.ctx); tts.prefetchParts(it.q.sayParts); });
    go('wplay');
  }
  VIEWS.wplay = () => {
    const s = UI.ses, it = s.items[s.i], st = s.st;
    if (!it.q) it.q = W.question(s.r, it, W.modeFor(prog(), it, s.ctx), s.ctx);
    const q = it.q;
    const lab = s.mock ? `Practice test · word ${s.i + 1} of ${s.items.length}` : it.old ? 'From last week' : q.mode === 'look' ? 'Look, cover, write' : it.pre ? 'New word: have a go!' : "This week's spellings";
    const fb = st.fb ? `<div class="fb ${st.fb.k}">${st.fb.h}</div>` : '';
    let body;
    if (q.peek && !st.hidden) body = `<div class="qprompt">${tts.ok ? '<button class="say" data-a="say" aria-label="Say the word">🔊</button>' : ''}<div>Look carefully at this word. Say each letter. Then hide it and write it.</div></div><div class="qbig wkbig">${esc(q.answer)}</div>${q.sub ? `<div class="qsub">${esc(q.sub)}</div>` : ''}<div class="actions"><button class="btn primary big" data-a="wkhide">I'm ready: hide it</button></div>`;
    else body = qBody(q.peek ? Object.assign({}, q, { prompt: 'Now write it from memory.' }) : q) + `<div id="aa">${answerArea(q, st)}</div>${q.peek && !st.lock ? '<p class="center"><button class="link" data-a="wkpeek">Show me the word again</button></p>' : ''}`;
    return `<header class="top"><div class="in qtop"><button class="iconbtn" data-a="quit" aria-label="Stop">✕</button><div class="prog"><i style="width:${pct(s.i, s.items.length)}%"></i></div><span class="chip">${s.mock ? '✎ Test' : '⭐ ' + s.stars}</span></div></header>
      <div class="wrap"><div class="qcard"><span class="qtag" style="background:var(--c-spelling)">${lab}</span>${body}${fb}${st.next ? '<div class="actions"><button class="btn primary big" data-a="next">Next →</button></div>' : ''}</div></div>`;
  };
  AFTER.wplay = () => {
    const s = UI.ses, q = s.items[s.i].q, st = s.st;
    if (!st.spoken) { st.spoken = true; if (tts.ok) { if (q.peek) tts.speak(q.answer); else if (q.mode === 'choose') tts.speak(q.say); else tts.speakParts(q.sayParts || [q.say]); } }
    const nx = s.items[s.i + 1]; if (nx) tts.prefetchParts(nx.q ? (nx.q.peek ? [nx.q.answer] : nx.q.sayParts || [nx.q.say]) : W.sayParts(nx));
    const ti = document.getElementById('ti');
    if (ti && !st.lock) { ti.focus(); ti.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); A.tcheck(); } }; ti.oninput = () => (st.v = ti.value); }
  };
  A.wkhide = () => { UI.ses.st.hidden = true; render(); };
  A.wkpeek = () => { const st = UI.ses.st; st.hidden = false; st.peeks = (st.peeks || 0) + 1; st.v = ''; st.used = []; render(); };
  function wkSubmit(resp) {
    const s = UI.ses, it = s.items[s.i], q = it.q, st = s.st, c = kid(), pr = prog();
    if (st.lock) return;
    const ok = TT.check(q, resp);
    const given = q.type === 'choice' ? (q.options.find((o) => o.k === resp) || {}).t || '' : Array.isArray(resp) ? resp.join('') : String(resp || '');
    if (s.mock) {
      s.ans[s.i] = { w: it.w, given, ok }; s.answered++; if (ok) s.correct++;
      W.log(pr, it, ok ? 1 : 0, 'test'); St.saveProg(c.id);
      return wkNext();
    }
    if (ok) {
      const score = s.tries === 0 && !st.peeks ? 1 : 0.5;
      W.log(pr, it, score, q.mode); s.answered++;
      if (score === 1) { s.stars++; s.correct++; starPop(); }
      logWeekly(s, pr);
      st.lock = true; if (q.type === 'choice') { st.sel = resp; st.reveal = true; }
      st.fb = { k: 'good', h: `<b class="fbh">${PRAISE[Math.floor(Math.random() * PRAISE.length)]}</b>${score === 1 ? '' : 'You got there.'}` };
      St.saveProg(c.id); render();
      if (c.settings.autoRead && tts.ok) tts.speak(plain(st.fb.h));
      clearTimeout(s.adv); s.adv = setTimeout(() => { if (UI.view === 'wplay' && UI.ses === s) A.next(); }, 1200);
      return;
    }
    if (s.tries === 0 && c.settings.hints !== 'answer' && !it.pre) {
      s.tries = 1;
      if (q.type === 'choice') st.wrong = (st.wrong || []).concat(resp);
      if (q.type === 'text') st.v = '';
      if (q.type === 'tiles') st.used = [];
      st.fb = { k: 'hint', h: `<b class="fbh">Nearly! Try again.</b>${esc(q.hint || '')}` };
      render();
      const card = document.querySelector('.qcard'); card && card.classList.add('shake');
      if (tts.ok && q.mode !== 'choose') tts.speakParts(['Nearly! Try again.'].concat(q.sayParts || [it.w]), 600);
      return;
    }
    W.log(pr, it, 0, q.mode); s.answered++; logWeekly(s, pr); St.saveProg(c.id);
    st.lock = true; st.reveal = true; st.next = true;
    if (q.type === 'choice') st.wrong = (st.wrong || []).concat(resp);
    const d = W.diff(given, q.answer), marked = d.some((x) => !x.ok) && given;
    st.fb = { k: 'bad', h: `<b class="fbh">It's spelt <span class="wkans">${d.map((x) => (x.ok || !given ? esc(x.ch) : `<mark>${esc(x.ch)}</mark>`)).join('')}</span></b>${given ? `You wrote "${esc(given)}". ` : ''}${marked ? 'The tricky letters are highlighted. ' : ''}${it.pre ? "Let's learn this one." : "We'll come back to this word in a minute."}` };
    if ((it.rq || 0) < 2) s.items.splice(Math.min(s.items.length, s.i + 3), 0, { w: it.w, s: it.s, l: it.l, old: it.old, rq: (it.rq || 0) + 1, force: 'look' });
    render();
    if (tts.ok) tts.speak(`${it.w} is spelt: ${it.w.split('').join(', ')}.`);
  }
  function wkNext() {
    const s = UI.ses; clearTimeout(s.adv);
    if (s.i + 1 >= s.items.length) return wkFinish();
    s.i++; s.tries = 0; s.st = {}; render(); window.scrollTo(0, 0);
  }
  function logWeekly(s, pr) {
    const t = now();
    E.saveSession(pr, { id: s.id + (s.mock ? 't' : ''), d: E.dayKey(s.start), t: s.start, u: t, ms: t - s.start, n: s.answered, c: s.correct, st: s.mock ? 0 : s.stars, subj: 'spelling', lv: [], jp: [], wk: 1 });
  }
  function wkFinish() {
    const s = UI.ses, c = kid(), pr = prog(), t = now();
    if (s.done) return go('wdone');
    s.done = true;
    const before = s.starsBefore;
    if (s.mock) {
      const score = s.ans.filter((a) => a && a.ok).length, max = s.items.length;
      pr.tests.push({ id: s.id, test: W.TEST_ID, l: c.wk ? c.wk.id : '', t: s.start, u: t, secs: Math.round((t - s.start) / 1000), score, max, by: {}, st: score, words: s.ans.map((a) => (a ? [a.w, a.ok ? 1 : 0, a.ok ? '' : String(a.given).slice(0, 30)] : null)).filter(Boolean) });
    }
    logWeekly(s, pr);
    St.saveProg(c.id); St.flush();
    const after = E.stars(pr);
    s.newSticker = Math.floor(after / E.STICKER_EVERY) > Math.floor(before / E.STICKER_EVERY) ? E.STICKERS[(Math.floor(after / E.STICKER_EVERY) - 1) % E.STICKERS.length] : null;
    go('wdone');
    if (s.newSticker || (s.mock && s.correct === s.items.length)) confetti();
  }
  VIEWS.wdone = () => {
    const s = UI.ses, c = kid(), sm = c.wk ? W.summary(prog(), c.wk) : null;
    const sticker = s.newSticker ? `<div class="banner" style="font-size:20px">You earned a new sticker! <span style="font-size:44px">${s.newSticker}</span></div>` : '';
    const backBtn = '<div class="actions"><button class="btn primary big" style="max-width:420px" data-a="wk">Back to my spellings</button></div>';
    if (s.mock) {
      const sc = s.correct, max = s.items.length;
      return `${top('', 'Practice test')}<div class="wrap"><div class="done">${TT.S.pip('happy')}<h1>${sc} out of ${max}</h1><p class="muted">${sc === max ? 'Every word right. Brilliant!' : sc >= max * 0.7 ? 'Great work! Practise the ones you missed.' : 'Good try! Practising will help these words stick.'}</p>${sticker}</div>
        <div class="panel"><h3>Your words</h3><ul class="review">${s.ans.filter(Boolean).map((a) => `<li><span class="${a.ok ? 'ok' : 'no'}">${a.ok ? '✓' : '✗'}</span> <b>${esc(a.w)}</b>${a.ok ? '' : `<br><span class="muted">You wrote: ${esc(a.given || '(nothing)')}</span>`}</li>`).join('')}</ul></div>${backBtn}</div>`;
    }
    return `${top('', 'All done!')}<div class="wrap done">${TT.S.pip('happy')}<h1>Great work, ${esc(c.name)}!</h1><div class="bigstars">⭐ ${s.stars}</div>
      <p class="muted">${s.correct} out of ${s.answered} right first time.${sm ? (sm.learnt ? ` You know ${sm.learnt} of your ${sm.total} words now${sm.learnt === sm.total ? '. Amazing!' : '.'}` : ' Practise again tomorrow and your words will start turning into stars.') : ''}</p>${sticker}${backBtn}</div>`;
  };

  /* ---------------- times tables trainer ---------------- */
  const TB = TT.tables;
  const showTables = (c, pr) => { const y = TT.childYear(c), m = (c.settings.subjects || {}).maths; return m !== false && (y >= 2 || Object.keys(pr.tt || {}).length > 0); };
  // the grid: every fact twice (7 × 8 and 8 × 7), coloured by how well it is known
  function ttGrid(pr, o) {
    o = o || {};
    const cell = (a, b) => { const st = TB.state(TB.rec(pr, TB.key(a, b))), nw = o.fresh && o.fresh.includes(TB.key(a, b)), t = `${a} × ${b}: ${{ new: 'not met yet', learning: 'learning', nearly: 'nearly there', slow: 'right, but slow', known: 'known' }[st]}`; return o.tap ? `<button class="tc ${st}${nw ? ' nw' : ''}" data-a="ttcell" data-x="${a}" data-y="${b}" aria-label="${t}">${st === 'new' ? '' : a * b}</button>` : `<span class="tc ${st}${nw ? ' nw' : ''}" title="${t}">${st === 'new' ? '' : a * b}</span>`; };
    return `<div class="ttgrid"><span class="th">×</span>${TB.NUMS.map((n) => `<span class="th">${n}</span>`).join('')}${TB.NUMS.map((a) => `<span class="th">${a}</span>${TB.NUMS.map((b) => cell(a, b)).join('')}`).join('')}</div>
      <p class="small muted legend center"><span class="tk known"></span> known <span class="tk slow"></span> right but slow <span class="tk nearly"></span> nearly there <span class="tk learning"></span> learning <span class="tk"></span> not met yet</p>`;
  }
  A.tables = () => { UI.ttTable = 0; go('tables'); };
  VIEWS.tables = () => {
    const c = kid(), pr = prog(), s = TB.summary(pr), sel = UI.ttTable || 0, y = TT.childYear(c), tip = UI.p && UI.p.tip;
    const say = !Object.keys(pr.tt || {}).length ? "Let's see which facts you know already. Be as quick as you can!" : s.known === s.total ? 'You know them all! A quick round now and then keeps them sharp.' : `You know ${s.known} of ${s.total} facts.${s.due ? ` ${s.due} ${s.due === 1 ? 'is' : 'are'} ready to practise today.` : ''}`;
    return `${top(back(), 'Times tables')}<div class="wrap"><div class="hero">${TT.S.pip('happy')}<div class="speech">${say}</div></div>
      <button class="btn primary big col" data-a="ttstart">▶ ${sel ? `Practise the ${sel} times table` : 'Start a round'}<span class="small">about 3 minutes</span></button>
      <div class="chips" role="group" aria-label="Choose a times table"><button class="chipb ${sel ? '' : 'on'}" data-a="ttpick" data-t="0">Mix</button>${TB.NUMS.map((t) => `<button class="chipb ${sel === t ? 'on' : ''}" data-a="ttpick" data-t="${t}">${t}${s.tables[t].known === s.tables[t].total ? ' ✓' : ''}</button>`).join('')}</div>
      <div class="panel"><h3>Your times tables grid</h3>${ttGrid(pr, { tap: true })}${tip ? `<div class="howbox" id="tip"><b>${tip[0]} × ${tip[1]}</b>${stepList(TT.tableTip(tip[0], tip[1]))}</div>` : '<p class="center small muted">Tap a square to see how to work it out.</p>'}</div>
      ${y >= 3 ? '<button class="btn" data-a="testintro" data-id="ttc">Try the times tables check: 25 questions, 6 seconds each</button>' : ''}</div>`;
  };
  A.ttpick = (el) => { UI.ttTable = Number(el.dataset.t); render(); };
  A.ttcell = (el) => { const y = window.scrollY; UI.p = Object.assign({}, UI.p, { tip: [Number(el.dataset.x), Number(el.dataset.y)] }); render(); window.scrollTo(0, y); const t = document.getElementById('tip'); if (t && t.getBoundingClientRect().bottom > window.innerHeight) t.scrollIntoView({ block: 'end' }); };
  A.ttstart = () => {
    const c = kid(), pr = prog();
    UI.ses = Object.assign(TB.start({ table: UI.ttTable || 0 }), { id: TT.uid(), kind: 'tables', r: TT.R(), start: now(), starsBefore: E.stars(pr), known0: TB.summary(pr).known, answered: 0, correct: 0, stars: 0, st: {}, won: [], year: TT.childYear(c) });
    ttNext();
  };
  function ttNext() {
    const s = UI.ses; if (!s || s.kind !== 'tables') return;
    const q = TB.next(s, prog(), s.r, now());
    if (!q) return ttFinish();
    s.q = q; s.st = { shownAt: now() }; UI.view = 'ttplay'; render(); window.scrollTo(0, 0);
    if (tts.ok && kid().settings.autoRead) tts.speak(q.form === 'x' ? `${q.a} times ${q.b}` : q.form === 'd' ? `${q.a * q.b} divided by ${q.a}` : `${q.a} times what makes ${q.a * q.b}?`);
  }
  VIEWS.ttplay = () => {
    const s = UI.ses, q = s.q, st = s.st, fb = st.fb, big = q.text.replace('□', `<span class="ttans ${fb ? fb.k : ''}">${esc(st.v || (fb && fb.k === 'bad' ? q.answer : '')) || '&nbsp;'}</span>`);
    const tag = q.why === 'again' ? 'One more time' : q.why === 'new' ? 'Do you know this one?' : 'Times tables';
    return `<header class="top"><div class="in qtop"><button class="iconbtn" data-a="quit" aria-label="Stop">✕</button><div class="prog"><i style="width:${Math.min(100, pct(s.n - 1, s.max))}%"></i></div><span class="chip">⭐ ${s.stars}</span></div></header>
      <div class="wrap"><div class="qcard tt"><span class="qtag" style="background:var(--c-maths)">${tag}</span><div class="ttq">${big}</div>
      ${fb ? `<div class="fb ${fb.k}">${fb.h}</div>${fb.k === 'bad' ? '<div class="actions"><button class="btn primary big" data-a="ttgo">Next →</button></div>' : ''}` : `<div class="ttbar"><i style="animation-duration:${TB.limit(s.year)}s"></i></div><div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map((k) => `<button class="k ${k === '✓' ? 'ok' : ''}" data-a="ttkey" data-v="${k}" aria-label="${k === '✓' ? 'Check' : k === '⌫' ? 'Delete' : k}">${k}</button>`).join('')}</div>`}</div></div>`;
  };
  A.ttkey = (el) => {
    const s = UI.ses, st = s && s.st, k = el.dataset.v; if (!st || st.fb || UI.view !== 'ttplay') return;
    if (k === '✓') return st.v ? ttAnswer(Number(st.v)) : null;
    st.v = k === '⌫' ? (st.v || '').slice(0, -1) : ((st.v || '') + k).slice(0, 3);
    const a = document.querySelector('.ttans'); if (a) a.textContent = st.v || '\u00a0';
  };
  A.ttgo = () => ttNext();
  function ttAnswer(v) {
    const s = UI.ses, q = s.q, st = s.st, pr = prog(), ms = now() - st.shownAt, ok = v === q.answer;
    const res = TB.result(s, pr, q, ok, ms > 45000 ? 45000 : ms, s.year, now());
    s.answered++; if (ok) s.correct++;
    if (ok && s.correct % 2 === 0) s.stars++;
    if (res.known && !s.won.includes(q.k)) s.won.push(q.k);
    const fact = q.form === 'x' ? `${q.a} × ${q.b} = ${q.a * q.b}` : q.form === 'd' ? `${q.a * q.b} ÷ ${q.a} = ${q.b}` : `${q.a} × ${q.b} = ${q.a * q.b}`;
    if (ok) st.fb = { k: 'good', h: `<b class="fbh">${res.quick ? s.r.pick(['Yes!', 'Quick!', 'Spot on!', 'Got it!']) : 'Right! Can you get faster?'}</b>` };
    else st.fb = { k: 'bad', h: `<b class="fbh">${fact}</b>${stepList(q.form === 'x' ? TT.tableTip(q.a, q.b) : [`Think: ${q.a} times what makes ${q.a * q.b}?`].concat(TT.tableTip(q.a, q.b)))}<p class="muted">You'll see this one again in a moment.</p>` };
    ttSave(s, pr); render();
    if (ok) { const my = s.n; s.adv = setTimeout(() => { if (UI.ses === s && UI.view === 'ttplay' && s.n === my) ttNext(); }, res.quick ? 550 : 1000); }
    else if (tts.ok && kid().settings.autoRead) tts.speak(TT.tableTip(q.a, q.b).join(' ').replace(/×/g, 'times').replace(/=/g, 'is').replace(/−/g, 'take away'));
  }
  function ttSave(s, pr) {
    const t = now();
    E.saveSession(pr, { id: s.id, d: E.dayKey(s.start), t: s.start, u: t, ms: t - s.start, n: s.answered, c: s.correct, st: s.stars, subj: 'maths', lv: [], jp: [], tt: 1 });
    St.saveProg(kid().id);
  }
  function ttFinish() {
    const s = UI.ses, c = kid(), pr = prog(); clearTimeout(s.adv);
    if (!s.answered) return go('tables');
    ttSave(s, pr); s.credit = TB.creditSkills(pr, now()); St.saveProg(c.id); St.flush();
    go('ttdone'); if (TB.summary(pr).known > s.known0) confetti();
  }
  VIEWS.ttdone = () => {
    const s = UI.ses, pr = prog(), sm = TB.summary(pr), F = (k) => { const f = TB.byKey[k]; return `${f.a} × ${f.b} = ${f.a * f.b}`; }, weak = [...new Set(s.fresh)].filter((k) => !TB.known(TB.rec(pr, k)));
    return `${top('', 'Round finished')}<div class="wrap"><div class="done">${TT.S.pip('happy')}<h1>${s.correct} out of ${s.answered}</h1><p class="muted">+${s.stars} star${s.stars === 1 ? '' : 's'} · you know ${sm.known} of ${sm.total} facts${sm.known > s.known0 ? `, ${sm.known - s.known0} more than before` : ''}</p></div>
      ${weak.length ? `<div class="panel"><h3>Say these out loud three times</h3><div class="ttlist">${weak.map((k) => `<b>${F(k)}</b>`).join('')}</div></div>` : ''}
      <div class="panel"><h3>Your grid</h3>${ttGrid(pr, { fresh: s.won.filter((k) => TB.known(TB.rec(pr, k))) })}</div>
      <div class="actions"><button class="btn primary big" style="max-width:420px" data-a="ttstart">Another round</button><button class="btn" data-a="home">Home</button></div></div>`;
  };

  /* ---------------- tests ---------------- */
  A.tests = () => go('tests');
  VIEWS.tests = () => {
    const c = kid(), list = TT.testsFor(c).filter((t) => !t.audio || tts.ok), pr = prog(), bk = TT.bucksScore(pr.tests);
    const groups = [...new Set(list.map((t) => t.group))];
    return `${top(back(), 'Practice tests')}<div class="wrap">${groups.map((g) => `<h2 style="margin-top:20px">${esc(g)}</h2>${/Buckingham/.test(g) && bk ? bucksHtml(bk) : ''}<div class="testlist">${list.filter((t) => t.group === g).map((t) => { const last = pr.tests.filter((x) => x.test === t.id).slice(-1)[0]; return `<div class="testitem"><div><h3>${esc(t.name)}</h3><p>${esc(t.desc)}${last ? ` Last time: <b>${last.max ? last.score + '/' + last.max : '—'}</b> on ${fmtDate(last.t)}.` : ''}</p></div><button class="btn primary" data-a="testintro" data-id="${t.id}">Start</button></div>`; }).join('')}</div>`).join('') || '<p class="muted">No practice tests are switched on. A grown-up can turn them on in settings.</p>'}${groups.length ? '<p class="small muted" style="margin-top:18px">These papers were written for this app. They follow the parts and timings that schools and councils publish, but they are not real or official papers. Where the number of questions is not published, it is our best estimate.</p>' : ''}</div>`;
  };
  const bucksHtml = (b) => `<div class="banner blue"><b>Both papers together: ${b.total}%</b> (verbal ${b.verbal}%, counted as half; maths ${b.maths}% and non-verbal ${b.nonverbal}%, a quarter each). The real test turns marks into a score adjusted for age, where 121 is the qualifying score, so this percentage can't be compared with it.</div>`;
  A.testintro = (el) => go('testintro', { id: el.dataset.id });
  VIEWS.testintro = () => {
    const t = TT.testById[UI.p.id];
    const tips = { written: 'Read each passage, then write your answers on paper in full sentences. Use words from the passage to back them up. A grown-up marks them at the end.', paper: 'You can move between questions and change your answers before you finish.', adaptive: 'Each question is chosen for you. When you get one right, the next is harder. You cannot go back, so take your time.', timed: 'Each question disappears after 6 seconds. Type the answer and press Save. Do not worry if you miss one.', parent: 'Read each word out loud to your grown-up. Alien words are made-up words: just sound them out.', writing: 'You will need paper and a pencil. When the time is up, a grown-up will mark it with a checklist.' };
    return `${top(back('tests'), esc(t.name))}<div class="wrap"><div class="panel" style="margin-top:20px"><h2>${esc(t.name)}</h2><p>${esc(t.desc)}</p><div class="banner blue">${tips[t.style]}</div>${t.minutes ? `<p class="muted">Time: ${t.minutes} minutes${t.style === 'timed' ? ' (about)' : ''}.</p>` : ''}<button class="btn primary big" data-a="teststart" data-id="${t.id}">I'm ready, start!</button></div></div>`;
  };
  A.teststart = (el) => {
    const t = TT.testById[el.dataset.id], c = kid(), r = TT.R(), y = TT.childYear(c);
    if (t.style === 'writing') { const list = TT.WRITING[t.level]; UI.writing = { test: t, prompt: r.pick(list), start: now() }; return go('writing'); }
    if (t.style === 'written') { UI.written = { test: t, id: TT.uid(), parts: TT.writtenPaper(r, t, y, prog()), start: now() }; return go('written'); }
    let items = [];
    if (t.style === 'adaptive') items = [];
    else items = t.build(r, { year: y, prog: prog(), child: c });
    UI.ses = { id: TT.uid(), kind: 'test', def: t, items, i: 0, ans: [], start: now(), st: {}, r, lvl: Math.max(3, Math.min(6, y)), sec: 0, secN: 0, levels: [], used: new Set() };
    if (t.style === 'adaptive') {
      const s = UI.ses; s.queue = [];
      // reading passages come first and are not adaptive
      for (let k = 0; k < (t.passages || 0); k++) for (let g = 0; g < 20; g++) { const its = TT.passageItems(r, [Math.min(6, y + (k ? 1 : 0))], 5, 'Reading', prog()); if (!s.queue.some((x) => x.q.passage.title === its[0].q.passage.title)) { s.queue.push(...its); break; } }
      s.pre = s.queue.length; s.total = s.pre + t.sections.reduce((a, x) => a + x[2], 0);
      s.items.push(s.queue.length ? s.queue.shift() : TT.adaptiveNext(r, t, 0, s.lvl, prog(), s.used));
      if (t.sections[0][3]) s.secEnd = now() + t.sections[0][3] * 60000;
    }
    UI.ses.deadline = now() + t.minutes * 60000;
    UI.ses.timer = setInterval(testTick, 1000);
    if (t.style === 'timed') UI.ses.qDeadline = now() + t.perQ * 1000;
    go('test');
  };
  function testTick() {
    const s = UI.ses; if (!s || s.kind !== 'test' || UI.view !== 'test') return;
    const left = Math.max(0, (s.secEnd || s.deadline) - now());
    const el = document.getElementById('tmr'); if (el) { el.textContent = s.def.style === 'timed' ? Math.max(0, Math.ceil((s.qDeadline - now()) / 1000)) + 's' : `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}`; el.classList.toggle('low', left < 120000); }
    if (s.def.style === 'timed' && now() >= s.qDeadline) { testSave(s.st.v || '', true); return; }
    if (left <= 0) { if (s.secEnd) return nextSection(); toast("Time's up!"); finishTest(); }
  }
  VIEWS.test = () => {
    const s = UI.ses, t = s.def, it = s.items[s.i], q = it.q;
    const st = s.st, total = t.style === 'adaptive' ? s.total : s.items.length;
    if (st.v == null && s.ans[s.i] != null && t.style !== 'adaptive') { if (q.type === 'choice') st.sel = s.ans[s.i]; else st.v = s.ans[s.i]; }
    const nav = t.style === 'paper' ? `<div class="qnav">${s.items.map((_, j) => `<button class="${s.ans[j] != null && s.ans[j] !== '' ? 'done' : ''} ${j === s.i ? 'cur' : ''}" data-a="tgo" data-j="${j}">${j + 1}</button>`).join('')}</div>` : '';
    return `<header class="top"><div class="in qtop"><button class="iconbtn" data-a="quit" aria-label="Stop">✕</button><div class="prog"><i style="width:${pct(s.i, total)}%"></i></div><span class="chip timer" id="tmr">…</span></div></header>
      <div class="wrap"><div class="qcard"><span class="qtag" style="background:var(--c-tests)">${esc(it.sec || t.name)} · Question ${s.i + 1} of ${total}</span>${qBody(q, true)}<div id="aa">${answerArea(q, st)}</div>
      ${t.style === 'paper' ? `<div class="actions"><button class="btn" data-a="tprev" ${s.i === 0 ? 'disabled' : ''}>← Back</button><button class="btn blue" data-a="tnext">${s.i + 1 === s.items.length ? 'Review' : 'Next →'}</button></div>${nav}<div class="actions"><button class="btn primary" data-a="tfinish">Finish test</button></div>` : ''}
      ${t.style === 'adaptive' && st.sel ? '<div class="actions"><button class="btn primary big" data-a="tconfirm">Next →</button></div>' : ''}</div></div>`;
  };
  AFTER.test = () => { testTick(); passageBox(); const s = UI.ses, q = curQ(); if (q && q.speak && tts.ok && !s.st.spoken && !s.ans[s.i]) { s.st.spoken = true; tts.speak(q.say || q.speak); } AFTER.play2(); };
  AFTER.play2 = () => { const ti = document.getElementById('ti'); if (ti) { ti.focus(); ti.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); A.tcheck(); } }; } };
  function testChoose(k) {
    const s = UI.ses; s.st.sel = k;
    if (s.def.style === 'paper') { s.ans[s.i] = k; rerenderAnswer(); const b = document.querySelectorAll('.qnav button')[s.i]; b && b.classList.add('done'); }
    else render();
  }
  function testSave(v, auto) {
    const s = UI.ses;
    s.ans[s.i] = v;
    if (s.def.style === 'paper') { if (!auto) A.tnext(); return; }
    advanceTest();
  }
  A.tconfirm = () => { const s = UI.ses; s.ans[s.i] = s.st.sel; advanceTest(); };
  function advanceTest() {
    const s = UI.ses, t = s.def;
    if (t.style === 'adaptive') {
      if (s.i < s.pre) { // still in the reading passages
        const nq = s.queue.length ? s.queue.shift() : TT.adaptiveNext(s.r, t, 0, s.lvl, prog(), s.used);
        if (!nq) return finishTest();
        s.items.push(nq); s.i++; s.st = {}; return render();
      }
      const it = s.items[s.i], ok = TT.check(it.q, s.ans[s.i]);
      s.levels.push(s.lvl);
      s.lvl = Math.max(3, Math.min(6, s.lvl + (ok ? 1 : -1)));
      s.secN++;
      if (s.secN >= t.sections[s.sec][2]) { s.sec++; s.secN = 0; if (s.sec < t.sections.length && t.sections[s.sec][3]) s.secEnd = now() + t.sections[s.sec][3] * 60000; }
      if (s.sec >= t.sections.length) return finishTest();
      const nx = TT.adaptiveNext(s.r, t, s.sec, s.lvl, prog(), s.used);
      if (!nx) return finishTest();
      s.items.push(nx);
    }
    if (s.i + 1 >= s.items.length) return finishTest();
    s.i++; s.st = {};
    if (t.style === 'timed') s.qDeadline = now() + t.perQ * 1000;
    render();
  }
  // when a timed section runs out, go on to the next one; the unanswered question is dropped
  function nextSection() {
    const s = UI.ses, t = s.def, was = t.sections[s.sec];
    s.total -= was[2] - s.secN; s.sec++; s.secN = 0; s.items.pop();
    const nx = s.sec < t.sections.length ? TT.adaptiveNext(s.r, t, s.sec, s.lvl, prog(), s.used) : null;
    if (!nx) { toast("Time's up!"); s.i = Math.max(0, s.items.length - 1); return finishTest(); }
    s.items.push(nx); s.i = s.items.length - 1; s.st = {}; s.secEnd = now() + t.sections[s.sec][3] * 60000;
    toast(`Time's up for ${was[0].toLowerCase()}. Next: ${nx.sec.toLowerCase()}.`); render();
  }
  // keep a typed answer when the child moves on without pressing Save answer
  function keepTyped() {
    const s = UI.ses, q = curQ(); if (!s || !q || s.def.style !== 'paper') return;
    const ti = document.getElementById('ti'), v = q.type === 'text' ? (ti ? ti.value.trim() : '') : q.type === 'number' ? String(s.st.v || '').trim() : '';
    if (v) s.ans[s.i] = v;
  }
  A.tnext = () => { keepTyped(); const s = UI.ses; if (s.i + 1 < s.items.length) { s.i++; s.st = {}; render(); } else A.tfinish(); };
  A.tprev = () => { keepTyped(); const s = UI.ses; if (s.i > 0) { s.i--; s.st = {}; render(); } };
  A.tgo = (el) => { keepTyped(); const s = UI.ses; s.i = Number(el.dataset.j); s.st = {}; render(); };
  A.tfinish = () => { keepTyped(); const s = UI.ses, left = s.items.filter((_, j) => s.ans[j] == null || s.ans[j] === '').length; confirmBox(left ? `You have ${left} question${left > 1 ? 's' : ''} without an answer. Finish anyway?` : 'Finish the test and see your score?', finishTest, () => render()); };
  function finishTest() {
    const s = UI.ses, t = s.def, c = kid(), pr = prog();
    clearInterval(s.timer);
    const by = {}; let score = 0;
    const review = s.items.map((it, j) => {
      const ok = TT.check(it.q, s.ans[j]);
      if (ok) score++;
      const k = it.sec || 'Questions'; by[k] = by[k] || [0, 0]; by[k][1]++; if (ok) by[k][0]++;
      const given = s.ans[j] == null || s.ans[j] === '' ? '—' : it.q.type === 'choice' ? plain((it.q.options.find((o) => o.k === s.ans[j]) || {}).h) || (it.q.options.find((o) => o.k === s.ans[j]) || {}).t : Array.isArray(s.ans[j]) ? s.ans[j].join(', ') : s.ans[j];
      const right = it.q.type === 'choice' ? plain((it.q.options.find((o) => o.k === it.q.answer) || {}).h) || TT.answerText(it.q) : TT.answerText(it.q);
      const pp = plain(it.q.ph) || it.q.prompt || '', bb = String(it.q.big || it.q.sub || '');
      return { p: pp, big: bb && !pp.includes(bb) ? bb : '', ok, given, right, pic: it.q.type === 'choice' && !!(it.q.options[0] || {}).h, work: ok || t.style === 'parent' ? null : TT.working(it.skillId, it.q.src || it.q) || (it.q.look ? ['Look back here: ' + it.q.look] : workFor(it.skillId, it.q)) };
    });
    const max = t.style === 'adaptive' ? s.items.length : s.items.length;
    const res = { id: s.id, test: t.id, t: s.start, u: now(), secs: Math.round((now() - s.start) / 1000), score, max, by, st: Math.ceil(score / 2), lvl: s.levels.length ? Math.round((10 * s.levels.reduce((a, b) => a + b, 0)) / s.levels.length) / 10 : undefined };
    pr.tests.push(res);
    // what was missed comes back in practice; nothing asked here is asked again soon
    const answered = (j) => s.ans[j] != null && s.ans[j] !== '' && !(Array.isArray(s.ans[j]) && !s.ans[j].length);
    if (t.id === 'ttc') s.items.forEach((it, j) => TB.fromQuestion(pr, it.q, { ok: review[j].ok, quick: true, light: false, year: 4 }, now()));
    const next = E.applyTest(pr, c, t.id, s.items.map((it, j) => ({ skillId: it.skillId, ok: review[j].ok, answered: answered(j) })), s.id, now());
    s.items.forEach((it, j) => { if (answered(j)) E.seen(pr, it); });
    St.saveProg(c.id); St.flush();
    UI.result = { res, review, def: t, next };
    go('testdone');
    if (pct(score, max) >= 80) confetti();
  }
  VIEWS.testdone = () => {
    const { res, review, def, next } = UI.result, nf = ((next && next.focus) || []).map((id) => TT.skillById[id].title), blank = review.filter((x) => x.given === '—').length;
    return `${top('', 'Test finished')}<div class="wrap"><div class="done">${TT.S.pip('happy')}<h1>${res.score} out of ${res.max}</h1><p class="muted">${pct(res.score, res.max)}% · ${minutes(res.secs * 1000)} minute${minutes(res.secs * 1000) === 1 ? '' : 's'}${res.lvl ? ` · average level reached: Year ${res.lvl}` : ''}</p></div>
      ${def.id.startsWith('bucks') && TT.bucksScore(prog().tests) ? bucksHtml(TT.bucksScore(prog().tests)) : def.pair ? `<div class="banner blue">Do ${esc((TT.testById[def.pair] || {}).name)} too, to see both papers together.</div>` : ''}
      <div class="panel"><h3>By section</h3><ul class="list">${Object.entries(res.by).map(([k, v]) => `<li><b>${esc(k)}</b>: ${v[0]} / ${v[1]}</li>`).join('')}</ul></div>
      ${nf.length ? `<div class="panel"><h3>What happens next</h3><p>These will come up in your next few practices until you've got them:</p><ul class="list">${nf.slice(0, 8).map((x) => `<li>🎯 ${esc(x)}</li>`).join('')}${nf.length > 8 ? `<li class="muted">and ${nf.length - 8} more</li>` : ''}</ul>${blank ? `<p class="small muted">${blank} question${blank > 1 ? 's were' : ' was'} left blank. ${blank > 1 ? 'They are' : 'It is'} not counted here.</p>` : ''}</div>` : ''}
      <div class="panel"><h3>Check your answers</h3><ul class="review">${review.map((x, j) => `<li><span class="${x.ok ? 'ok' : 'no'}">${x.ok ? '✓' : '✗'}</span> <b>${j + 1}.</b> ${esc(x.p)} ${x.big ? `<i>${esc(x.big)}</i>` : ''}<br><span class="muted">${def.style === 'parent' ? (x.ok ? 'Read correctly' : 'Not yet') : x.pic ? (x.ok ? 'Correct' : 'Picture answer: try this type again in practice') : `Your answer: ${esc(x.given)}${x.ok ? '' : ` · Correct answer: <b>${esc(x.right)}</b>`}`}</span>${x.work ? stepList(x.work, 'work small') : ''}</li>`).join('')}</ul></div>
      <div class="actions"><button class="btn primary big" style="max-width:420px" data-a="tests">Back to tests</button></div></div>`;
  };

  /* written comprehension: answers on paper, then a grown-up marks each one out of 2 */
  const wparts = (w, f) => w.parts.map((p, i) => `<div class="panel"><div class="passage full ${p.passage.kind === 'poem' ? 'poem' : ''}"><h3>${esc(p.passage.title)}</h3><div class="kind">${esc(p.passage.kind)}</div>${p.passage.text.split('\n').map((l) => `<p>${esc(l)}</p>`).join('')}</div>${f(p, i)}</div>`).join('');
  VIEWS.written = () => {
    const w = UI.written; let n = 0;
    return `${top(back('tests'), esc(w.test.name), '<span class="chip timer" id="wt">…</span>')}<div class="wrap"><div class="banner blue">Write your answers on paper, in full sentences. Number each one.</div>${wparts(w, (p) => `<ol class="wq" start="${n + 1}">${p.qs.map((q) => { n++; return `<li>${esc(q.q)}</li>`; }).join('')}</ol>`)}
      <button class="btn primary big" data-a="writtendone">I've finished: grown-up, please mark</button></div>`;
  };
  AFTER.written = () => { clearInterval(UI.wTimer); const upd = () => { const el = document.getElementById('wt'); if (!el || !UI.written || UI.view !== 'written') return clearInterval(UI.wTimer); const left = Math.max(0, UI.written.start + UI.written.test.minutes * 60000 - now()); el.textContent = left ? `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}` : "Time's up!"; }; upd(); UI.wTimer = setInterval(upd, 1000); };
  A.writtendone = () => { UI.written.end = UI.written.end || now(); askPin(() => go('writtenmark'), 'written'); };
  VIEWS.writtenmark = () => {
    const w = UI.written; let n = 0; w.marks = w.marks || {};
    return `${top(back('written'), 'Marking')}<div class="wrap"><div class="banner">2 marks: right, and backed up from the passage or in a clear full sentence. 1 mark: the right idea. 0: not there yet. Different words are fine if the meaning is right.</div>${wparts(w, (p) => p.qs.map((q) => { const k = n++; return `<div class="wmk"><b>${k + 1}. ${esc(q.q)}</b><p class="small">Answer: <b>${esc(q.a)}</b>${q.look ? `<br>From the passage: <q>${esc(q.look)}</q>` : ''}</p><div class="chips" role="group" aria-label="Marks for question ${k + 1}">${[2, 1, 0].map((m) => `<button class="chipb ${w.marks[k] === m ? 'on' : ''}" data-a="wmset" data-k="${k}" data-m="${m}">${m}</button>`).join('')}</div></div>`; }).join(''))}
      <button class="btn primary big" data-a="wmsave">Save marks</button></div>`;
  };
  A.wmset = (el) => { UI.written.marks[el.dataset.k] = Number(el.dataset.m); el.parentNode.querySelectorAll('.chipb').forEach((b) => b.classList.toggle('on', b === el)); };
  A.wmsave = () => {
    const w = UI.written, pr = prog(), by = {}; let n = 0, score = 0, max = 0, blank = 0;
    for (const p of w.parts) { const t = (by[p.passage.title] = [0, 0]); for (let i = 0; i < p.qs.length; i++) { const m = w.marks[n++]; if (m == null) blank++; t[0] += m || 0; t[1] += 2; score += m || 0; max += 2; } }
    const save = () => { pr.tests.push({ id: w.id, test: w.test.id, t: w.start, u: now(), secs: Math.round(((w.end || now()) - w.start) / 1000), score, max, by, st: Math.ceil(score / 2) }); w.parts.forEach((p) => E.seen(pr, { skillId: 'r.p.y' + p.passage.y, q: { passage: p.passage } })); St.saveProg(UI.childId); St.flush(); UI.written = null; toast(`Saved: ${score} out of ${max}.`); go('tests'); };
    if (blank) confirmBox(`${blank} answer${blank > 1 ? 's have' : ' has'} no mark, and will count as 0. Save anyway?`, save); else save();
  };

  /* writing task */
  VIEWS.writing = () => {
    const w = UI.writing, t = w.test, left = Math.max(0, w.start + t.minutes * 60000 - now());
    return `${top(back('tests'), esc(t.name))}<div class="wrap"><div class="panel" style="margin-top:20px"><h2>Your writing task</h2><div class="qsub" style="font-size:24px">${esc(w.prompt)}</div>
      <p>Write your answer on paper. Plan for a few minutes first. Time left: <b class="timer" id="wt">${Math.ceil(left / 60000)} min</b></p>
      <div class="banner">Remember: ${t.level <= 9 ? 'capital letters, full stops, interesting words, and a good ending.' : 'paragraphs, varied sentences, ambitious vocabulary, and a strong ending.'}</div>
      <button class="btn primary big" data-a="wfinish">I've finished: grown-up, please mark</button></div></div>`;
  };
  AFTER.writing = () => { clearInterval(UI.wTimer); UI.wTimer = setInterval(() => { const el = document.getElementById('wt'); if (!el || !UI.writing) return clearInterval(UI.wTimer); const left = Math.max(0, UI.writing.start + UI.writing.test.minutes * 60000 - now()); el.textContent = left ? Math.ceil(left / 60000) + ' min' : "Time's up!"; }, 5000); };
  A.wfinish = () => askPin(() => go('wmark'), 'writing');
  A.writing = () => go('writing');
  VIEWS.wmark = () => {
    const w = UI.writing, list = TT.CHECKLIST[w.test.level];
    return `${top(back('tests'), 'Marking')}<div class="wrap"><form class="panel" id="wm" style="margin-top:20px"><h2>Mark the writing</h2><p class="muted">Task: ${esc(w.prompt)}</p><p>Tick each thing the writing does well. Each tick is one mark.</p>
      ${list.map((x, i) => `<label class="check"><input type="checkbox" name="c${i}"><span>${esc(x)}</span></label>`).join('')}
      <div class="field" style="margin-top:14px"><label for="wn">Note for next time (optional)</label><input id="wn" maxlength="200" placeholder="e.g. Try using paragraphs"></div>
      <button class="btn primary big" type="submit">Save marks</button></form></div>`;
  };
  AFTER.wmark = () => { const f = document.getElementById('wm'); f.onsubmit = (e) => { e.preventDefault(); const w = UI.writing, list = TT.CHECKLIST[w.test.level]; const ticks = list.map((_, i) => f.querySelector(`[name=c${i}]`).checked); const sc = ticks.filter(Boolean).length; const pr = prog(); pr.writing.push({ id: TT.uid(), t: now(), u: now(), test: w.test.id, prompt: w.prompt, score: sc, of: list.length, ticks, note: f.querySelector('#wn').value.trim() }); pr.tests.push({ id: TT.uid(), test: w.test.id, t: w.start, u: now(), secs: Math.round((now() - w.start) / 1000), score: sc, max: list.length, by: {}, st: sc }); St.saveProg(UI.childId); St.flush(); UI.writing = null; toast(`Saved: ${sc} out of ${list.length}. ${sc >= 7 ? 'Brilliant writing!' : 'Well done!'}`); go('tests'); }; };

  /* confirm dialog */
  function confirmBox(msg, yes, no) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;background:rgba(10,15,40,.55);display:grid;place-items:center;z-index:50;padding:20px';
    d.innerHTML = `<div class="panel" style="max-width:420px;width:100%"><p style="font-size:20px">${esc(msg)}</p><div class="actions"><button class="btn" data-x="no">No</button><button class="btn primary" data-x="yes">Yes</button></div></div>`;
    d.onclick = (e) => { const x = e.target.closest('[data-x]'); if (!x) return; d.remove(); (x.dataset.x === 'yes' ? yes : no || (() => {}))(); };
    document.body.appendChild(d);
  }
  UI.confirm = confirmBox;

  /* ---------------- grown-ups area ---------------- */
  VIEWS.parent = () => {
    const tab = UI.p.tab || 'family', kids = fam().children;
    const tabs = `<div class="tabs">${kids.map((c) => `<button class="${tab === c.id ? 'on' : ''}" data-a="ptab" data-t="${c.id}">${c.avatar} ${esc(c.name)}</button>`).join('')}<button class="${tab === 'family' ? 'on' : ''}" data-a="ptab" data-t="family">Family settings</button></div>`;
    return `${top(back('profiles'), 'Grown-ups', syncDot())}<div class="wrap">${tabs}${tab === 'family' ? familyPanel() : childPanel(St.child(tab))}</div>`;
  };
  A.ptab = (el) => { if (UI.view !== 'parent') return go('parent', { tab: el.dataset.t }); UI.p.tab = el.dataset.t; render(); };
  function childPanel(c) {
    if (!c) return '';
    const pr = St.prog(c.id), y = TT.childYear(c), week = pr.sessions.filter((s) => now() - s.t < 7 * 864e5);
    const q = week.reduce((a, s) => a + (s.n || 0), 0), cr = week.reduce((a, s) => a + (s.c || 0), 0), mins = week.reduce((a, s) => a + Math.min(s.ms || 0, 3600000), 0);
    const fl = E.focusList(pr), fdone = (pr.focus || []).filter((f) => f.x && now() - f.x < 30 * 864e5 && TT.skillById[f.id]);
    const focusHtml = fl.length || fdone.length ? `<div class="panel"><h3>From practice tests</h3><p class="small muted">Anything missed in a test comes back in everyday practice, a few questions at a time, until it is right first time ${E.FOCUS_NEED === 2 ? 'twice in a row' : E.FOCUS_NEED + ' times in a row'}.</p>${fl.length ? `<ul class="list">${fl.slice(0, 12).map((f) => { const s = TT.skillById[f.id]; return `<li>🎯 <b>${esc(s.title)}</b> <span class="muted">· ${TT.subjectById[s.subj].short} · ${f.ok || 0} of ${E.FOCUS_NEED} right · ${esc((TT.testById[f.from] || {}).name || 'test')}, ${fmtDate(f.t)}</span></li>`; }).join('')}${fl.length > 12 ? `<li class="muted">and ${fl.length - 12} more</li>` : ''}</ul>` : ''}${fdone.length ? `<p class="small">✓ Put right in the last month: ${fdone.slice(-8).map((f) => esc(TT.skillById[f.id].title)).join('; ')}.</p>` : ''}</div>` : '';
    const strug = E.struggling(pr), ups = E.recentMastered(pr, 14);
    const subs = E.enabledSubjects(c);
    const rep = E.report(pr, c, 7), rep14 = E.report(pr, c, 14);
    const nm = esc(c.name), title = (k) => esc(k.title.replace(/ \(set.*$/, ''));
    const summary = !rep.sessions ? `${nm} hasn't practised in the last 7 days.` : [
      `${nm} practised on ${rep.days} day${rep.days === 1 ? '' : 's'} this week: ${rep.q} questions, ${pct(rep.c, rep.q)}% right first time.`,
      rep.ups.length || rep.jumps.length ? `Moved up in ${rep.ups.length} skill${rep.ups.length === 1 ? '' : 's'}${rep.jumps.length ? ` and jumped ahead after a check-in in ${[...new Set(rep.jumps.map((j) => j.strand))].map(esc).join(', ')}` : ''}.` : 'No new skills mastered yet this week.',
      rep.hard.length ? `Finding ${title(rep.hard[0].s)} hard${rep.hard.length > 1 ? ` (and ${rep.hard.length - 1} more)` : ''}.` : '',
      rep.slow.length ? `Getting the right answers but not yet quick at ${title(rep.slow[0].s)}.` : '',
    ].filter(Boolean).join(' ');
    const wk = E.weekly(pr, 8), maxU = Math.max(4, ...wk.map((w) => w.ups));
    const chart = (() => { const W = 340, H = 170, L = 36, B = 136, bw = (W - L - 6) / 8; let g = ''; for (let v = 0; v <= 100; v += 50) { const yy = B - (v / 100) * (B - 14); g += `<line x1="${L}" y1="${yy}" x2="${W - 4}" y2="${yy}" style="stroke:var(--line)"/><text x="${L - 5}" y="${yy + 4}" text-anchor="end" class="st" style="font-size:10px;fill:var(--coral)">${v}%</text>`; } let pts = []; wk.forEach((w, i) => { const x = L + i * bw + 4, h = (w.ups / maxU) * (B - 14); g += `<rect x="${x}" y="${B - h}" width="${bw - 10}" height="${h}" rx="3" style="fill:${COL.maths}"/>${w.ups ? `<text x="${x + (bw - 10) / 2}" y="${B - h - 4}" text-anchor="middle" class="st" style="font-size:11px">${w.ups}</text>` : ''}<text x="${x + (bw - 10) / 2}" y="${B + 16}" text-anchor="middle" class="st" style="font-size:10px">${w.label}</text>`; if (w.acc != null) pts.push([x + (bw - 10) / 2, B - w.acc * (B - 14)]); }); if (pts.length > 1) g += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" style="fill:none;stroke:var(--coral);stroke-width:2.5"/>`; pts.forEach((p) => (g += `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" style="fill:var(--coral)"/>`)); return `<svg viewBox="0 0 ${W} ${H}" class="wkchart" role="img" aria-label="Skills moved up and accuracy, last 8 weeks">${g}</svg>`; })();
    const trendTxt = (subj) => { const t = rep.trend[subj]; if (!t || t.then == null || t.now == null || t.now === t.then) return ''; return t.now > t.then ? ` <span class="pill up">▲ from ${TT.yearName(t.then)} a month ago</span>` : ` <span class="pill">▼ from ${TT.yearName(t.then)}</span>`; };
    const ckTxt = TT.SUBJECTS.filter((S) => subs.includes(S.id) && E.lastCheck(pr, S.id)).map((S) => `${S.short} ${fmtDate(E.lastCheck(pr, S.id))}`).join(' · ');
    const subjHtml = TT.SUBJECTS.map((S) => {
      const on = subs.includes(S.id), lv = E.subjectLevel(pr, S.id, y), stt = E.subjectStats(pr, S.id);
      const upto = TT.skills.filter((k) => k.subj === S.id && k.y <= Math.min(6, y + 1)), um = upto.filter((k) => E.isM(pr.sk[k.id])).length;
      const strands = E.strandsCached(S.id);
      return `<details class="subj"><summary><div><b>${S.name}</b> ${on ? '' : '<span class="pill">off</span>'}${on ? trendTxt(S.id) : ''}<div class="small muted">${lv == null ? '' : lv > 6 ? 'Everything mastered' : 'Working at ' + TT.yearName(lv)} · ${um} of ${upto.length} skills up to ${TT.yearName(Math.min(6, y + 1))} (${stt.mastered} of ${stt.total} in total)</div><div class="meter"><i style="width:${pct(um, upto.length)}%;background:${COL[S.id]}"></i></div></div><span class="pill">Details</span></summary>
        ${strands.map((st) => `<div class="strand"><h4>${esc(st.name)} <span class="pill">${TT.yearName(Math.min(E.strandLevel(pr, st), 6))}${E.frontier(pr, st) ? '' : ' ✓'}</span></h4>${st.skills.map((k) => { const r = pr.sk[k.id]; const cls = E.isM(r) ? (r.pl ? 'p' : 'm') : r && r.n >= 5 && r.h.slice(-8).reduce((a, b) => a + b, 0) / Math.min(8, r.h.length) < 0.6 ? 's' : r && r.n ? 'l' : ''; return `<div class="skl"><span class="dot ${cls}" title="${cls === 'm' ? 'Mastered' : cls === 'p' ? 'Placed as known' : cls === 's' ? 'Finding it hard' : cls === 'l' ? 'Learning' : 'Not started'}"></span><span>${TT.yearShort(k.y)} · ${esc(k.title)}${r && r.n ? ` <span class="muted">(${r.ok}/${r.n}${r.sp && r.sp.length && E.FLUENT[k.id] ? ` · ${(E.median(r.sp.slice(-5)) / 1000).toFixed(1)}s` : ''}${E.isM(r) ? ` · ${Math.round(100 * E.strength(r, now()))}% secure` : ''})</span>` : ''}</span><button data-a="skilltoggle" data-c="${c.id}" data-k="${k.id}">${E.isM(r) ? 'Practise again' : 'Mark as known'}</button></div>`; }).join('')}</div>`).join('')}</details>`;
    }).join('');
    const tests = pr.tests.slice(-12).reverse();
    return `<div class="panel"><div class="row"><span style="font-size:44px">${c.avatar}</span><div><h2 style="margin:0">${esc(c.name)}</h2><span class="muted">${TT.yearName(y)} · moves up on 1 September</span></div><div class="spacer"></div><button class="btn small" data-a="csettings" data-c="${c.id}">Settings</button></div>
      <h3 style="margin-top:16px">Last 7 days</h3><div class="kpis"><div class="kpi"><b>${week.length}</b><span>sessions</span></div><div class="kpi"><b>${week.length ? minutes(mins) : 0}</b><span>minutes</span></div><div class="kpi"><b>${q}</b><span>questions</span></div><div class="kpi"><b>${pct(cr, q)}%</b><span>right first time</span></div><div class="kpi"><b>${E.streak(pr)}</b><span>day streak</span></div><div class="kpi"><b>${E.stars(pr)}</b><span>stars</span></div></div>
      <div class="banner blue" style="font-size:17px">${summary}</div>
      <h3>Last 8 weeks</h3><div class="chartwrap">${chart}</div><p class="small muted"><span class="key-sw" style="background:${COL.maths}"></span> skills moved up each week <span class="key-sw" style="background:var(--coral)"></span> % right first time</p>
      ${ckTxt ? `<p class="small muted">Last check-ins: ${ckTxt}. Every topic area gets a short check-in every two weeks: two harder questions, and if both are right first time the app jumps ahead.</p>` : ''}</div>
      ${wkPanel(c)}
      ${strug.length ? `<div class="panel"><h3>Finding these hard</h3><p class="small muted">The app has stepped back to easier work in these areas. Doing a few together can really help.</p><ul class="list">${strug.slice(0, 8).map((x) => `<li><b>${esc(x.s.title)}</b> <span class="muted">· ${TT.subjectById[x.s.subj].short}, ${TT.yearName(x.s.y)} · ${Math.round(x.mean * 100)}% recently</span></li>`).join('')}</ul></div>` : ''}
      ${rep14.jumps.length || rep14.nearly.length || rep14.slow.length || rep14.downs.length ? `<div class="panel"><h3>What's changing</h3>
        ${rep14.jumps.length ? `<h4>Jumped ahead after a check-in</h4><ul class="list">${rep14.jumps.slice(-6).reverse().map((j) => `<li>🚀 ${esc(j.strand)} <span class="muted">· now on ${title(TT.skillById[j.s])} · ${fmtDate(j.t)}</span></li>`).join('')}</ul>` : ''}
        ${rep14.nearly.length ? `<h4>Nearly there</h4><p class="small muted">Doing well; needs one more good session, on another day, to count as mastered.</p><ul class="list">${rep14.nearly.slice(0, 6).map((x) => `<li>${title(x.s)} <span class="muted">· ${TT.subjectById[x.s.subj].short}</span></li>`).join('')}</ul>` : ''}
        ${rep14.slow.length ? `<h4>Right, but not yet quick</h4><p class="small muted">Number facts only count once they're quick. Short, regular practice helps.</p><ul class="list">${rep14.slow.slice(0, 6).map((x) => `<li>${title(x.s)} <span class="muted">· about ${x.med ? (x.med / 1000).toFixed(1) : '?'}s per answer (target ${E.FLUENT[x.s.id]}s)</span></li>`).join('')}</ul>` : ''}
        ${rep14.downs.length ? `<h4>Slipped back</h4><p class="small muted">Missed in review, so the app is practising these again.</p><ul class="list">${rep14.downs.slice(-6).reverse().map((d) => `<li>${title(TT.skillById[d.s])} <span class="muted">· ${fmtDate(d.t)}</span></li>`).join('')}</ul>` : ''}
      </div>` : ''}
      <div class="panel"><h3>Recently levelled up</h3>${ups.length ? `<ul class="list">${ups.slice(0, 10).map((x) => `<li>⭐ ${esc(x.s.title)} <span class="muted">· ${fmtDate(x.m)}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing yet in the last two weeks.</p>'}</div>
      <div class="panel"><h3>Subjects</h3><p class="small muted legend"><span class="dot m"></span> mastered <span class="dot p"></span> known from the level check <span class="dot l"></span> learning <span class="dot s"></span> finding it hard <span class="dot"></span> not started. "Mark as known" skips a skill; "Practise again" brings it back.</p>${subjHtml}</div>
      ${focusHtml}
      ${showTables(c, pr) ? (() => { const s = TB.summary(pr), F = (f) => `${f.a} × ${f.b}`; return `<div class="panel"><h3>Times tables</h3><p>${s.known} of ${s.total} facts known: right, and within ${TB.limit(y)} seconds.</p>${ttGrid(pr)}${s.weak.length ? `<p class="small"><b>To practise:</b> ${s.weak.slice(0, 14).map(F).join(', ')}${s.weak.length > 14 ? '…' : ''}</p>` : ''}${s.slowList.length ? `<p class="small"><b>Right but slow:</b> ${s.slowList.slice(0, 14).map(F).join(', ')}${s.slowList.length > 14 ? '…' : ''}</p>` : ''}<p class="small muted">7 × 8 and 8 × 7 count as one fact. Three minutes a day works better than a long session. Schools test this in the summer term of Year 4.</p></div>`; })() : ''}
      <div class="panel"><h3>Practice tests and writing</h3>${tests.length ? `<ul class="list">${tests.map((t) => `<li><b>${esc((TT.testById[t.test] || {}).name || t.test)}</b>: ${t.score}/${t.max} (${pct(t.score, t.max)}%) <span class="muted">· ${fmtDate(t.t)}${t.lvl ? ` · level ${t.lvl}` : ''}</span></li>`).join('')}</ul>` : '<p class="muted">No tests yet.</p>'}
      ${pr.writing.length ? `<h4>Writing notes</h4><ul class="list">${pr.writing.slice(-5).reverse().map((w) => `<li>${w.score}/${w.of} · ${fmtDate(w.t)}${w.note ? ` · <i>${esc(w.note)}</i>` : ''}</li>`).join('')}</ul>` : ''}</div>`;
  }
  function wkPanel(c) {
    const pr = St.prog(c.id), L = c.wk, editing = UI.p.wkEdit === c.id, mode = UI.p.wkMode;
    if (editing || !L) {
      const keep = editing && L && mode === 'edit';
      const day = L ? L.day : 5;
      return `<div class="panel"><h3>${keep ? 'Edit this week\'s spellings' : L ? 'New week\'s spellings' : 'Weekly spellings from school'}</h3>
        <p class="small muted">Type or paste the words, one per line (commas are fine too). ${esc(c.name)} gets a "This week's spellings" button with practice and a practice test. Each word is read out as the word, a short sentence, then the word again. Most words already have a sentence; to use your own, put it after a colon, for example <i>because: I stayed in because it rained.</i></p>
        <div class="field"><label for="wkt">Words for ${esc(c.name)}</label><textarea id="wkt" rows="8" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="because&#10;friend&#10;people">${keep ? esc(W.format(L.words)) : ''}</textarea></div>
        <div class="field"><label for="wkd">Test day</label><select id="wkd">${W.DAYS.map((d, i) => `<option value="${i}" ${day === i ? 'selected' : ''}>${i ? d : 'No set day'}</option>`).join('')}</select></div>
        <p class="err" id="wkerr"></p>
        <div class="row"><button class="btn primary" data-a="wksave" data-c="${c.id}">Save words</button>${L ? '<button class="btn" data-a="wkcancel">Cancel</button>' : ''}</div>
        ${L && !keep ? '<p class="small muted" style="margin-top:10px">Last week\'s list is kept, and any words not yet learnt from it come up again in practice.</p>' : ''}</div>`;
    }
    const sm = W.summary(pr, L), when = W.whenText(L, now()), old = (c.wkOld || []).slice(0, 4);
    return `<div class="panel"><div class="row"><h3 style="margin:0">Weekly spellings</h3><div class="spacer"></div><button class="btn small" data-a="wkedit" data-c="${c.id}" data-m="edit">Edit</button><button class="btn small blue" data-a="wkedit" data-c="${c.id}" data-m="new">New week's words</button></div>
      <p class="small muted">Set on ${fmtDate(L.set)}${when ? ' · ' + when.replace(/^Test/, 'test') : ''} · <b>${sm.learnt} of ${sm.total} learnt</b>${sm.last ? ` · last practice test <b>${sm.last.score}/${sm.last.max}</b>` : ''}</p>
      <div class="wkgrid">${sm.words.map((x) => { const sn = W.sentence(L.words.find((y) => y.w === x.w) || x); return `<div class="wkg ${x.learnt ? 'got' : x.n ? 'mid' : ''}"><b>${esc(x.w)}</b><span class="small muted">${x.learnt ? 'Learnt ✓' : x.n ? `${x.first} of ${x.n} right first time` : 'Not tried yet'}</span><span class="snt ${sn ? '' : 'nos'}">${sn ? esc(sn) : 'No sentence yet'}</span></div>`; }).join('')}</div>
      ${(() => { const miss = L.words.filter((x) => !W.sentence(x)); return miss.length ? `<p class="small err">${miss.length === 1 ? 'One word has' : miss.length + ' words have'} no sentence, so ${miss.length === 1 ? 'it is' : 'they are'} read out as just the word twice: ${miss.map((x) => esc(x.w)).join(', ')}. Press <b>Edit</b> and add one after a colon, e.g. <i>${esc(miss[0].w)}: a short sentence with ${esc(miss[0].w)} in it.</i></p>` : ''; })()}
      <p class="small muted">Each word is read out as: the word, a short sentence using it, then the word again. A word counts as learnt once it has been spelt right first time, from listening only, twice in a row.</p>
      ${sm.tests.length ? `<h4>Practice tests</h4><ul class="list">${sm.tests.slice(-5).reverse().map((t) => `<li><b>${t.score}/${t.max}</b> <span class="muted">· ${fmtDate(t.t)}${(t.words || []).some((w) => !w[1]) ? ` · missed: ${(t.words || []).filter((w) => !w[1]).map((w) => `${esc(w[0])}${w[2] ? ` (wrote "${esc(w[2])}")` : ''}`).join(', ')}` : ''}</span></li>`).join('')}</ul>` : ''}
      ${old.length ? `<h4>Earlier weeks</h4><ul class="list">${old.map((o) => { const os = W.summary(pr, o), tricky = os.words.filter((x) => !x.learnt).map((x) => esc(x.w)); return `<li>${fmtDate(o.set)}: ${os.learnt} of ${os.total} learnt${os.best ? ` · best practice test ${os.best.score}/${os.best.max}` : ''}${tricky.length ? ` <span class="muted">· not learnt yet: ${tricky.slice(0, 8).join(', ')}${tricky.length > 8 ? '…' : ''}</span>` : ''}</li>`; }).join('')}</ul>` : ''}</div>`;
  }
  A.wkedit = (el) => { UI.p.wkEdit = el.dataset.c; UI.p.wkMode = el.dataset.m; render(); const t = document.getElementById('wkt'); if (t) { t.scrollIntoView({ block: 'center' }); t.focus(); } };
  A.wkcancel = () => { UI.p.wkEdit = null; render(); };
  A.wksave = (el) => {
    const c = St.child(el.dataset.c), words = W.parse(document.getElementById('wkt').value), day = Number(document.getElementById('wkd').value);
    if (!words.length) { document.getElementById('wkerr').textContent = 'Type at least one word.'; return; }
    if (c.wk && UI.p.wkEdit === c.id && UI.p.wkMode === 'edit') { c.wk.words = words; c.wk.day = day; }
    else { if (c.wk) c.wkOld = [c.wk].concat(c.wkOld || []).slice(0, 10); c.wk = { id: TT.uid(), set: now(), words, day }; }
    St.saveChild(c); UI.p.wkEdit = null;
    const miss = words.filter((x) => !W.sentence(x)).length;
    toast(`Saved ${words.length} word${words.length === 1 ? '' : 's'} for ${c.name}.${miss ? ` ${miss} need${miss === 1 ? 's' : ''} a sentence.` : ''}`, miss ? 4000 : 2600); render();
  };
  A.skilltoggle = (el) => { const pr = St.prog(el.dataset.c), k = el.dataset.k, r = pr.sk[k]; if (E.isM(r)) { r.s = 'L'; r.h = []; r.pl = false; } else { pr.sk[k] = Object.assign(r || { n: 0, h: [], ss: 0, ok: 0 }, { s: 'M', pl: true, m: now(), rv: 0, due: now() + 3 * 864e5, t: now() }); } St.saveProg(el.dataset.c); const open = [...document.querySelectorAll('details.subj')].map((d) => d.open); render(); document.querySelectorAll('details.subj').forEach((d, i) => (d.open = open[i])); };
  A.csettings = (el) => go('csettings', { id: el.dataset.c });
  VIEWS.csettings = () => {
    const c = St.child(UI.p.id), s = c.settings, y = TT.childYear(c), st = s.subjects || {};
    const sw = (k, label, val, desc) => `<label class="switch"><span>${label}${desc ? `<br><span class="small muted">${desc}</span>` : ''}</span><input type="checkbox" data-a="cset" data-k="${k}" ${val ? 'checked' : ''}></label>`;
    return `${top(`<button class="iconbtn" data-a="ptab" data-t="${c.id}" aria-label="Back">←</button>`, 'Settings: ' + esc(c.name))}<div class="wrap" style="margin-top:16px">
      ${childForm({ av: c.avatar }, c)}
      <div class="panel"><h3>Practice</h3>
        <div class="field"><label for="qn">Questions per session</label><select id="qn" data-a="none">${[8, 10, 12, 16, 20, 25].map((n) => `<option ${((s.n || (y <= 1 ? 12 : 16)) === n) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        ${sw('autoRead', 'Read questions aloud', s.autoRead, 'Good for younger children. Spelling and listening questions are always read.')}
        ${sw('hintsOn', 'Give a hint before showing the answer', s.hints !== 'answer')}
        ${sw('lessons', 'Show how to do it before a new skill', s.lessons !== false, 'A short lesson with a worked example, the first time each skill comes up.')}
        ${sw('typing', 'Type spellings on the keyboard', s.typing, 'Off: build words with letter tiles instead.')}
      </div>
      <div class="panel"><h3>Subjects</h3>${TT.SUBJECTS.map((S) => sw('subj:' + S.id, S.name, st[S.id] != null ? st[S.id] : S.on(y))).join('')}</div>
      <div class="panel"><h3>Practice tests</h3>${sw('eightPlus', '8+ and 9+ papers', s.eightPlus, 'Year 2 to 5. Short papers, and full-length ones with the parts and timings that Magdalen College School, Oxford publishes.')}${sw('elevenPlus', '11+ papers', s.elevenPlus, 'Shows from Year 4. Buckinghamshire grammar schools, the ISEB Pre-Test, and shorter papers.')}${sw('phonicsCheck', 'Phonics check practice', s.phonicsCheck, 'For Year 1 and 2. You mark each word as they read it.')}</div>
      <div class="panel"><h3>Start again</h3><p class="small muted">Clears ${esc(c.name)}'s progress, stars and test results. This cannot be undone.</p><button class="btn danger" data-a="creset" data-c="${c.id}">Reset progress</button> <button class="btn danger" data-a="cremove" data-c="${c.id}">Remove ${esc(c.name)}</button></div></div>`;
  };
  AFTER.csettings = () => {
    const c = St.child(UI.p.id), f = document.getElementById('cf');
    UI.p.av = c.avatar;
    f.onsubmit = (e) => { e.preventDefault(); const nm = f.querySelector('#cn').value.trim(); if (nm) c.name = nm; const ny = Number(f.querySelector('#cy').value); if (ny !== TT.childYear(c)) { c.year = ny; c.yearSetAt = now(); } c.avatar = UI.p.av || c.avatar; St.saveChild(c); toast('Saved.'); render(); };
    const qn = document.getElementById('qn'); qn.onchange = () => { c.settings.n = Number(qn.value); St.saveChild(c); toast('Saved.'); };
  };
  A.none = () => {};
  A.cset = (el) => {
    const c = St.child(UI.p.id), k = el.dataset.k, v = el.checked;
    if (k.startsWith('subj:')) { c.settings.subjects = c.settings.subjects || {}; c.settings.subjects[k.slice(5)] = v; }
    else if (k === 'hintsOn') c.settings.hints = v ? 'hint' : 'answer';
    else c.settings[k] = v;
    St.saveChild(c);
  };
  A.creset = (el) => confirmBox('Reset all progress for this child? This cannot be undone.', () => { St.data.prog[el.dataset.c] = Object.assign(E.newProgress(), { r0: now() }); St.saveProg(el.dataset.c); toast('Progress reset.'); go('parent', { tab: el.dataset.c }); });
  A.cremove = (el) => confirmBox('Remove this child and delete all their progress, on every device? This cannot be undone.', () => { St.removeChild(el.dataset.c); go('parent', { tab: (fam().children[0] || {}).id || 'family' }); });

  function familyPanel() {
    const cfg = St.config(), u = St.sync.user;
    const voices = tts.voices || [];
    return `<div class="panel"><h3>Children</h3>${fam().children.map((c) => `<div class="row" style="padding:6px 0"><span style="font-size:30px">${c.avatar}</span><b>${esc(c.name)}</b><span class="pill">${TT.yearName(TT.childYear(c))}</span><div class="spacer"></div><button class="btn small" data-a="csettings" data-c="${c.id}">Settings</button></div>`).join('')}<button class="btn blue" data-a="addchild" style="margin-top:10px">+ Add a child</button></div>
      <div class="panel"><h3>Sync across devices</h3>${!cfg ? '<p>Sync is not set up yet, so progress is saved on this device only. Use the setup guide to connect a free Firebase account.</p>' : u ? `<p><span class="syncdot ${St.sync.status}"></span> Signed in as <b>${esc(u.email)}</b>. Progress syncs automatically.</p><p class="small muted">To set up another device, open this link on it once, then sign in:</p><div class="row"><input class="field" style="flex:1;padding:10px;border:2px solid var(--line);border-radius:10px;background:var(--card)" readonly value="${esc(St.setupLink())}" id="sl"><button class="btn small" data-a="copylink">Copy</button></div><p style="margin-top:12px"><button class="btn small ghost" data-a="signout">Sign out on this device</button></p>` : `<p>Sync is set up but this device is not signed in.</p><button class="btn blue" data-a="gosignin">Sign in</button>`}</div>
      <div class="panel"><h3>Read-aloud voice</h3>${voicePanel(voices)}</div>
      <div class="panel"><h3>Grown-ups PIN</h3><button class="btn small" data-a="changepin">Change PIN</button></div>
      <div class="panel"><h3>Backup</h3><p class="small muted">Save a copy of everyone's progress as a file, or load one back in. Loading a backup adds to the progress already here.</p><div class="row"><button class="btn small" data-a="backup">Download backup</button><label class="btn small">Load a backup<input type="file" accept=".json,application/json" id="bk" hidden></label></div></div>
      <p class="small muted center">Learning Tutor · ${TT.skills.length} skills · ${TT.PASSAGES.length} reading passages</p>`;
  }
  function voicePanel(voices) {
    const v = fam().voice, cfg = St.config(), signed = !!St.sync.user, cloud = v.cloud !== false;
    const speed = `<div class="field"><label for="vr">Speed</label><select id="vr">${[[0.7, 'Slow'], [0.85, 'A bit slow'], [0.9, 'Normal'], [1.05, 'A bit fast']].map(([r, l]) => `<option value="${r}" ${Number(v.rate) === r ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
    const natural = cfg ? `<label class="switch"><span>Natural voice<br><span class="small muted">A clear, human-sounding British voice that works the same on every device. Needs the internet; the device's own voice is used when offline.${!signed ? ' Sign in on this device to use it.' : ''}</span></span><input type="checkbox" id="vc" ${cloud ? 'checked' : ''}></label>
      ${cloud ? `<div class="field"><label for="vcv">Natural voice</label><select id="vcv">${TT.CLOUD_VOICES.map(([id, l]) => `<option value="${id}" ${(v.cloudVoice || 'Aoede') === id ? 'selected' : ''}>${l}</option>`).join('')}</select></div>` : ''}
      ${tts.downAt && Date.now() - tts.downAt < 5 * 60000 ? `<p class="small err">The natural voice couldn't be reached just now (${esc(tts.lastError || 'error')}), so the device voice is being used.</p>` : ''}` : '';
    const device = tts.dev ? `<div class="field"><label for="vv">${cfg && cloud ? 'Device voice (backup)' : 'Voice'}</label><select id="vv">${voices.map((x) => `<option value="${esc(x.voiceURI)}" ${tts.voice && tts.voice.voiceURI === x.voiceURI ? 'selected' : ''}>${esc(x.name)} (${esc(x.lang)})</option>`).join('') || '<option>Default</option>'}</select></div>` : `<p class="small muted">This device has no voice of its own${cfg ? ', so read-aloud needs the natural voice and the internet' : ', so listening questions are switched off'}.</p>`;
    return natural + speed + device + (tts.ok ? '<button class="btn small" data-a="voicetest">▶ Test the voice</button>' : '');
  }
  AFTER.parent = () => {
    const vv = document.getElementById('vv'), vr = document.getElementById('vr'), bk = document.getElementById('bk');
    const vc = document.getElementById('vc'), vcv = document.getElementById('vcv');
    if (vc) vc.onchange = () => { fam().voice.cloud = vc.checked; tts.downAt = 0; St.saveFamily(); render(); };
    if (vcv) vcv.onchange = () => { fam().voice.cloudVoice = vcv.value; St.saveFamily(); A.voicetest(); };
    if (vv) vv.onchange = () => { fam().voice.uri = vv.value; St.saveFamily(); tts.load(); };
    if (vr) vr.onchange = () => { fam().voice.rate = Number(vr.value); St.saveFamily(); };
    if (bk) bk.onchange = async () => { const f = bk.files[0]; if (!f) return; try { St.importJSON(await f.text()); toast('Backup loaded.'); render(); } catch (e) { toast(e.message); } };
  };
  A.voicetest = () => { tts.downAt = 0; tts.speak('Hello! I am Pip. Listen carefully and spell the word: because. I stayed in because it rained.'); };
  A.addchild = () => go('setup', { step: 2 });
  A.changepin = () => { UI.afterPin = () => go('parent', { tab: 'family' }); go('setup', { step: 1 }); };
  A.copylink = () => { const i = document.getElementById('sl'); try { navigator.clipboard.writeText(i.value).then(() => toast('Link copied.')); } catch (e) { i.select(); } };
  A.signout = () => confirmBox('Sign out on this device? Progress stays saved in your family account.', async () => { await St.signOut(); go('signin'); });
  A.gosignin = () => go('signin');
  A.backup = () => { const blob = new Blob([St.exportJSON()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `learning-tutor-backup-${E.dayKey(now())}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };

  /* ---------------- events ---------------- */
  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const f = A[el.dataset.a];
    if (f) { if (el.tagName !== 'INPUT') e.preventDefault(); f(el, e); }
  });
  document.addEventListener('keydown', (e) => {
    if (UI.view === 'ttplay') { const st = UI.ses.st; if (st.fb) { if (e.key === 'Enter' && st.fb.k === 'bad') { e.preventDefault(); A.ttgo(); } return; } const k = e.key === 'Backspace' ? '⌫' : e.key === 'Enter' ? '✓' : /^[0-9]$/.test(e.key) ? e.key : null; if (k) { e.preventDefault(); A.ttkey({ dataset: { v: k } }); } return; }
    if (UI.view !== 'play' && UI.view !== 'test' && UI.view !== 'wplay') return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    const q = curQ(); if (!q) return;
    if (q.type === 'number') {
      if (/^[0-9]$/.test(e.key)) A.nkey({ dataset: { v: e.key } });
      else if (e.key === 'Backspace') A.nkey({ dataset: { v: '⌫' } });
      else if (e.key === '.' && q.decimal) A.nkey({ dataset: { v: '.' } });
      else if (e.key === '-' && q.neg) A.nkey({ dataset: { v: '−' } });
      else if (e.key === 'Enter') { UI.ses.st.next ? A.next() : A.ncheck(); }
    } else if (q.type === 'choice' && /^[1-9]$/.test(e.key)) { const o = q.options[Number(e.key) - 1]; if (o && !UI.ses.st.lock) A.choose({ dataset: { k: o.k } }); }
    else if (e.key === 'Enter' && UI.ses.st.next) A.next();
  });
  // don't redraw the grown-ups page while a spelling list is being typed in
  const typing = () => UI.view === 'parent' && UI.p.wkEdit && document.getElementById('wkt');
  St.on('remote', () => { if (['profiles', 'home', 'parent', 'stickers', 'tests', 'wk'].includes(UI.view) && !typing()) render(); });
  St.on('sync', () => { const d = document.querySelector('.syncdot'); if (d && ['profiles', 'parent'].includes(UI.view) && !typing()) render(); });
  St.on('auth', (u) => { if (!u && St.config() && !UI.localOnly) go('signin'); else if (u && (UI.view === 'signin' || UI.view === 'boot')) routeStart(); });
  St.on('storageError', () => toast('This device is out of storage space, so progress may not save.'));

  function routeStart() {
    if (!fam().pin) return go('setup', { step: 1 });
    if (!fam().children.length) return go('setup', { step: 2 });
    go('profiles');
  }
  async function start() {
    if (St.config() && !UI.localOnly) {
      go('boot');
      const ok = await St.startSync();
      if (ok && !St.sync.user) return go('signin');
      return routeStart();
    }
    routeStart();
  }
  UI.boot = function () {
    St.init();
    tts.load();
    St.readSetupLink();
    try { UI.localOnly = sessionStorage.getItem('tutor.local') === '1'; } catch (e) {}
    start();
  };
})();
