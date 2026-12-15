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
| `src/lib/` | Helpers: saving progress on the device, read-aloud |

## The QR cube

Open **Me → Print cube faces (QR)** (or go to `#/print`) on the published link, choose a cube and print on A4 card.
Cut the solid lines, fold the dashed lines and glue the grey tabs. Each face's QR code holds a link to the app,
so it can be scanned with **Scan cube** in the app or with any phone camera.

## Privacy

No login, no server. Progress is saved only on the device (IndexedDB). Video and audio are never recorded or uploaded.
