// Read-aloud for Learning Tutor.
// The app sends a short piece of text; this returns MP3 audio spoken by a natural British Google voice.
// Only signed-in family accounts can call it, and daily character limits keep the cost inside
// Google's free monthly allowance even if something goes wrong.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const textToSpeech = require('@google-cloud/text-to-speech');

initializeApp();
const db = getFirestore();
const client = new textToSpeech.TextToSpeechClient();

// Voices offered in the app's grown-ups settings (Chirp 3: HD, English UK)
const VOICES = ['Aoede', 'Kore', 'Leda', 'Puck', 'Charon'];
const DEFAULT_VOICE = 'Aoede';
const MAX_CHARS = 500; // per request; the app's prompts are far shorter
const FAMILY_DAILY = 40000; // per family account per day (typical use is well under 10,000)
const TOTAL_DAILY = 60000; // all accounts together per day (about 1.8 million a month at most)

exports.speak = onCall({ region: 'europe-west2', memory: '256MiB', timeoutSeconds: 20, maxInstances: 3 }, async (req) => {
  if (!req.auth || !req.auth.uid) throw new HttpsError('unauthenticated', 'Sign in to use read-aloud.');
  const uid = req.auth.uid;
  const text = String((req.data && req.data.text) || '').replace(/\s+/g, ' ').trim();
  if (!text) throw new HttpsError('invalid-argument', 'Nothing to say.');
  if (text.length > MAX_CHARS) throw new HttpsError('invalid-argument', 'That is too long to read aloud.');
  const voice = VOICES.includes(req.data && req.data.voice) ? req.data.voice : DEFAULT_VOICE;

  // count characters against today's limits (UTC day), in one transaction
  const ref = db.doc(`ttsUsage/${new Date().toISOString().slice(0, 10)}`);
  await db.runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data() || {};
    const total = (d.total || 0) + text.length, mine = ((d.u || {})[uid] || 0) + text.length;
    if (total > TOTAL_DAILY || mine > FAMILY_DAILY) throw new HttpsError('resource-exhausted', 'The read-aloud limit for today has been reached.');
    tx.set(ref, { total: FieldValue.increment(text.length), u: { [uid]: FieldValue.increment(text.length) } }, { merge: true });
  });

  try {
    const [res] = await client.synthesizeSpeech({
      input: { text },
      voice: { languageCode: 'en-GB', name: `en-GB-Chirp3-HD-${voice}` },
      audioConfig: { audioEncoding: 'MP3' },
    });
    return { audio: Buffer.from(res.audioContent).toString('base64'), voice };
  } catch (e) {
    console.error('synthesizeSpeech failed', e && e.message);
    throw new HttpsError('unavailable', 'The voice service is not available right now.');
  }
});
