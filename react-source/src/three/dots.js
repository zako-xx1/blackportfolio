import * as THREE from 'three'
import { SHAPES } from './shapes.js'

const FOV = 35
const vertex = `
attribute vec3 to; attribute vec3 seed;
uniform float uMix, uTime, uSize, uDriftA, uDriftB, uTurnA, uTurnB, uAspect; uniform vec2 uMouse; uniform vec3 uCentreA, uCentreB;
varying float vShade;
vec3 turn(vec3 p, vec3 c, float a){ p -= c; float s = sin(a), k = cos(a); p.xz = mat2(k,-s,s,k)*p.xz; return p + c; }
void main(){
  float m = smoothstep(seed.x*.45, .55 + seed.x*.45, uMix);           // every dot leaves at its own moment
  vec3 a = turn(position, uCentreA, uTurnA*sin(uTime*.45)*.2), b = turn(to, uCentreB, uTurnB*sin(uTime*.45)*.2);
  vec3 p = mix(a, b, m);
  p += sin(m*3.1416) * (seed - .5) * .35;                             // and takes its own path
  p += sin(uTime*(.25 + seed*.35) + seed.yzx*40.) * (.002 + .02*mix(uDriftA, uDriftB, m));
  vec4 mv = modelViewMatrix * vec4(p, 1.), c = projectionMatrix * mv;
  vec2 d = c.xy/c.w - uMouse; d.x *= uAspect;                          // the cursor pushes dots aside
  float push = exp(-dot(d,d)*26.);
  vec2 o = normalize(d + 1e-4) * push * .085; o.x /= uAspect; c.xy += o*c.w;
  gl_Position = c;
  float near = clamp(3.1/-mv.z, .45, 1.5);
  vShade = clamp(near*near*.8 + push*.5, .15, 1.);
  gl_PointSize = uSize * near * (.75 + seed.y*.5);
}`
const fragment = `
uniform float uAlpha; varying float vShade;
void main(){ float a = smoothstep(.5,.3,length(gl_PointCoord-.5)); gl_FragColor = vec4(vec3(1.), a*uAlpha*vShade); }`

export function createDots(canvas) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' })
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .1, 20)
  const u = { uCentreA: { value: new THREE.Vector3() }, uCentreB: { value: new THREE.Vector3() }, uMouse: { value: new THREE.Vector2(9, 9) } }
  for (const k of ['uMix', 'uTime', 'uSize', 'uDriftA', 'uDriftB', 'uTurnA', 'uTurnB', 'uAlpha', 'uAspect']) u[k] = { value: 0 }
  const points = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthTest: false, depthWrite: false }))
  points.frustumCulled = false; scene.add(points)

  let W, H, size = 2, n = 0, seed, ready = {}, stops = [], current = -1, id = 0, t = 0, last = performance.now()
  const mouse = new THREE.Vector2(9, 9), tilt = new THREE.Vector2(), tiltTo = new THREE.Vector2()

  // Where a shape sits: right half on a wide window, upper half on a phone
  const place = full => {
    const a = W / H
    if (full) return { x: 0, y: 0, sx: a, sy: 1 }
    return a > 1 ? { x: a * .4, y: 0, sx: Math.min(a * .52, 1.02), sy: .82 } : { x: 0, y: .36, sx: a * .86, sy: Math.min(.5, a * .8) }
  }
  function shape(name) {
    if (ready[name]) return ready[name]
    const s = SHAPES[name] || SHAPES.scatter, p = place(s.full), a = new Float32Array(n * 3)
    const round = s.square ? Math.min(p.sx, p.sy) * s.square : 0
    for (let i = 0; i < n; i++) { const v = s.at(i, n, [seed[i * 3], seed[i * 3 + 1], seed[i * 3 + 2]]); a[i * 3] = p.x + v[0] * (round || p.sx); a[i * 3 + 1] = p.y + v[1] * (round || p.sy); a[i * 3 + 2] = v[2] * (round || .6) }
    return ready[name] = { s, a: new THREE.BufferAttribute(a, 3), c: new THREE.Vector3(p.x, p.y, 0) }
  }
  function resize() {
    if (innerWidth === W && Math.abs(innerHeight - H) < 120) return      // ignore the phone address bar sliding away
    W = innerWidth; H = innerHeight
    const dpr = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false)
    size = (W < 800 ? 2 : 2.2) * dpr; u.uAspect.value = W / H
    camera.aspect = W / H; camera.position.z = 1 / Math.tan(FOV * Math.PI / 360); camera.updateProjectionMatrix()
    const count = W < 800 ? 10000 : 22000
    if (count !== n) {
      n = count; seed = new Float32Array(n * 3); let k = 7
      for (let i = 0; i < seed.length; i++) { k = (k * 16807) % 2147483647; seed[i] = k / 2147483647 }
      points.geometry.dispose(); points.geometry = new THREE.BufferGeometry(); points.geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 3))
    }
    ready = {}; current = -1; measure()
  }
  function measure() { stops = [...document.querySelectorAll('[data-shape]')].map(e => ({ name: e.dataset.shape, end: e.getBoundingClientRect().bottom + scrollY })); if (still) draw(0) }

  function draw(dt) {
    t += dt; u.uTime.value = t
    // find the nearest border between two sections: the dots change shape while it crosses the window
    const mid = scrollY + H / 2, half = H * .42; let i = 0
    while (i < stops.length - 2 && mid > stops[i].end + half) i++
    if (i !== current && stops.length > 1) {
      current = i; const A = shape(stops[i].name), B = shape(stops[i + 1].name)
      points.geometry.setAttribute('position', A.a); points.geometry.setAttribute('to', B.a)
      u.uDriftA.value = A.s.drift || 0; u.uDriftB.value = B.s.drift || 0; u.uTurnA.value = A.s.turn ? 1 : 0; u.uTurnB.value = B.s.turn ? 1 : 0
      u.uCentreA.value.copy(A.c); u.uCentreB.value.copy(B.c)
    }
    const m = Math.min(1, Math.max(0, (mid - stops[i].end + half) / (half * 2))); u.uMix.value = m
    u.uAlpha.value = THREE.MathUtils.lerp(shape(stops[i].name).s.alpha, shape(stops[i + 1].name).s.alpha, m)
    u.uSize.value = size * THREE.MathUtils.lerp(shape(stops[i].name).s.dot || 1, shape(stops[i + 1].name).s.dot || 1, m)
    if (u.uMouse.value.x > 5 || mouse.x > 5) u.uMouse.value.copy(mouse); else u.uMouse.value.lerp(mouse, 1 - Math.exp(-dt * 10))
    tilt.lerp(tiltTo, 1 - Math.exp(-dt * 3)); points.rotation.set(-tilt.y * .035, tilt.x * .06, 0)
    renderer.render(scene, camera)
  }
  const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; draw(dt); id = requestAnimationFrame(loop) }
  const move = e => { mouse.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); tiltTo.copy(mouse) }
  const leave = () => mouse.set(9, 9)
  const page = () => { cancelAnimationFrame(id); if (!document.hidden) { last = performance.now(); id = requestAnimationFrame(loop) } }
  const redraw = () => draw(0)
  const watch = new ResizeObserver(measure)

  addEventListener('resize', resize); resize(); watch.observe(document.body)
  if (still) addEventListener('scroll', redraw, { passive: true })
  else { addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', e => { if (e.pointerType === 'touch') leave() }); document.addEventListener('mouseleave', leave); document.addEventListener('visibilitychange', page); id = requestAnimationFrame(loop) }

  return { dispose() {
    cancelAnimationFrame(id); watch.disconnect(); removeEventListener('resize', resize); removeEventListener('scroll', redraw); removeEventListener('pointermove', move)
    document.removeEventListener('mouseleave', leave); document.removeEventListener('visibilitychange', page); points.geometry.dispose(); points.material.dispose(); renderer.dispose()
  } }
}
