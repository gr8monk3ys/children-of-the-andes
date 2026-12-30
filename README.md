# Children of the Andes

The site of a volunteer program that taught children in San Pedro de Cajas, a weaving town in the highlands of
Junín, Peru. It says what the program was, in English and Spanish, and makes math and word worksheets to print.

![The first screen: two students run past a painted school wall. The program's name is painted on the court in front of it](docs/screenshot.webp)

University students came for two weeks a year, from 2013 to 2021. There is no trip to sign up for now, and the site says
so. It is finished but [not online yet](docs/go-live.md).

## What is on it

- **A painted wall.** The first screen is the school's wall. As you scroll, the page moves along it, and a painted
  footballer runs off it and comes with you. Without JavaScript, with reduced motion or on a short screen, the same
  words stand as ordinary sections.
- **The way up.** The real ground on a straight line from Lima to the town, 4,014 meters above the sea. You move along
  it.
- **Worksheets.** Adding, subtracting, multiplying, dividing, and words in English and Spanish. Each number makes a
  different sheet, and the same number always makes the same one. Volunteers could not count on internet in the town, so
  they printed everything before they left.
- **Two videos** the program made in 2017 and 2018. YouTube loads only when you press play. Nothing else on the site
  asks another server for anything.

## What it leaves out

The first version was built in a weekend and showed everything we had. This one leaves three things out.
`npm test` fails if one of those photos, a private address or a way to apply comes back.

- **Photos where a child's face can be recognised.** Four of the nine photos show students up close, and we hold no
  record that their families agreed. The school is not named, for the same reason.
- **Other people's worksheets.** The old downloads belonged to other publishers. The site makes its own.
- **The old trip.** Its schedule printed private addresses.

Every fact on the site has its source written in [`src/content.js`](src/content.js). A fact without one stays off.
[`docs/adr/0001-what-the-site-may-show.md`](docs/adr/0001-what-the-site-may-show.md) has the reasons in full. Read it
before adding a photo or a download.

## Run it

Needs Node 22 or later, and Python 3 to serve the pages. Nothing to install.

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
src/films.js       puts YouTube's player in when someone presses play
src/photos.json    every photo, its sizes, and whether it is cleared to show
src/figures.js     the five painted figures
src/worksheet.js   makes the sheets (shared by the browser and the tests)
src/climb.js       draws the ground from Lima to the town
public/            photos, drawings and fonts, copied as they are
scripts/photos.py  makes every photo size from the originals in this repo's history
build.js           writes dist/
```

[`docs/assets.md`](docs/assets.md) says where each picture went. [`docs/plans/`](docs/plans) holds the plan behind the
redesign.

## Publish it

Any static host works, at the root of its own domain or subdomain. `vercel.json` holds the settings for Vercel.

| Setting | What it does |
|---|---|
| `SITE_URL` | The site's own address, like `https://name.example.com`. Fills the canonical, language and share tags, `sitemap.xml` and `robots.txt`. Until it is set, search engines are told to stay out. |
| `TEACHER_URL` | Sarahy's site for teachers. Puts a link to it at the bottom of every page. No link until it is set. |

[`docs/go-live.md`](docs/go-live.md) has the steps, from the Vercel project to the DNS record.

## Credits

[Lorenzo Scaturchio](https://lscaturchio.xyz), Paulo and Jet, first built at HackMerced in March 2020. The code is
GPL-3.0 (see [LICENSE](LICENSE)); the photos belong to the program. Fonts: Londrina Solid and Andika, SIL Open Font
License. Ground heights: Terrain Tiles on AWS Open Data.
