import { useEffect, useRef } from 'react'

export default function Hero({ site }) {
  const photo = useRef(null)
  // The portrait turns a little towards the cursor
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const move = e => {
      if (e.pointerType === 'touch' || scrollY > innerHeight) return
      const x = e.clientX / innerWidth * 2 - 1, y = e.clientY / innerHeight * 2 - 1
      photo.current.style.transform = `perspective(1100px) translate(${x * 10}px,${y * 4 + 4}px) rotateY(${x * 8}deg) rotateX(${-y * 3}deg)`
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])
  return <section id="top" className="hero" data-shape="ring">
    <img ref={photo} src="images/zakwan.webp" alt={`${site.first} ${site.last}`} width="760" height="848" />
    <div>
      <h1>{site.first}<br />{site.last}</h1>
      <p><b>{site.role}.</b> {site.intro}</p>
      <a className="btn" href="#work">See the work</a>
    </div>
  </section>
}
