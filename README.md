# Children of the Andes

The site of a volunteer program that taught children in San Pedro de Cajas, a weaving town in the highlands of
Junín, Peru. It says what the program was, in English and Spanish, and makes math and word worksheets to print.

![The first screen: two students run past a painted school wall. The program's name is painted on the court in front of it](docs/screenshot.webp)

## Run it

Needs Node 22 or later. Nothing to install.

```sh
npm run dev            # builds dist/ and serves it on http://localhost:8000
npm test               # words, links, privacy rules, worksheets, map geometry
```

The browser checks (accessibility, phone width, printing) need two test tools once:

```sh
npm ci && npx playwright install chromium
npm run test:browser   # leaves pictures in evidence/
```

## Where things are

```
src/content.js     every word, both languages, with the source of each fact
src/pages.js       the pages
src/wall.js        moves the camera and the footballer along the wall
src/player.js      draws him from joint angles
src/motion.js      fetches photos early and lets each picture arrive
src/photos.json    every photo, its sizes, and whether it is cleared to show
src/figures.js     the five painted figures
src/worksheet.js   makes the sheets (shared by the browser and the tests)
src/climb.js       draws the ground from Lima to the town
public/            photos, drawings and fonts, copied as they are
scripts/photos.py  makes every photo size from the originals in this repo's history
build.js           writes dist/
```

`docs/assets.md` says where each picture went. `docs/plans/` holds the plan behind the redesign and `docs/adr/` what may be shown and why. Read
`docs/adr/0001-what-the-site-may-show.md` before adding a photo or a download.

## Publish it

Any static host works. `vercel.json` holds the settings for Vercel. Set `SITE_URL` to the site's address so
link previews and the language tags get full addresses. No other setting, key or account is needed.

## Credits

Lorenzo Scaturchio, Paulo and Jet, first built at HackMerced in March 2020. MIT licensed (see `LICENSE`); the
photos belong to the program. Fonts: Londrina Solid and Andika, SIL Open Font License. Ground heights: Terrain
Tiles on AWS Open Data.
