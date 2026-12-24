import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { DOTS } from './dotShapes.js'
import { CUBES, COUNT } from './cubeShapes.js'
import { createPlanet } from './planet.js'

const FOV = 35, { lerp, clamp, smoothstep } = THREE.MathUtils

const dotVertex = `
attribute vec3 to; attribute vec3 seed;
uniform float uMix, uTime, uSize, uDriftA, uDriftB, uTurnA, uTurnB, uAspect; uniform vec2 uMouse; uniform vec3 uCentreA, uCentreB;
varying float vShade;
vec3 turn(vec3 p, vec3 c, float a){ p -= c; float s = sin(a), k = cos(a); p.xz = mat2(k,-s,s,k)*p.xz; return p + c; }
void main(){
  float m = smoothstep(seed.x*.45, .55 + seed.x*.45, uMix);
  vec3 a = turn(position, uCentreA, uTurnA*sin(uTime*.45)*.2), b = turn(to, uCentreB, uTurnB*sin(uTime*.45)*.2), p = mix(a, b, m);
  p += sin(m*3.1416) * (seed - .5) * .35;
  p += sin(uTime*(.25 + seed*.35) + seed.yzx*40.) * (.002 + .02*mix(uDriftA, uDriftB, m));
  vec4 mv = modelViewMatrix * vec4(p, 1.), c = projectionMatrix * mv;
  vec2 d = c.xy/c.w - uMouse; d.x *= uAspect; float push = exp(-dot(d,d)*26.);
  vec2 o = normalize(d + 1e-4) * push * .085; o.x /= uAspect; c.xy += o*c.w; gl_Position = c;
  float near = clamp(3.1/-mv.z, .45, 1.5); vShade = clamp(near*near*.8 + push*.5, .15, 1.);
  gl_PointSize = uSize * near * (.6 + seed.y*.8);
}`
const dotFragment = `uniform float uAlpha; varying float vShade; void main(){ gl_FragColor = vec4(vec3(1.), smoothstep(.5,.3,length(gl_PointCoord-.5))*uAlpha*vShade); }`

export function createScene(canvas) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = Math.min(innerWidth, innerHeight) < 600
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .1, 20)

  /* studio light: one strong lamp with shadows, one behind for the edges */
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .04); pm.dispose()
  scene.environment = env.texture; scene.environmentIntensity = .22
  const key = new THREE.DirectionalLight('#fff', 4.2), rim = new THREE.DirectionalLight('#fff', 1.6)
  key.castShadow = true; key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .012; key.shadow.radius = 4
  Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: .5, far: 8 })
  scene.add(key, key.target, rim, rim.target)

  /* cubes */
  const pivot = new THREE.Group(), cubes = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, .09), new THREE.MeshStandardMaterial({ color: '#fff', roughness: .42, metalness: .12 }), COUNT)
  cubes.castShadow = cubes.receiveShadow = true; cubes.frustumCulled = false; cubes.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  cubes.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(COUNT * 3), 3)
  pivot.add(cubes); scene.add(pivot)
  const rand = Array.from({ length: COUNT }, (_, i) => { const f = k => { const x = Math.sin(i * 91.7 + k * 37.3) * 9631.7; return x - Math.floor(x) }; return { d: f(1) * .5, ax: new THREE.Vector3(f(2) - .5, f(3) - .5, f(4) - .5).normalize(), sp: .2 + f(5) * .7, ph: f(6) * 7, wx: f(7) - .5, wy: f(8) - .5, wz: f(9) - .5 } })

  const planet = createPlanet(); scene.add(planet)

  /* dots */
  const u = { uCentreA: { value: new THREE.Vector3() }, uCentreB: { value: new THREE.Vector3() }, uMouse: { value: new THREE.Vector2(9, 9) } }
  for (const k of ['uMix', 'uTime', 'uSize', 'uDriftA', 'uDriftB', 'uTurnA', 'uTurnB', 'uAlpha', 'uAspect']) u[k] = { value: 0 }
  const points = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ uniforms: u, vertexShader: dotVertex, fragmentShader: dotFragment, transparent: true, depthWrite: false }))
  points.frustumCulled = false; scene.add(points)

  let light = false, slow = 0, frames = 0, W, H, size = 2, n = 0, seed, readyDots = {}, readyCubes = {}, stops = [], current = -1, id = 0, t = 4, last = performance.now(), spot, home
  const mouse = new THREE.Vector2(9, 9), soft = new THREE.Vector2(9, 9), look = new THREE.Vector2(), lookTo = new THREE.Vector2()
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), S = new THREE.Vector3(), E = new THREE.Euler(), O = new THREE.Vector3(), V = new THREE.Vector3()

  const cubeName = s => CUBES[s] ? s : 'none', dotName = s => DOTS[s] ? s : 'dust'

  function dotShape(name) {
    if (readyDots[name]) return readyDots[name]
    const s = DOTS[name], a = W / H, wide = a > 1, a3 = new Float32Array(n * 3)
    const x = s.full ? 0 : wide ? a * .4 : 0, y = s.full || wide ? 0 : .36, k = s.square ? s.square * (wide ? Math.min(a * .52, .82) : Math.min(.5, a * .8)) : 0
    for (let i = 0; i < n; i++) { const v = s.at(i, [seed[i * 3], seed[i * 3 + 1], seed[i * 3 + 2]]); a3[i * 3] = x + v[0] * (k || a); a3[i * 3 + 1] = y + v[1] * (k || 1); a3[i * 3 + 2] = v[2] * (k || 1) }
    return readyDots[name] = { s, a: new THREE.BufferAttribute(a3, 3), c: new THREE.Vector3(x, y, 0) }
  }
  // cube positions measured from the pivot; kept as plain numbers, five per cube
  function cubeShape(name) {
    let r = readyCubes[name]
    if (r && !(r.s.live && r.t !== t)) return r
    if (!r) { const s = CUBES[name]; r = readyCubes[name] = { s, a: new Float32Array(COUNT * 5), q: new THREE.Quaternion().setFromEuler(E.set(...(s.turn || [0, 0]), 0)) } }
    r.t = t
    for (let i = 0; i < COUNT; i++) {
      const v = r.s.at(i, t); let k = home.k
      P.set(v[0], v[1], v[2])
      if (name === 'ring') { k = spot.r; P.applyEuler(E.set(.3, 0, -.24)).multiplyScalar(k).add(O.set(spot.x - home.x, spot.y - home.y, spot.z)) } else P.applyQuaternion(r.q).multiplyScalar(k)
      const j = i * 5; r.a[j] = P.x; r.a[j + 1] = P.y; r.a[j + 2] = P.z; r.a[j + 3] = v[3] * k; r.a[j + 4] = v[4]
    }
    return r
  }

  function resize() {
    if (innerWidth === W && Math.abs(innerHeight - H) < 120) return      // ignore the phone address bar sliding away
    W = Math.max(innerWidth, 1); H = Math.max(innerHeight, 1)
    const dpr = Math.min(devicePixelRatio, light ? 1 : 1.75), a = W / H, wide = a > 1
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false)
    size = (W < 800 ? 2 : 2.2) * dpr; u.uAspect.value = a
    camera.aspect = a; camera.position.z = 1 / Math.tan(FOV * Math.PI / 360); camera.updateProjectionMatrix()
    // where the charts sit, and where the planet sits (both in half window heights)
    home = wide ? { x: a * .43, y: -.02, k: Math.min(a * .42, .9) } : { x: 0, y: .36, k: a * .8 }
    spot = wide ? { x: a * .4, y: -.12, z: -1.1, r: 1.12 } : { x: .1, y: .3, z: -1.1, r: .62 }
    pivot.position.set(home.x, home.y, 0)
    key.position.set(home.x - 1.6, home.y + 2.6, 2.6); key.target.position.copy(pivot.position); rim.position.set(home.x + 2, home.y + 1, -3); rim.target.position.copy(pivot.position)
    const count = W < 800 ? 10000 : 22000
    if (count !== n) {
      n = count; seed = new Float32Array(n * 3); let k = 7
      for (let i = 0; i < seed.length; i++) { k = (k * 16807) % 2147483647; seed[i] = k / 2147483647 }
      points.geometry.dispose(); points.geometry = new THREE.BufferGeometry(); points.geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 3))
    }
    readyDots = {}; readyCubes = {}; current = -1; measure()
  }
  function measure() {
    stops = [...document.querySelectorAll('[data-shape]')].map(e => ({ name: e.dataset.shape, end: e.getBoundingClientRect().bottom + scrollY, marks: [...e.querySelectorAll('[data-at]')].map(el => ({ el, at: el.dataset.at.split(',').map(Number) })) }))
    if (still) draw(0)
  }

  function drawCubes(A, B, m) {
    const a = cubeShape(A), b = cubeShape(B), mx = soft.x * W / H - home.x, my = soft.y - home.y, col = cubes.instanceColor.array
    if (A === 'none' && B === 'none') { cubes.visible = false; return } cubes.visible = true
    for (let i = 0; i < COUNT; i++) {
      const r = rand[i], j = i * 5, k = smoothstep(m, r.d, r.d + .5), arc = Math.sin(k * Math.PI)
      P.set(lerp(a.a[j], b.a[j], k) + arc * r.wx * .5, lerp(a.a[j + 1], b.a[j + 1], k) + arc * r.wy * .5, lerp(a.a[j + 2], b.a[j + 2], k) + arc * r.wz * .8)
      const s = lerp(a.a[j + 3], b.a[j + 3], k), loose = lerp(a.s.loose || 0, b.s.loose || 0, k)
      if (loose) { P.y += Math.sin(t * r.sp + r.ph) * .012 * loose; P.x += Math.cos(t * r.sp * .8 + r.ph) * .012 * loose }
      const dx = P.x - mx, dy = P.y - my, push = Math.exp(-(dx * dx + dy * dy) * 22), len = Math.hypot(dx, dy) + .001      // cubes make way for the cursor
      P.x += dx / len * push * .07; P.y += dy / len * push * .07; P.z += push * .16
      Q.copy(QA.copy(a.q)).slerp(QB.copy(b.q), k)
      const spin = loose * (t * r.sp + r.ph) + arc * 3 * r.sp + push * 1.1
      if (spin) Q.multiply(QA.setFromAxisAngle(r.ax, spin))
      cubes.setMatrixAt(i, M.compose(P, Q, S.setScalar(Math.max(s, 1e-5))))
      const c = lerp(a.a[j + 4], b.a[j + 4], k); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = c * c
    }
    cubes.instanceMatrix.needsUpdate = cubes.instanceColor.needsUpdate = true
  }
  function drawMarks(stop, name) {
    const r = readyCubes[name]; if (!stop.marks.length || !r) return
    for (const { el, at } of stop.marks) {
      V.set(...at).applyQuaternion(r.q).multiplyScalar(home.k); pivot.localToWorld(V); V.project(camera)
      el.style.transform = `translate(${(V.x + 1) * W / 2}px,${(1 - V.y) * H / 2}px)`
    }
  }

  function draw(dt) {
    t += dt; u.uTime.value = t
    const mid = scrollY + H / 2, half = H * .42; let i = 0
    while (i < stops.length - 2 && mid > stops[i].end + half) i++
    if (stops.length < 2) return
    const A = stops[i], B = stops[i + 1], a = dotShape(dotName(A.name)), b = dotShape(dotName(B.name))
    if (i !== current) {
      current = i; points.geometry.setAttribute('position', a.a); points.geometry.setAttribute('to', b.a)
      u.uDriftA.value = a.s.drift || 0; u.uDriftB.value = b.s.drift || 0; u.uTurnA.value = a.s.turn ? 1 : 0; u.uTurnB.value = b.s.turn ? 1 : 0
      u.uCentreA.value.copy(a.c); u.uCentreB.value.copy(b.c)
    }
    const m = clamp((mid - A.end + half) / (half * 2), 0, 1); u.uMix.value = m
    u.uAlpha.value = lerp(a.s.alpha, b.s.alpha, m); u.uSize.value = size * lerp(a.s.dot || 1, b.s.dot || 1, m)
    if (soft.x > 5 || mouse.x > 5) soft.copy(mouse); else soft.lerp(mouse, 1 - Math.exp(-dt * 9))
    u.uMouse.value.copy(soft); look.lerp(lookTo, 1 - Math.exp(-dt * 3))

    const up = scrollY / H * 2                                            // the planet leaves with the first screen
    planet.visible = up < 2.6
    if (planet.visible) { planet.position.set(spot.x + look.x * .03, spot.y + up * .8 + look.y * .02, spot.z); planet.scale.setScalar(spot.r); planet.userData.ground.rotation.set(.35, t * .018, .2) }
    const calm = i === 0 ? m : 1; pivot.rotation.set(-look.y * .12 * calm, (look.x * .17 + Math.sin(t * .3) * .07) * calm, 0); pivot.updateMatrixWorld()
    drawCubes(cubeName(A.name), cubeName(B.name), m)
    if (m === 0) drawMarks(A, cubeName(A.name)); else if (m === 1) drawMarks(B, cubeName(B.name))
    renderer.render(scene, camera)
  }
  const loop = now => { const dt = clamp((now - last) / 1000, 0, .05); last = now; draw(dt); id = requestAnimationFrame(loop)
    // slow computer: after two seconds of low frame rate, switch to fewer pixels and no shadows
    if (!light && ++frames > 40) { slow += dt > .034 ? 1 : -.5; if (slow < 0) slow = 0; if (slow > 60) { light = true; key.castShadow = false; W = 0; resize() } }
  }
  const move = e => { mouse.set(clamp(e.clientX / innerWidth, 0, 1) * 2 - 1, 1 - clamp(e.clientY / innerHeight, 0, 1) * 2); lookTo.copy(mouse) }
  const leave = () => mouse.set(9, 9)
  const lift = e => { if (e.pointerType === 'touch') leave() }
  const page = () => { cancelAnimationFrame(id); if (!document.hidden) { last = performance.now(); id = requestAnimationFrame(loop) } }
  const redraw = () => draw(0)
  const watch = new ResizeObserver(measure)

  addEventListener('resize', resize); resize(); watch.observe(document.body)
  if (still) addEventListener('scroll', redraw, { passive: true })
  else { addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', lift); addEventListener('pointercancel', lift); document.addEventListener('mouseleave', leave); document.addEventListener('visibilitychange', page); id = requestAnimationFrame(loop) }

  return { dispose() {
    cancelAnimationFrame(id); watch.disconnect(); removeEventListener('resize', resize); removeEventListener('scroll', redraw); removeEventListener('pointermove', move); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift)
    document.removeEventListener('mouseleave', leave); document.removeEventListener('visibilitychange', page)
    scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }); env.dispose(); renderer.dispose()
  } }
}
