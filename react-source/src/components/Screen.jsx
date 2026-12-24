import { useEffect, useRef, useState } from 'react'
import Marks from './Marks.jsx'

/* One full screen that stays in place for a moment while you scroll, so the drawing can be read */
export default function Screen({ shape, children }) {
  const ref = useRef(null)
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const check = () => { const b = ref.current.getBoundingClientRect(); setSettled(b.top < innerHeight * .1 && b.bottom > innerHeight * .92) }
    addEventListener('scroll', check, { passive: true }); addEventListener('resize', check); check()
    return () => { removeEventListener('scroll', check); removeEventListener('resize', check) }
  }, [])
  return <section ref={ref} className={`screen ${settled ? 'settled' : ''}`} data-shape={shape}>
    <div className="hold"><div className="copy">{children}</div><Marks shape={shape} /></div>
  </section>
}
