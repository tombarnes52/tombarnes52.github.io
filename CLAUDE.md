# Learning Tutor: notes for Claude

This repository is the live site for a family's home tutoring app, served by GitHub Pages at https://tombarnes52.github.io.

## Layout
- `index.html`, `manifest.webmanifest`, `icon-*.png`, `.nojekyll`: the built site that GitHub Pages serves. Don't edit `index.html` by hand; rebuild it.
- `source/src/`: the app's source. It's plain JS, concatenated in the order listed in `source/order.js` (the tests use the same list). `index.html` and `styles.css` are templates.
- `source/build.js`: inlines everything into one `index.html`.
- `source/firebase.json`: the public Firebase web config (project `learning-tutor-ea454`, Firestore in europe-west2).
- `source/server/`: the Firebase Cloud Function `speak` (europe-west2), which turns text into MP3 with a Google Chirp 3 HD en-GB voice. Only signed-in users can call it, with daily character caps stored in Firestore `ttsUsage/{day}` (keep the total under 32,000 a day: Google's free allowance is 1 million a month). Deploy it from Google Cloud Shell: clone this repo, `cd source/server/functions && npm install && cd .. && firebase deploy --only functions --project learning-tutor-ea454`. The project is on the Blaze plan (needed for Functions and Text-to-Speech) with a budget alert.
- `source/firestore.rules`: the rules that are live in the console (each family reads and writes only `families/{uid}` and its `kids` subcollection).
- `source/test/`: tests.
  - `load.js` loads the source in a VM.
  - `gen.js` exercises every question generator (env `N`, `ONLY`).
  - `sim.js` simulates three children through the levelling.
  - `levels.js` checks children settle at their real level and one wobble only steps back one skill.
  - `sync.js` tests the merge logic; `cloud.js` runs the real store code against a stand-in Firestore (save, retry, delete, restore).
  - `teach.js` checks the lessons and worked solutions.
  - `tests.js` checks the practice papers and what happens after them.
  - `tables.js` tests the times tables trainer.
  - `weekly.js` tests the weekly school spelling lists.
  - `ui.js`, `ui-weekly.js`, `ui-teach.js`, `ui-tables.js`, `ui-tests.js` and `ui-close.js` are Playwright walk-throughs. They need a local build served at http://localhost:8123, for example `OUT=/tmp/b node build.js && (cd /tmp/b && python3 -m http.server 8123)`.

## Adding content
Skills are registered with `TT.skill({id, subj, strand, y, title, gen})` in the subject files.
- Keep ids stable: progress is stored against them.
- Add new skills at the right year `y` within an existing strand, so levelling picks them up automatically.
- Reading passages live in `passages.js` (and the first set in `reading.js`) and must be original writing. Each question ends with the exact words from the text that prove the answer; they are shown after a mistake, and `test/teach.js` checks they are really there. Check the facts in information passages.
- `banks.js` holds extra items for the grammar, spelling, vocabulary and word-puzzle lists, in the same shape as the lists they are added to. Wrong answers must be clearly wrong: `NEAR` in reading.js lists words too close in meaning to be offered together.
- `shapes.js` holds the shape puzzles in the strand "Shape puzzles". `TT.NVR_STRANDS` lists every non-verbal strand.
- A new kind of skill should go in a new strand. A new low-year skill in an existing strand pulls every child's level in that strand back to it.
- `E.buildSession` puts in a reading passage every couple of days (`prog.lp`).

## Teaching
- `lessons.js`: a short how-to for every skill id (`id :: step | step | step`). A new skill needs a line here; `test/teach.js` fails without one.
- `working.js`: step-by-step working built from a question's own numbers (`TT.working(id, q)`). `test/teach.js` checks every sum in it and that it ends on the right answer. If you change a question's wording in maths.js, run that test.
- A lesson shows the first time a skill comes up (`prog.les`). "Show me how" during a question makes it count as helped (0.5). After a mistake the working or lesson is shown and one more question of that kind is added (`E.another`).

## Practice tests steer practice
- `E.applyTest` runs when a test finishes. Answers count towards each skill, and skills that were missed go on `prog.focus`; blank answers and skills well beyond the child's level don't.
- `E.buildSession` adds up to 4 of them per practice (mode `focus`, shown as "From your test") until each is right first time twice in a row. A finished entry keeps `x` set so that syncing can't bring it back.
- `test/tests.js` builds every paper and checks all this.

## Practice papers
- `tests.js` lists every paper in `TT.TESTS`. Styles: `paper` (go back and change answers), `adaptive` (harder or easier as you go; a section can have its own minutes), `timed`, `parent`, `writing` and `written` (comprehension answers on paper, marked by a grown-up out of 2).
- The matched papers follow what is published, checked in December 2026. 8+ and 9+: Magdalen College School, Oxford (spelling 15 minutes, composition 30, comprehension 35, maths 45, verbal reasoning 50). Buckinghamshire: two multiple-choice papers of about 45 minutes, with verbal counting for half, and maths and non-verbal a quarter each. ISEB Pre-Test: maths 40, English 40, verbal 25, non-verbal 30. Check these again each year. Numbers of questions are our estimate.
- Never present these as real or official papers, and never copy questions from published ones.
- `TT.toMC` turns a number question into multiple choice with likely slips as wrong answers; `q.src` keeps the original for the working.

## Times tables trainer
- `tables.js` holds the logic and `ui.js` the screens. Each of the 66 facts (2 to 12, 7 × 8 the same as 8 × 7) has its own record in `prog.tt`, with a box from 0 to 5 that decides when it comes back. Known means box 3 or more: right and quick (8 seconds in Year 2, 7 in Year 3, 6 from Year 4).
- Times tables met in everyday practice and in the check feed the same records (`T.fromQuestion`). When every fact in a group is known, the matching everyday skill counts as mastered (`T.creditSkills`).
- Syncing keeps the latest answer for each fact.

## No repeats
`E.fresh` picks a question the child hasn't had this session or lately (`rec.q` holds recent fingerprints per skill, `E.sig` makes them). Use it, not `E.gen`, anywhere a child is shown practice questions.

## Weekly spellings (weekly.js)
- A grown-up types the school's list in the child's grown-ups tab. It is stored on the child as `c.wk = { id, set, day, words: [{ w, s? }] }`; previous lists go to `c.wkOld`.
- Each attempt is logged to `prog.wa`, which the sync merge combines by id.
- A word moves through look, cover, write, then choosing the spelling, then spelling it from listening. From Year 2 a new word starts with a "have a go". A word is learnt after two right-first-time spellings from listening.
- Practice test results go to `prog.tests` with test id `wspell`.
- Each word is read out as three parts with a pause between them: the word, a sentence, then the word again (`W.sayParts`, `tts.speakParts`). The sentence is the grown-up's own (typed after a colon), else one from `TT.SPELL_SENT` (spelling.js), else one from `TT.SPELL_SENT_MORE` (sentences.js, original writing, about 600 common primary spelling words). Words with no sentence are flagged in the grown-ups panel. This format is for the weekly lists only; the regular Spelling subject is unchanged.

## Build and deploy
```
cd source
FIREBASE_JSON="$(cat firebase.json)" OUT=.. node build.js
node test/gen.js && node test/levels.js && node test/sync.js && node test/cloud.js && node test/weekly.js && node test/teach.js && node test/tests.js && node test/tables.js
cd .. && git add -A && git commit -m "..." && git push origin main
```
Pages republishes within a minute or two. Families' progress lives in Firestore and in each device's localStorage (`tutor.v1`), not in this repo, so deploys never touch it.

## Read-aloud
`tts` in ui.js uses the natural voice through `St.speakCloud` when the device is signed in, and falls back to the device's speechSynthesis voice if it's offline, if the voice can't be reached (it pauses the natural voice for 5 minutes), or if the daily cap is hit. Clips are cached in memory and in Cache Storage (`tts-v1`). The next question's audio is fetched ahead of time. iPad and Kindle only allow sound after a tap, so a silent clip is played on the first tap.

## Privacy
Never put children's names, progress, photos or other personal data in this repository: it is public.
