/**
 * Five painted figures in the style of the ones on the schoolyard wall:
 * a round head, a block for the body, bars for arms and legs, all one color.
 */

const head = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
const bar = (points, width = 13) => `<polyline class="bar" stroke-width="${width}" points="${points}"/>`
const line = (d, width = 6) => `<path class="bar" stroke-width="${width}" d="${d}"/>`
const body = (points) => `<polygon points="${points}"/>`
const word = (x, y, text) => `<text x="${x}" y="${y}">${text}</text>`

const FIGURES = {
  // Writing a sum on the board.
  math: [
    line('M106 50h54v46h-54z'),
    line('M120 73h14M127 66v14M142 69h9M142 78h9', 5),
    head(66, 58),
    body('50,75 84,75 80,112 55,112'),
    bar('87,80 101,88'),
    bar('47,81 40,103 47,120', 11),
    bar('61,122 56,158'),
    bar('75,122 82,158'),
  ],
  // Holding up a plant to look at its roots.
  science: [
    head(74, 62),
    body('58,79 92,79 88,114 63,114'),
    bar('95,83 116,72'),
    bar('55,85 52,110 66,122', 11),
    bar('69,124 60,158'),
    bar('83,124 92,158'),
    line('M129 98V60'),
    line('M129 64c0-14 8-20 20-20c0 13-8 20-20 20zM129 76c0-12-7-18-18-18c0 11 7 18 18 18z', 5),
    line('M129 98l-9 12M129 98v15M129 98l9 12', 4),
  ],
  english: [
    line('M94 44h62v40h-36l-14 13v-13h-12z'),
    word(125, 74, 'Hi'),
    head(66, 74),
    body('50,91 84,91 80,124 55,124'),
    bar('87,95 104,112'),
    bar('47,96 36,116', 11),
    bar('62,134 58,160'),
    bar('75,134 80,160'),
  ],
  spanish: [
    line('M40 44h70v40h-10v13l-14-13h-46z'),
    word(75, 74, 'Hola'),
    head(134, 74),
    body('116,91 150,91 145,124 120,124'),
    bar('113,95 96,112'),
    bar('153,96 164,116', 11),
    bar('125,134 120,160'),
    bar('138,134 142,160'),
  ],
  // A parent and a child, hand in hand.
  health: [
    head(72, 56),
    body('55,73 90,73 85,112 61,112'),
    bar('93,78 108,108', 11),
    bar('52,79 44,106', 11),
    bar('67,122 63,158'),
    bar('80,122 84,158'),
    head(134, 92, 9),
    body('121,106 147,106 143,132 125,132'),
    bar('119,111 109,110', 10),
    bar('150,111 156,128', 10),
    bar('130,141 128,158', 10),
    bar('140,141 142,158', 10),
    '<path d="M128 72c-17-11-17-25-7-26c4 0 6 2 7 5c1-3 3-5 7-5c10 1 10 15-7 26z"/>',
  ],
}

/** The disc is decoration: the word under it says the same thing. */
export function figure(name) {
  return `<svg class="figure" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <path class="disc" d="M101 7C154 6 194 46 194 99c1 53-40 94-93 94C47 194 6 153 7 100 6 47 48 8 101 7z"/>
        <g class="paint">${FIGURES[name].join('')}</g>
      </svg>`
}

export const FIGURE_NAMES = Object.keys(FIGURES)
