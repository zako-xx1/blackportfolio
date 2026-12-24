import { useEffect, useRef } from 'react'
import { createDots } from '../three/dots.js'

/* The Three.js canvas behind the page. Every element with data-shape tells the dots what to draw. */
export default function Dots() {
  const ref = useRef(null)
  useEffect(() => {
    let dots
    try { dots = createDots(ref.current) } catch (e) { console.warn('3D is not available on this device', e) }
    return () => dots?.dispose()
  }, [])
  return <canvas id="dots" ref={ref} aria-hidden="true" />
}
