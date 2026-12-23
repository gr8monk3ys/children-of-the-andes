# 0001: What the site may show

Date: 2026-12-22

The first version was built in a weekend and showed everything we had. Three things are now kept off the site.

**Photos where a child's face can be recognised.** Four of the nine photos show students up close, some with
a school badge. We hold no record that their families agreed. They stay out until someone who can say so says
so. The schoolyard photo is used because both students are seen from the side, running, with their faces
turned away or under a hat. For the same reason the school is not named.

**The worksheet zips.** The math sheets are from Math-Drills, whose terms forbid making them available on
another site. The English sheets are an English Out There book published through Bookboon, "reproduction in
whole or in part prohibited" without a licence. The site makes its own sheets instead.

**The old trip.** The schedule printed private addresses, and the Apply link led to a form nobody here could
check. The program's record ends in June 2021, so the site does not recruit.

Their places are ready: `src/photos.json` lists them with `"cleared": false`. Once the families' or the
program's yes is on record, set that photo to `true`, run `python3 scripts/photos.py`, and name it in the test
that guards the list. It then hangs on the wall after the five subjects, in both languages, with its text already
written. In the photo called `lesson` a volunteer's name tag can be read, so blur it first.

`test/site.test.js` fails when a photo, an address or an apply or donate link comes back.
