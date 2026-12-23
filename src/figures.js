import { KICK, playerMarkup } from './player.js'

/**
 * Five painted figures in the style of the ones on the schoolyard wall:
 * a round head, a block for the body, bars for arms and legs, all one color.
 */

const head = (x, y, r = 11) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
const bar = (points, width = 13) => `<polyline class="bar" stroke-width="${width}" points="${points}"/>`
const line = (d, width = 6) => `<path class="bar" stroke-width="${width}" d="${d}"/>`
const body = (points) => `<polygon points="${points}"/>`
const word = (x, y, text) => `<text x="${x}" y="${y}">${text}</text>`
/** A part that comes alive once the figure is painted. style.css says how each kind moves. */
const alive = (kind, ...parts) => `<g class="${kind}">${parts.join('')}</g>`

const FIGURES = {
  // Writing a sum on the board.
  math: [
    line('M106 50h54v46h-54z'),
    line('M120 73h14M127 66v14M142 69h9M142 78h9', 5),
    head(66, 58),
    body('50,75 84,75 80,112 55,112'),
    alive('waves', bar('87,80 101,88')),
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
    alive(
      'sways',
      line('M129 98V60'),
      line('M129 64c0-14 8-20 20-20c0 13-8 20-20 20zM129 76c0-12-7-18-18-18c0 11 7 18 18 18z', 5),
    ),
    line('M129 98l-9 12M129 98v15M129 98l9 12', 4),
  ],
  english: [
    line('M94 44h62v40h-36l-14 13v-13h-12z'),
    word(125, 74, 'Hi'),
    head(66, 74),
    body('50,91 84,91 80,124 55,124'),
    alive('waves', bar('87,95 104,112')),
    bar('47,96 36,116', 11),
    bar('62,134 58,160'),
    bar('75,134 80,160'),
  ],
  spanish: [
    line('M40 44h70v40h-10v13l-14-13h-46z'),
    word(75, 74, 'Hola'),
    head(134, 74),
    body('116,91 150,91 145,124 120,124'),
    alive('waves left', bar('113,95 96,112')),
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
    alive('beats', '<path d="M128 72c-17-11-17-25-7-26c4 0 6 2 7 5c1-3 3-5 7-5c10 1 10 15-7 26z"/>'),
  ],
}

/** The disc is decoration: the word under it says the same thing. */
export function figure(name) {
  return `<svg class="figure" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <path class="disc" pathLength="1" d="M101 7C154 6 194 46 194 99c1 53-40 94-93 94C47 194 6 153 7 100 6 47 48 8 101 7z"/>
        <g class="paint">${FIGURES[name].join('')}</g>
      </svg>`
}

export const FIGURE_NAMES = Object.keys(FIGURES)

/** Painted clouds for the sky above the climb. */
export const clouds = () => `<path class="clouds" d="M330 72h44a8 8 0 0 1 0 16h-72a7 7 0 0 1 0-14h10a15 15 0 0 1 18-2zM585-62h58a9 9 0 0 1 0 18h-96a7 7 0 0 1 0-14h14a18 18 0 0 1 24-4zM880-20h40a7 7 0 0 1 0 14h-76a6 6 0 0 1 0-12h13a15 15 0 0 1 23-2z"/>`

/** The footballer who leaves his circle on the schoolyard wall, and his ball. wall.js moves them. */
export const player = () => `<svg class="player painted" viewBox="-80 -90 160 180" aria-hidden="true" focusable="false">${playerMarkup(KICK)}</svg>
          <svg class="kickball painted" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false"><circle r="9.5"/><path d="M-1.7-7a1.7 1.7 0 0 1 3.4 0v3.4a1.7 1.7 0 0 1-3.4 0z"/></svg>`

/** The button on a video, painted like the wall's figures. */
export const play = () => `<svg class="play painted" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
            <path class="disc" pathLength="1" d="M101 7C154 6 194 46 194 99c1 53-40 94-93 94C47 194 6 153 7 100 6 47 48 8 101 7z"/>
            <g class="paint"><path d="M80 57c-4-3-9 0-9 5l-1 76c0 5 5 8 9 5l64-38c4-3 4-8 0-11z"/></g>
          </svg>`

/** Long clouds lit from below, across the last sky. */
export const sunsetClouds = () => `<svg class="glow" viewBox="0 0 1440 330" preserveAspectRatio="xMidYMin slice" focusable="false"><path fill="#a80c1e" d="M-20 58c90-22 150-10 214-20 88-14 142 6 204 4 40 0 70 10 96 18-90 8-150 2-220 10-110 12-190 0-294 10zM1010 40c70-20 150-8 210-18 80-12 160 2 240-6v40c-90 10-150 0-226 8-80 8-150 0-224-24z"/><path fill="#ff8a2a" d="M70 150c60-14 104-4 160-12 70-10 118 6 178 6-60 14-116 6-170 14-62 8-110 4-168-8zM1090 132c50-14 96-6 146-14 66-10 124 4 224-2v22c-80 8-130 0-190 8-70 8-124 2-180-14z"/><path fill="#ffc64d" d="M330 214c48-10 84-2 128-8 56-8 92 4 140 4-48 12-92 6-134 12-50 6-88 2-134-8zM1040 206c44-10 80-4 122-10 52-8 90 4 142 4-46 12-90 6-132 12-50 6-90 2-132-6z"/></svg>`

/** The person who walks up from Lima. Their feet are at 0,0. */
export const walker = () => `<g class="walker"><path class="pack" d="M-15-41h9v20h-9z"/><circle cx="2" cy="-52" r="7"/><path d="M-6-43H7l-2 24h-10z"/><path class="step" d="M0-20V-3"/><path class="step" d="M0-20V-3"/></g>`

/** A condor that crosses the sky while he climbs. */
export const condor = () => `<div class="condor" aria-hidden="true"><svg viewBox="0 0 160 60" focusable="false"><path d="M80 34c-16-14-42-22-78-14l9 3-7 3 11 2-5 4 13 0-3 5c20-4 34 0 46 7l-4 9 11-4 7 5 7-5 11 4-4-9c12-7 26-11 46-7l-3-5 13 0-5-4 11-2-7-3 9-3c-36-8-62 0-78 14z"/></svg></div>`

/** From the first version: assets/logos/event_icon.svg, with the marked day as a part of its own. */
export const calendar = () => `<svg class="calendar" data-in="mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/><path class="day" d="M17 12h-5v5h5z"/></svg>`
