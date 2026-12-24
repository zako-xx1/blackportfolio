import { useEffect, useRef } from 'react'
import { createScene } from '../three/scene.js'

/* The Three.js canvas behind the page. Every element with data-shape tells the scene what to build. */
export default function Scene() {
  const ref = useRef(null)
  useEffect(() => {
    let scene
    try { scene = createScene(ref.current) } catch (e) { console.warn('3D is not available on this device', e) }
    return () => scene?.dispose()
  }, [])
  return <canvas id="scene" ref={ref} aria-hidden="true" />
}
