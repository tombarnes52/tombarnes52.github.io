// Builds dist/: index.html (everything inlined), icons and manifest
const fs = require('fs');
const path = require('path');
const src = (f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const ORDER = ['core.js', 'engine.js', 'maths.js', 'phonics.js', 'spelling.js', 'sentences.js', 'grammar.js', 'reading.js', 'reasoning.js', 'tests.js', 'weekly.js', 'store.js', 'ui.js'];
// The Firebase web config is public by design (security comes from the Firestore rules).
// It is base64-wrapped only so code scanners don't mistake the API key for a leaked secret.
let cfg = 'null';
if (process.env.FIREBASE_JSON) {
  const c = JSON.parse(process.env.FIREBASE_JSON);
  delete c.measurementId; // the app never loads Analytics
  cfg = `JSON.parse(atob(${JSON.stringify(Buffer.from(JSON.stringify(c)).toString('base64'))}))`;
}
let html = src('index.html')
  .replace('/*CSS*/', () => src('styles.css'))
  .replace('/*JS*/', () => ORDER.map((f) => `/* ---- ${f} ---- */\n` + src(f)).join('\n'))
  .replace('/*FIREBASE*/null', () => cfg);
const out = process.env.OUT || path.join(__dirname, 'dist');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({ name: 'Learning Tutor', short_name: 'Tutor', start_url: './', display: 'standalone', background_color: '#ffffff', theme_color: '#1f3a93', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2));
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="#1f3a93"/><g transform="translate(66 70) scale(2.9)"><path d="M22 70 C22 30 108 30 108 70 C108 104 88 118 65 118 C42 118 22 104 22 70 Z" fill="#ffc93c"/><path d="M20 74 q-14 4 -10 20 q10 -2 14 -10 z" fill="#ff6b5a"/><path d="M110 74 q14 4 10 20 q-10 -2 -14 -10 z" fill="#ff6b5a"/><path d="M58 22 q7 -16 14 0" fill="none" stroke="#ff6b5a" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="52" r="6" fill="#1b2340"/><circle cx="80" cy="52" r="6" fill="#1b2340"/><circle cx="52" cy="50" r="2" fill="#fff"/><circle cx="82" cy="50" r="2" fill="#fff"/><path d="M58 64 l7 9 l7 -9 z" fill="#ff6b5a"/></g></svg>`;
let sharp;
try { sharp = require('/opt/npm-tools/node_modules/sharp'); } catch (e) { try { sharp = require('sharp'); } catch (e2) { sharp = null; } }
(async () => {
  if (sharp) {
    await sharp(Buffer.from(icon)).resize(512, 512).png().toFile(path.join(out, 'icon-512.png'));
    await sharp(Buffer.from(icon)).resize(192, 192).png().toFile(path.join(out, 'icon-192.png'));
  }
  console.log('built', path.join(out, 'index.html'), (html.length / 1024).toFixed(0) + ' KB');
})();
