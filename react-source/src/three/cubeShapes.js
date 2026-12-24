/* What the 1440 cubes build. Each function places cube i and returns
   [x, y, z, size, brightness]. x runs from -1 to 1. turn = [tilt, rotation] of the whole drawing. */
export const COUNT = 1440
const TAU = Math.PI * 2
const part = x => x - Math.floor(x)
const rnd = (i, k) => part(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453)
const bell = (i, k) => Math.sqrt(-2 * Math.log(rnd(i, k) + 1e-5)) * Math.cos(TAU * rnd(i, k + 9))
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// towers made of w x w cubes per floor
function towers(heights, w, pitch, gap, base) {
  const list = []
  heights.forEach((h, c) => { for (let y = 0; y < h; y++) for (let k = 0; k < w * w; k++) list.push([
    (c - (heights.length - 1) / 2) * gap + (k % w - (w - 1) / 2) * pitch, base + (y + .5) * pitch, (Math.floor(k / w) - (w - 1) / 2) * pitch, pitch * .9, c]) })
  return list
}
const SALES = towers([5, 6, 9, 8, 10, 9, 13, 16, 18, 16, 23, 27], 3, .0455, .168, -.62)      // 160 floors x 9
const RETURNS = towers([22, 17, 14, 11, 9, 7, 6, 4], 4, .053, .262, -.6)                      // 90 floors x 16
const season = x => .2 * Math.sin(x * 7.5 + .7) + .09 * Math.sin(x * 15) + .1 * x

export const CUBES = {
  // rocks circling the planet
  ring: { full: true, loose: 1, at(i, t) { const a = rnd(i, 1) * TAU + t * .035, r = 1.28 + bell(i, 2) * .1; return [Math.cos(a) * r, bell(i, 3) * .018, Math.sin(a) * r, (.008 + rnd(i, 4) ** 3 * .022) * smooth(-.8, -.3, Math.cos(a)), .75] }, live: true },
  // raw data
  scatter: { loose: 1, at: i => [bell(i, 1) * .42, bell(i, 2) * .34, bell(i, 3) * .36, .03 + rnd(i, 4) * .04, .5 + rnd(i, 5) * .4] },
  // the same cubes in columns and rows
  table: { turn: [.2, -.44], at(i) { const c = i % 6, x = Math.floor(i / 6) % 4, y = Math.floor(i / 24) % 20, z = Math.floor(i / 480); return [(c - 2.5) * .335 + (x - 1.5) * .071, (9.5 - y) * .071 - .03, (1 - z) * .071, .06, .78] } },
  // the answer: sales by month, best month brightest
  chart: { turn: [.27, -.44], at(i) { const [x, y, z, s, c] = SALES[i]; return [x, y, z, s, c === 11 ? 1.25 : .5] } },
  // loose files on the left run into nine tidy lanes
  pipeline: { turn: [.2, -.34], live: true, at(i, t) {
    const slot = Math.floor(i / 9), x = part(slot / 160 + t * .02) * 2.3 - 1.15, k = smooth(-.55, .2, x), l = i % 9, ends = smooth(-1.15, -.95, x) * smooth(1.15, .98, x)
    return [x, bell(i, 2) * .32 * (1 - k) + (l % 3 - 1) * .2 * k, bell(i, 3) * .3 * (1 - k) + (Math.floor(l / 3) - 1) * .2 * k, (slot % 4 ? (.03 + rnd(i, 4) * .03) * (1 - smooth(.2, .75, k)) : .045) * ends, .5 + k * .5] } },
  // two years of sales as a landscape; it breaks up where the forecast starts
  forecast: { turn: [.42, -.36], at(i) {
    const c = i % 45, r = Math.floor(i / 45), x = c / 44 * 2 - 1, z = (r - 15.5) * .0455, f = Math.max(0, x - .36)
    return [x, season(x) * (1 + .35 * Math.cos(z * 4)) - .05 + bell(i, 2) * f * .42, z + bell(i, 3) * f * .1, .041 * (1 - f * .5), f ? .38 : .5 + season(x) * 1.6] } },
  // returns by product, largest first
  bars: { turn: [.25, .44], at(i) { const [x, y, z, s, c] = RETURNS[i]; return [x, y, z, s, c ? .5 : 1.25] } },
  // out of the way behind the lists and the portrait
  none: { loose: 1, at: i => [bell(i, 1) * .9, bell(i, 2) * .8, -1 + bell(i, 3) * .4, 0, .4] }
}
