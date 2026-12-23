/** Geometry of the climb drawing. Shared by the build, the page and the tests. */

export const WIDTH = 1200
export const HEIGHT = 400
const BASE = 376
/** Heights are drawn this many times taller than distances. The caption says so. */
export const STRETCH = 10
export const TOWN_KM = 156.1

export function scales(profile) {
  const first = profile[0][0]
  const last = profile[profile.length - 1][0]
  const perKm = WIDTH / (last - first)
  return {
    x: (km) => (km - first) * perKm,
    y: (m) => BASE - (m / 1000) * perKm * STRETCH,
  }
}

export function groundPath(profile) {
  const { x, y } = scales(profile)
  const top = profile.map(([km, m]) => `${x(km).toFixed(1)} ${y(m).toFixed(1)}`).join('L')
  return `M0 ${HEIGHT}L${top}L${WIDTH} ${HEIGHT}Z`
}

/** The line walked, from Lima to the town. */
export function trailPath(profile) {
  const { x, y } = scales(profile)
  const points = [...profile.filter(([km]) => km >= 0 && km < TOWN_KM), [TOWN_KM, heightAt(profile, TOWN_KM)]]
  return `M${points.map(([km, m]) => `${x(km).toFixed(1)} ${y(m).toFixed(1)}`).join('L')}`
}

/** Height of the ground at a distance from Lima, between the measured points. */
export function heightAt(profile, km) {
  const i = profile.findIndex(([at]) => at >= km)
  if (i <= 0) return profile[i === 0 ? 0 : profile.length - 1][1]
  const [k0, m0] = profile[i - 1]
  const [k1, m1] = profile[i]
  return m0 + ((m1 - m0) * (km - k0)) / (k1 - k0)
}
