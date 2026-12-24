/* What the dots can draw. Each function places dot i of n in a box from -1 to 1.
   r is a list of three fixed random numbers for that dot. */
import { PORTRAIT } from './portrait.js'

const FACE = new Uint16Array(Uint8Array.from(atob(PORTRAIT), c => c.charCodeAt(0)).buffer)
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const bell = r => (Math.sqrt(-2 * Math.log(r[0] + 1e-6)) * Math.cos(6.283 * r[1])) * .36

const part = x => x - Math.floor(x)

const sales = x => -.62 + .95 * smooth(-1.1, 1.1, x) + .13 * Math.sin(x * 7) + .07 * Math.sin(x * 17 + 1)
const season = x => .02 + .3 * Math.sin(x * 9.5 + .6) + .1 * Math.sin(x * 23) + .16 * x

export const SHAPES = {
  // rolling ground under the first screen
  field: { full: true, alpha: .42, at(i, n, r) { const x = r[0] * 2 - 1, z = r[1] * 2 - 1; return [x * 1.3, -.93 + .09 * Math.sin(x * 5 + z * 3) + .06 * Math.sin(x * 11 - z * 4), z * 1.6] } },
  // raw data
  scatter: { alpha: .85, drift: 1, at(i, n, r) { return [bell([part(i * .7548777), part(i * .5698403)]) * 1.3, bell([part(i * .8191725), part(i * .6710436)]) * 1.05, (r[1] - .5) * 1.2] } },
  // the same dots, sorted into columns and rows
  table: { alpha: .85, at(i, n) {
    const cols = 6, rows = 24, per = Math.floor(n / (cols * rows)), k = i % (cols * rows), c = k % cols, w = Math.floor(k / cols)
    const j = Math.floor(i / (cols * rows)), line = 2, len = Math.ceil(per / line), fill = [.62, .9, .5, .8, .56, .7][c] + .16 * Math.sin(w * 2.3 + c * 4)
    return [-1 + c * .34 + ((j % len) / len) * .29 * fill, .84 - w * .072 - Math.min(1, Math.floor(j / len)) * .014, 0]
  } },
  // the answer: one clear line with everything beneath it
  chart: { alpha: .9, at(i, n, r) { const x = r[0] * 2 - 1, y = sales(x); return i % 5 === 0 ? [x, y + (r[1] - .5) * .012, .05] : [Math.round(x * 44) / 44, -.85 + (y + .85) * r[1], 0] } },
  // loose files on the left run into tidy lanes on the right
  pipeline: { alpha: .85, at(i, n, r) { const x = r[0] * 2 - 1, lane = ((i % 7) - 3) * .13, k = smooth(-.75, .25, x); return [x, bell([r[1] * .98 + .01, r[2]]) * 1.3 * (1 - k) + (lane + (r[2] - .5) * .012) * k, (r[1] - .5) * .9 * (1 - k)] } },
  // a seasonal line, then a cone for how sure the forecast is
  forecast: { alpha: .9, at(i, n, r) {
    const cut = .35
    if (i % 5 < 3) { const x = -1 + r[0] * (1 + cut); return [x, season(x) + (r[1] - .5) * .014, 0] }
    if (i % 5 === 3) { const x = -1 + Math.round(r[0] * 60) / 60 * (1 + cut); return [x, season(x) - .55 * r[1] * r[1], 0] }
    const x = cut + r[0] * (1 - cut); return [x, season(cut) + .14 * (x - cut) + .16 * Math.sin((x - cut) * 9) + bell([r[1] * .98 + .01, r[2]]) * (x - cut) * 1.05, 0]
  } },
  // returns by product, largest first
  bars: { alpha: .85, at(i, n, r) { const b = 11, h = [1.55, 1.3, 1.12, .9, .76, .6, .5, .38, .3, .22, .16], sum = 7.79; let u = r[2] * sum, k = 0; while (k < b - 1 && u > h[k]) u -= h[k++]; return [-1 + k * .184 + r[0] * .125, -.8 + r[1] * h[k], 0] } },
  // almost nothing behind the lists
  quiet: { full: true, alpha: .13, drift: 1, at(i, n, r) { return [(r[0] * 2 - 1) * 1.15, (r[1] * 2 - 1) * 1.15, (r[2] - .5) * 1.4] } },
  // his portrait, drawn with the same dots
  portrait: { alpha: 1, turn: true, square: 1.12, dot: .72, at(i) { const k = i * 3; return [FACE[k] / 32768 - 1, 1 - FACE[k + 1] / 32768, FACE[k + 2] / 65535 * .2 - .08] } }
}
