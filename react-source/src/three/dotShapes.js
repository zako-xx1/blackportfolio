import { PORTRAIT } from './portrait.js'

/* Small dots: stars on the first screen, faint dust behind everything, and his portrait at the end.
   r is a list of three fixed random numbers for each dot. */
const FACE = new Uint16Array(Uint8Array.from(atob(PORTRAIT), c => c.charCodeAt(0)).buffer)

export const DOTS = {
  stars: { full: true, alpha: .55, dot: .8, at(i, r) { return [(r[0] * 2 - 1) * 1.25, (r[1] * 2 - 1) * 1.25, r[2] * -2.4 + .4] } },
  dust: { full: true, alpha: .2, dot: .8, drift: 1, at(i, r) { return [(r[0] * 2 - 1) * 1.25, (r[1] * 2 - 1) * 1.25, r[2] * -2 + .5] } },
  portrait: { alpha: 1, turn: true, square: 1.12, dot: .72, at(i) { const k = i * 3; return [FACE[k] / 32768 - 1, 1 - FACE[k + 1] / 32768, FACE[k + 2] / 65535 * .2 - .08] } }
}
