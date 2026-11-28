import { useId } from 'react'

/**
 * Elegant faceted-gem placeholder, tinted with the stone's colour.
 * Shown only where a product has no photo yet (and as the image-load fallback).
 */

function parse(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.padEnd(6, '0')
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)]
}
/** Mix a colour toward white (t>0) or black (t<0). */
function shade(hex: string, t: number): string {
  const [r, g, b] = parse(hex)
  const target = t >= 0 ? 255 : 0
  const k = Math.abs(t)
  const m = (c: number) => Math.round(c + (target - c) * k)
  return `rgb(${m(r)},${m(g)},${m(b)})`
}

// [points, lightness shift] — crown on top, pavilion below
const FACETS: [string, number][] = [
  ['62,70 100,70 80,100', 0.5],
  ['100,70 138,70 120,100', 0.28],
  ['100,70 120,100 80,100', 0.4],
  ['62,70 80,100 38,100', 0.18],
  ['138,70 162,100 120,100', -0.08],
  ['38,100 80,100 100,162', 0.08],
  ['80,100 120,100 100,162', -0.04],
  ['120,100 162,100 100,162', -0.26],
]

export function StoneArt({ color, className = '' }: { category?: string; color: string; className?: string }) {
  const uid = useId().replace(/:/g, '')
  return (
    <svg className={`art ${className}`} viewBox="0 0 200 200" role="img" aria-hidden="true">
      <defs>
        <radialGradient id={`h${uid}`} cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor={shade(color, 0.7)} stopOpacity="0.55" />
          <stop offset="1" stopColor={shade(color, 0.7)} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="78" fill={`url(#h${uid})`} />
      <ellipse cx="100" cy="172" rx="40" ry="5" fill={shade(color, -0.4)} opacity="0.14" />
      <g strokeLinejoin="round">
        {FACETS.map(([pts, l], i) => (
          <polygon key={i} points={pts} fill={shade(color, l)} stroke="#fff" strokeOpacity="0.55" strokeWidth="0.8" />
        ))}
      </g>
    </svg>
  )
}
