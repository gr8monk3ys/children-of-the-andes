# The living mural

Asked for on 2026-12-22: faster photos, animation throughout, every asset used, and a site that could win on
Awwwards.

## What recent winners have in common

Looked at Ponpon Mania (a comic told by scrolling), Siena Film Foundation and Floema, all Sites of the Month.

- One world, not a page with effects. A character or an object carries you through it.
- The camera moves inside the scene. Sections do not just follow each other.
- Type is part of the picture: very large, touching or standing behind what is shown.
- A few flat, strong colors, and transitions made from the site's own shapes.
- The controls stay small and quiet.

## The idea

The schoolyard photo has a footballer painted on its wall. When you scroll, he steps out of his circle and runs
with the ball. The camera follows him, sideways, along the same wall as it goes on in paint:

1. **The yard.** The photo, with the program's name painted on the court.
2. **The wall.** Five subjects, painted as he gets to them. The volunteers' photo hangs in a panel.
3. **The way up.** The wall ends, its blue becomes the sky, and the court becomes the real ground from Lima to
   the town. He runs it. The height counts up with him.
4. **The town.** A painted circle opens around him onto the photo of San Pedro de Cajas.
5. **On paper.** Weavings are woven in, the alpacas look up, the court lines of the 2020 plan are painted, a
   worksheet solves itself.
6. **The end.** The wall stops at a section in the red, white and red of Peru's flag, with the town's church.
   Then the sun sets behind San Pedro de Cajas, drawn over the town photo in the flat style of the first
   version's Machu Picchu. The footballer isn't here: the owner found him too much, twice.

Pictures are on the wall, titles are painted on the ground, and he runs over them.

## Rules

- Scrolling stays the reader's own: no hijacking, no loader, no sound.
- Without JavaScript, with reduced motion, or on a screen under 34rem tall, the same page is laid out as normal
  sections. Same words, same order. It is not a lesser version, it is the base the mural is built on.
- Nothing moves by itself for more than five seconds.
- Photos: AVIF with WebP behind it, four sizes, a blurred stand-in in the stylesheet, first photo first, the rest
  fetched as soon as the page is in.
- No packages.
- Photos with children's faces stay out (ADR 0001); their places on the wall exist and open with one word in
  `src/photos.json`.

## What it came to

Photos, measured in Chromium in CI with the network slowed down, whole page scrolled, old site against new:

| | Old | New |
|---|---|---|
| Phone (3x screen), all photos | 696 KB | 333 KB |
| Computer (2x screen), all photos | 696 KB | 449 KB |
| First photo on slow 4G, phone | 1.9 s | 1.0 s |
| First photo on slow 4G, computer | 2.3 s | 1.1 s |

On an ordinary 4G line the first photo takes about 0.3 s, old or new. 95% of frames took 17 ms or less while
scrolling the whole page, on the CI machine. Nobody has tried it on a real phone yet.
