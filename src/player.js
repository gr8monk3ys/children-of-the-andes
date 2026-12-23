/**
 * The footballer from the schoolyard wall, drawn from joint angles so that he can move.
 * Shared by the build (standing still) and the page (running).
 *
 * Lengths are in hundredths of his height, measured from the hip, y down. Angles are in degrees from
 * straight down, positive toward where he faces.
 */

const rad = Math.PI / 180
const from = ([x, y], angle, length) => [x + Math.sin(angle * rad) * length, y + Math.cos(angle * rad) * length]

/** As he is painted on the wall, about to kick. Read off the photo. */
export const KICK = { lean: 40, armA: -90, elbowA: 0, armB: 47, elbowB: -74, legA: -43, kneeA: 0, legB: -39, kneeB: 0 }
export const STAND = { lean: 4, armA: -16, elbowA: 14, armB: 14, elbowB: 16, legA: -7, kneeA: 0, legB: 10, kneeB: 4 }

/** One step of a run. `turn` goes round once every two strides. */
export function run(turn, climb = 0) {
  const a = Math.sin(turn)
  const b = Math.cos(turn)
  return {
    lean: 15 + climb * 14,
    armA: -48 * a,
    elbowA: 72,
    armB: 48 * a,
    elbowB: 72,
    legA: 42 * a + 10 + climb * 8,
    kneeA: 14 + 72 * Math.max(0, b) + climb * 10,
    legB: -42 * a + 10 + climb * 8,
    kneeB: 14 + 72 * Math.max(0, -b) + climb * 10,
  }
}

export const mix = (one, two, part) =>
  Object.fromEntries(Object.keys(one).map((key) => [key, one[key] + (two[key] - one[key]) * part]))

/** The shapes for a pose, and how far below the hip his lowest foot is. */
export function shapes(pose) {
  const hip = [0, 0]
  const neck = from(hip, 180 - pose.lean, 35)
  const head = from(hip, 180 - pose.lean * 0.85, 50)
  const across = [Math.cos(pose.lean * rad), Math.sin(pose.lean * rad)]
  const limb = (start, angle, bend, upper, lower) => {
    const joint = from(start, angle, upper)
    return [start, joint, from(joint, angle + bend, lower)]
  }
  const arm = (angle, elbow) => limb(neck, angle, elbow, 15, 15)
  const leg = (angle, knee) => limb(from(hip, angle, 7), angle, -knee, 17, 21)
  const legs = [leg(pose.legA, pose.kneeA), leg(pose.legB, pose.kneeB)]
  const corner = ([x, y], side) => [x + across[0] * side, y + across[1] * side]
  const path = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
  return {
    head,
    torso: `${path([corner(neck, -9), corner(neck, 9), corner(hip, 7), corner(hip, -7)])}Z`,
    limbs: [arm(pose.armA, pose.elbowA), arm(pose.armB, pose.elbowB), ...legs].map(path),
    foot: Math.max(...legs.map((points) => Math.max(points[1][1], points[2][1]))) + 4,
  }
}

/** The figure as markup. The hip is at 0,0. */
export function playerMarkup(pose) {
  const { head, torso, limbs } = shapes(pose)
  const limb = (d) => `<path class="limb" d="${d}"/>`
  return `${limb(limbs[0])}${limb(limbs[2])}<path class="torso" d="${torso}"/><circle class="head" r="8.5" cx="${head[0].toFixed(1)}" cy="${head[1].toFixed(1)}"/>${limb(limbs[3])}${limb(limbs[1])}`
}
