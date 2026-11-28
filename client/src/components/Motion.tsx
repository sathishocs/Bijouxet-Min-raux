import { Fragment, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

/** Headline that rises word by word. Pass plain words; wrap emphasised ones as {em: 'oasis'}. */
export function SplitWords({ words }: { words: (string | { em: string })[] }) {
  return (
    <>
      {words.map((w, i) => {
        const em = typeof w !== 'string'
        const text = typeof w === 'string' ? w : w.em
        const inner = <span className="word-in" style={{ '--i': i } as React.CSSProperties}>{text}</span>
        return (
          <Fragment key={i}>
            <span className="word">{em ? <em>{inner}</em> : inner}</span>{' '}
          </Fragment>
        )
      })}
    </>
  )
}

/** Counts from `from` to `to` once visible. */
export function CountUp({ to, from = 0, suffix = '', duration = 1400 }: { to: number; from?: number; suffix?: ReactNode; duration?: number }) {
  const ref = useRef<HTMLElement>(null)
  const [n, setN] = useState(from)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return }
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const p = Math.min((t - t0) / duration, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        setN(Math.round(from + (to - from) * eased))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to, from, duration])

  return <b ref={ref as React.RefObject<HTMLElement>}>{n}{suffix}</b>
}

/** Thin brand-coloured reading progress bar + a back-to-top button with a progress ring. */
export function ScrollProgress() {
  const [p, setP] = useState(0)
  useEffect(() => {
    const on = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setP(h > 0 ? Math.min(window.scrollY / h, 1) : 0)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  const C = 2 * Math.PI * 18
  return (
    <>
      <div className="scroll-bar" aria-hidden="true"><i style={{ transform: `scaleX(${p})` }} /></div>
      <button className={`to-top${p > 0.08 ? ' show' : ''}`} aria-label="Remonter en haut de page" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" className="ring-bg" /><circle cx="22" cy="22" r="18" className="ring" strokeDasharray={C} strokeDashoffset={C * (1 - p)} /></svg>
        <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6" /></svg>
      </button>
    </>
  )
}
