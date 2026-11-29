# Full Out

A calm, cheer-themed spelling and writing app for a homeschooled athlete working around a 4th–5th grade level. Short rounds unlock motions, jumps, and looks for a routine she can arrange and watch. It runs in the browser, installs on an iPad from Safari, and keeps working offline after the first load.

There is no account and no server. Progress stays on the device in `localStorage`.

## Practice

- **Spelling:** short rounds of 6 words. Hear it and type, unscramble, fill the gaps, pick the spelling, or build it with letter tiles. Words she misses come back sooner. Three correct rounds in a row, with space between them, and a word is mastered.
- **Writing:** fix a sentence, build a chant, add a describing word, write from a story spark, or do a 3-sentence challenge with a capital, an end mark, and a “makes sense” check.
- **Routine:** counts buy the next move and drop it into an open part of the routine (walk-in, chant, jumps, dance, hit pose, ending). The locker is where she swaps moves and changes her uniform, bow, poms, floor, and sign.
- **Craft room:** the same counts dye, glitter, sticker, and pattern her uniform, bow, poms, and sign.
- **Block gym:** a pixel-craft gym she builds with chunky blocks. Turn it on and it shows behind her on the mat. Original art, not a copy of any game.
- **Brain break:** a 30-second stretch or motion between rounds. Real stunts stay with a coach. The hit poses in the app are just poses.

Sound, a 4-minute round timer, and a larger dyslexia-friendly font can be toggled from the top bar. The first tap turns on speech and cheer sounds. Hearing uses the iPad’s own voice. Turn the volume up, and switch off Silent Mode if the voice stays quiet.

## Run it locally

```bash
npm install
npm run build
npm start
```

Open `http://127.0.0.1:8734`. `npm start` serves the built `app/` folder. For day-to-day coding, `npm run dev` starts Vite on the same port.

## Put it on the web

The site is static and uses relative paths, so it can live at a domain root or in a subfolder.

**GitHub Pages:** this repo includes `.github/workflows/pages.yml`, which publishes the built `app/` folder. For a project site that is the `/full-out/` path (`https://<user>.github.io/full-out/`). The manifest, icons, and service worker use relative paths (`./`), so Add to Home Screen and offline mode work from that subpath. In the repo, set Settings → Pages → Build and deployment → Source to **GitHub Actions**. A push to `main` deploys.

**Netlify or Vercel:** set the publish directory to `app`. You can leave the build command empty, because `app/` is already built. If you prefer to build on the host, use `npm run build` and publish `app`.

Do not open `index.html` as a file. Service workers need `http` or `https`.

## Install on an iPad

1. Open the site in **Safari** (not another browser).
2. Tap **Share**, then **Add to Home Screen**.
3. Open **Full Out** from the new icon once while you are online so it can save the app for later.
4. After that, it opens full screen and works offline.

If you publish an update, open the icon once online to refresh it.

## Grown-up area

On the mat, tap **Grown-up area** and answer the multiplication question. You can see time practiced, the streak, mastered words, trouble words, accuracy by spelling pattern, and writing she submitted. Add a custom spelling list with one word per line. A sentence after `|` is optional:

```
rhythm | Keep the rhythm of the chant.
pyramid
```

Custom lists show up when she mixes words, and as their own set. Type `RESET` to erase everything on that device.
