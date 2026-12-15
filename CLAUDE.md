# Tip Out! — Build Brief for Claude Code

> Save this file as `CLAUDE.md` in the project folder. Claude Code reads it automatically.
> The project owner (Uzair) has **no coding experience**. Explain every step in plain language, ask before any big decision, and stop for approval at the end of each phase below.

## 1. What we are building

Tip Out! is a pronunciation app for Malaysian primary pupils (Year 1–6, ages 7–12). It fixes two common errors:
- /θ/ pronounced as /t/ ("tree" for "three")
- /ð/ pronounced as /d/ ("dis" for "this")

It grew out of an earlier physical innovation, the ProMagic Cube / Theta Magic Cube. That was a cube with a word and an articulation picture on each face, and a mirror in the centre. Tip Out! keeps the physical cube and adds a phone or tablet. Each cube face carries a QR code. The pupil rolls the cube, scans the top face, and the app gives that challenge with:
1. an articulation picture showing how to make the sound
2. a live camera "magic mirror"
3. speech checking with instant feedback
4. a teacher dashboard with pre-test and post-test results, used as impact evidence for an innovation competition

The approved screen designs are on the design canvas "Innovation app previews": https://claude.ai/artifact/B1Ltyg6xrYbjBxc8D3P3gE
**The final look is row 5, "Tip Out!"** (Home, How to say it, Practice, Stop complete), plus the **Avatar studio** in row 4. Rows 1–3 show the earlier layout. Keep their features (Show me screen, teacher dashboard), but restyle them in the Tip Out! look. Rows 2–4 also hold Sensy, Takenote Techme and the other two looks, which this app doesn't use. Match row 5 closely.

**App name: Tip Out!** (tagline: "Tip out, blow, and take off!"). **Theme: a kite journey.** The pupil is a "Wau Pilot" who flies a traditional Malaysian kite (wau) along a trail across Malaysia. A friendly grandfather guide, **Tok Wau**, gives short tips.

## 2. Technology (keep it simple)

- **React + Vite + TypeScript + Tailwind CSS**
- **PWA** (vite-plugin-pwa), so it installs on Android phones and tablets and opens offline
- **Storage:** IndexedDB (via `idb-keyval` or Dexie) on the device. **No login and no server in version 1.**
- **Speech:** the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Camera:** `navigator.mediaDevices.getUserMedia` with the front camera, mirrored
- **QR scanning:** `html5-qrcode`, or the native `BarcodeDetector` with a fallback
- **Hosting:** GitHub Pages or Netlify (free). It must be HTTPS, because the camera and microphone need it.
- **Main test target:** Chrome on Android, plus a laptop with Chrome for projecting

## 3. Screens (one per canvas artboard)

1. **Pupil home (row 5):** a teal header with the avatar (tap to open the avatar studio), name, rank and level, coins, and the day streak. Inside the header is the **Wind tank** card: the tank gauge with a wau on top, "WIND POWER · KUASA ANGIN 78%", "Every correct 'th' adds wind. Full tank and your wau flies to Bukit!", "4 words to go", and an **Add wind** button. Below the header:
   - a Today's quest card with a progress bar
   - a **kite trail** of 5 stops (Kampung, Sawah, Pantai, Bukit, Menara) showing stars earned, the current stop and locked stops
   - Word of the day with a Listen button
   - a Tok Wau tip with a read-aloud button
   - a **Scan cube** action, e.g. in the quest card or as a floating button
   - bottom nav: Home, Practise, Badges, Me
2. **How to say it:** shown before each level's practice. Two cards side by side, "Do this: /θ/" (green border) and "Not this: /t/" (red border), each with a side-view mouth diagram. Tabs: Side view / Front view / /ð/ vs /d/. Three numbered steps that animate in turn: (1) tongue tip out, (2) touch top teeth gently, (3) blow soft air. A /ð/ tip: "same tongue, touch your throat and feel it buzz." Then a Start practice button.
3. **Practice (row 5):** a level progress bar and combo counter; the mirror and the "Do this" side-view picture side by side; the TH-meter dial with the mini wind tank; chips showing today's results (three ✓, thank ✗); a Tok Wau line. Also: camera mirror (dark box, dashed yellow oval guide); word card (picture or number, the target word, "not *tree*", IPA, a Listen button); a large hold-to-speak mic button; Friend judge and Skip buttons; "Try 2 of 3". After an attempt, a feedback card: correct (green), or "I heard 'tree'" (red) with a tip and a **Show me** button.
4. **Show me:** side-view diagram with the pupil's wrong tongue position faded, an arrow to the correct /θ/ position and air lines, a one-line instruction, the live mirror below, and Try again.
5. **Teacher dashboard** (laptop or projector layout): class list, pre-test / post-test / words practised / pupils needing help, a "Trickiest words" table (word, most heard as, % right), and pupils by level. Buttons: Run pre-test or post-test, Project to class, Print cube faces (QR), Export report (PDF and CSV).

6. **Stop complete (row 5):** a celebration scene of the pupil's own avatar flying the wau over the next place, with "Wind tank 100%". It shows 1–3 stars, coins earned, words correct, best combo, a new unlock (e.g. the Wau Bulan kite skin) and a Tok Wau message ("Hebat!"). Buttons: Play again, Next stop.
7. **Avatar studio (row 4):** a live avatar preview. Choices:
   - skin tone (4)
   - head: tudung, songkok, cap, hair, plain
   - tudung or uniform colour (5)
   - buddy: hornbill, cat, turtle, tapir

   Locked items are bought with coins (e.g. a batik cape for 150 coins, kite skins). Then Save. The avatar appears on Home and in the celebration scene. Draw the avatar from simple SVG parts so the options combine.

Also needed:
- **Printable cube net:** a page that prints a 6-face cube net, one QR code and word per face, plus a teacher set for each level
- **Badges:** a badge collection screen
- **Restyle in the Tip Out! look:** the Show me screen and the teacher dashboard

## 4. Look and feel

- **Font:** **Baloo 2** for everything (weights 500–800)
- **Colours:**
  - deep teal `#0F4C5C` (headers, nav), mid teal `#136172`, light teal background `#E6F4F1`
  - kite orange `#F6A13A`, wau red `#D7263D`, success green `#3DBE8B` / dark `#126B3E`
  - soft text `#4D6E74`, white cards with 18–28px rounded corners
- **No large empty areas:** every screen should feel full and lively, like the canvas.
- **Read-aloud buttons** next to instructions and Tok Wau tips, using browser text-to-speech, for Year 1–2 pupils.

## 4b. Gauges and game rules

- **Wind tank (level progress):** a vertical tank gauge with a wau on top (home), plus a mini version on the practice screen. A correct word adds wind (e.g. +5%). When it reaches 100%, play the celebration and unlock the next stop.
- **TH-meter (per word):** a half-circle dial on the practice screen with three zones, red "tree" / orange "unclear" / green "three". The needle points to the result after each try.
  - Be honest in the UI: the dial shows the recognised result (heard the error word, unclear, or correct). It is not a precise pronunciation score.
  - Animate the needle swing.
- **Rewards:**
  - Coins for correct answers, plus a small amount for trying (e.g. +2), so weaker pupils stay motivated.
  - A combo counter for correct answers in a row.
  - A day streak, a word of the day bonus, and badges.
  - Stars per stop (1–3), based on accuracy.
- **Celebrations:** short animations, such as the kite rising, confetti and the needle swing. Respect "reduce motion" settings.
- Large touch targets (at least 48px) and short, friendly sentences for children
- No emoji in the UI; use simple line icons (e.g. `lucide-react`)
- Draw the articulation diagrams as **original SVG illustrations** (side view and front view). Do not copy textbook images.

## 5. Content (word lists)

**Level 1: Tongue tip /θ/.** think, three, thumb, thank, thin, thick, thirsty, Thursday, thunder, throw, bathroom, birthday, nothing, toothbrush, bath, teeth, mouth, month, path

**Level 2: Buzzy /ð/.** this, that, the, these, they, there, mother, father, brother, together, weather

**Level 3: Sound twins (minimal pairs).**
- /θ/ vs /t/: three–tree, thank–tank, thin–tin, thick–tick, thought–taught, bath–bat, path–pat, both–boat
- /ð/ vs /d/: they–day, then–den, though–dough, there–dare, those–doze

**Level 4: Sentence sprint.** "Thank you, Mother." / "I think it is Thursday." / "This is my brother's birthday." / "They brush their teeth together."

**Level 5: Boss tongue twister.** "Three thin thieves thought a thousand thoughts."

Keep all content in one editable file (e.g. `src/content/words.ts`) so a teacher can add words later.

## 6. How the speech check works

- Use `lang = "en-GB"` (fall back to `en-US`), `maxAlternatives = 5`, `interimResults = false`.
- Normalise the transcripts (lower case, no punctuation).
- **Correct:** any alternative matches the target word.
- **Specific error:** any alternative matches the target's *minimal-pair partner* (e.g. "tree" for "three"). Show "I heard 'tree'" and the Show me button.
- **Unclear:** no match. Show "Let's try again. Speak a bit louder and slower."
- After 3 tries, move on gently and record the result.
- **Friend judge mode:** a classmate or the teacher taps "Correct" or "Try again". Use it when speech recognition is unavailable (offline, unsupported browser) or as a choice.
- Be honest in the UI and docs: browser speech recognition is word-based, not phoneme-based. It can be less accurate with Malaysian accents, and in Chrome it usually needs internet. Detect when it's unavailable and switch to friend judge mode automatically.

## 7. Camera mirror

- Front camera, mirrored horizontally, with a dashed oval guide over the mouth area.
- **Never record or upload video or audio.** Everything stays on the device.
- If permission is refused, show the front-view diagram instead.
- (Optional, later phase only) MediaPipe Face Landmarker to place the oval on the mouth automatically. The app should *not* claim it can detect the tongue.

## 8. Data and privacy (children)

- Pupils are stored by first name or nickname only, under a class, on the teacher's device.
- Record per attempt: pupil, word, result (correct / specific error / unclear / friend-judged), date.
- **Pre-test and post-test:** a fixed 10-word list (e.g. three, thank, thin, bath, teeth, this, they, mother, brother, together). The dashboard shows class accuracy before and after.
- Export to CSV and a printable PDF report.
- Add a reset or clear-all-data option for teachers.

## 9. Build in phases (stop for approval after each)

1. **Setup:** create the project, install the tools, show the home screen running, and explain how to open it on a phone.
2. **Learn + Practice:** the How to say it screen with SVG diagrams and animation, plus Practice with the camera mirror and speech check for Level 1.
3. **Show me + all 5 levels + game layer:** minimal-pair feedback, friend judge mode, the wind tank and TH-meter, coins, combos, streaks, stars, badges, the Stop complete celebration, and the avatar studio.
4. **QR cube:** QR scanning and the printable cube net page.
5. **Teacher dashboard:** classes, pupils, pre-test and post-test, export.
6. **PWA and deploy:** offline install, publish to a free HTTPS link, and a short testing checklist for a real classroom.

At the end of every phase: explain what was built in plain language, say how to try it, and list anything that needs Uzair's decision.

## 10. Definition of done

- Works on an Android phone (Chrome) and on a laptop for projecting
- The whole loop works: scan cube → learn → practise → feedback → Show me → progress saved
- The teacher can run a pre-test and post-test and export the results
- Installs as an app and opens offline (friend judge mode when offline)
- No crashes when the camera or microphone permission is refused
