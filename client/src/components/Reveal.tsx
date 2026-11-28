import { createElement, useEffect, useRef, useState } from 'react'
import type { CSSProperties, ElementType, ReactNode } from 'react'

interface Props {
  as?: ElementType
  className?: string
  /** stagger, in ms */
  delay?: number
  children: ReactNode
}

/** Fades + lifts its content into view the first time it scrolls onto the screen. */
export function Reveal({ as = 'div', className = '', delay = 0, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setShown(true); return }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setShown(true); io.disconnect() }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return createElement(
    as,
    { ref, className: `reveal${shown ? ' in' : ''} ${className}`.trim(), style: { '--d': `${delay}ms` } as CSSProperties },
    children,
  )
}
