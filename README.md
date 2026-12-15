# Tip Out!

*Tip out, blow, and take off!* A pronunciation app for Malaysian primary pupils (Year 1–6) that practises the "th" sounds /θ/ and /ð/, played with a physical QR cube.

See `CLAUDE.md` for the full brief.

## Run it on your computer

You need [Node.js](https://nodejs.org) (version 20 or newer).

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Open it on a phone (same Wi-Fi)

`npm run dev` also prints a **Network** address, e.g. `http://192.168.1.20:5173`. Type that into Chrome on the phone.
Note: the camera and microphone only work over HTTPS, so for those features use the published link (phase 6).

## Where things are

| Folder | What is inside |
| --- | --- |
| `src/content/words.ts` | All word lists, the test words and Tok Wau tips. Teachers can edit this. |
| `src/content/rewards.ts` | Kite skins, shop prices, badges and star rules |
| `src/content/cubes.ts` | Which words go on each printable QR cube |
| `src/screens/` | One file per screen |
| `src/components/` | Reusable parts: avatar, wind tank, kite trail, menu |
| `src/screens/teacher/` | Teacher dashboard, projector view and printable report |
| `src/lib/` | Helpers: saving progress and classes on the device, speech check, statistics, CSV export |

## Install it and use it offline

Open **https://uzair910-ai.github.io/tip-out/** in Chrome once with internet, then choose **Me → Install app**
(or Chrome menu → **Add to Home screen**). After that, Tip Out! opens from its own icon even without internet.
Offline, practice uses friend judge mode because Chrome's speech check needs the internet.
New versions download by themselves the next time the app is opened online.

Before using it with a class, work through **[docs/CLASSROOM-CHECKLIST.md](docs/CLASSROOM-CHECKLIST.md)**.

## The QR cube

Open **Me → Print cube faces (QR)** (or go to `#/print`) on the published link, choose a cube and print on A4 card.
Cut the solid lines, fold the dashed lines and glue the grey tabs. Each face's QR code holds a link to the app,
so it can be scanned with **Scan cube** in the app or with any phone camera.

## Teacher dashboard

Open **Me → Teacher dashboard** (or go to `#/teacher`). Use a laptop for the best view.

1. Add a class, then type the pupils' first names or nicknames.
2. **Run pre-test**: each pupil reads the same 10 words once, with no hints. The speech check listens, and the
   teacher can always decide by ear with **Correct** / **Not correct**. A repeated test replaces the older one.
3. Pupils practise. On a shared device each pupil taps their name on **Who is flying today?** first.
4. **Run post-test** after some weeks. The dashboard compares pre and post for the pupils who did both.
5. **Project to class** shows a big before/after chart, a kite race and the trickiest words.
6. **Export**: a printable report (Print → Save as PDF) and three CSV files for Excel or Google Sheets.

**Load sample class** fills the dashboard with made-up pupils for trying it out. It is marked SAMPLE everywhere.
**Clear all data** deletes everything on that device.

### Teacher PIN

In the dashboard sidebar, **Set a teacher PIN** (4 digits). After that, the dashboard, tests, projector view and report
ask for the PIN. They stay open until the teacher taps **Lock and go to pupil app**, uses **Play as**, or closes the app.

- When the PIN is set, the app shows an 8-character **recovery code**. Write it down: **Forgot the PIN?** accepts it and
  removes the PIN.
- After 5 wrong PINs, the pad waits 30 seconds.
- The PIN is saved on the device in scrambled (hashed) form. It keeps pupils out of the teacher pages, but it is not
  strong security for sensitive data.
- A backup file includes the PIN, so **Replace everything here** also brings the PIN (and the same recovery code) to the new device.

### Backup file

Results are saved only on the device where they were entered. On the dashboard:

- **Save backup file** downloads one `.json` file with all classes, pupils, tests, practice tries and game progress.
  Keep it in Google Drive or email it to yourself. The sidebar shows when the last backup was saved.
- **Load backup file** shows what is inside the file, then offers:
  - **Add to this device**: keeps everything already there and adds the backup. The same pupil or test is never
    added twice. Use this to combine results from several tablets.
  - **Replace everything here**: the device becomes exactly like the backup. Use this when moving to a new device.

Several tablets? Create the class on the teacher device first, save a backup and **Add** it on each tablet, so
every device knows the same pupils. Later, save a backup on each tablet and **Add** them all on the teacher device.

Note: the browser speech check recognises whole words, not single sounds. It is a helpful guide, not a precise
pronunciation score, and in Chrome it needs the internet.

## Privacy

No login, no server. Pupils are stored by first name or nickname. Classes, tests and progress are saved only on the device (IndexedDB). Video and audio are never recorded or uploaded.
