/**
 * Pointer-driven effects, wired once with event delegation:
 *   [data-tilt]      3D tilt + moving glare
 *   [data-magnetic]  button drifts toward the pointer
 *   .hero            --mx/--my pointer position for parallax + spotlight
 *   .promo           --mx/--my for the moving highlight
 * Plus the "fly to cart" animation.
 */
const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initFx(): () => void {
  if (!fine() || reduced()) return () => {}
  let tilted: HTMLElement | null = null

  const onMove = (e: PointerEvent) => {
    const t = e.target as Element | null
    if (!t || !(t instanceof Element)) return

    const tilt = t.closest<HTMLElement>('[data-tilt]')
    if (tilted && tilted !== tilt) reset(tilted)
    if (tilt) {
      const r = tilt.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      tilt.style.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`)
      tilt.style.setProperty('--ry', `${((x - 0.5) * 11).toFixed(2)}deg`)
      tilt.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
      tilt.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
      tilt.classList.add('is-tilting')
      tilted = tilt
    }

    const mag = t.closest<HTMLElement>('[data-magnetic]')
    if (mag) {
      const r = mag.getBoundingClientRect()
      mag.style.translate = `${((e.clientX - (r.left + r.width / 2)) * 0.18).toFixed(1)}px ${((e.clientY - (r.top + r.height / 2)) * 0.28).toFixed(1)}px`
    }

    const zoom = t.closest<HTMLElement>('[data-zoom]')
    if (zoom) {
      const r = zoom.getBoundingClientRect()
      zoom.style.setProperty('--zx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
      zoom.style.setProperty('--zy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
    }

    const area = t.closest<HTMLElement>('.hero, .promo')
    if (area) {
      const r = area.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      area.style.setProperty('--px', (x - 0.5).toFixed(3))
      area.style.setProperty('--py', (y - 0.5).toFixed(3))
      area.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      area.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
    }
  }
  const reset = (el: HTMLElement) => {
    el.classList.remove('is-tilting')
    el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg')
  }
  const onLeave = (e: PointerEvent) => {
    const t = e.target as Element | null
    t?.closest<HTMLElement>('[data-magnetic]')?.style.removeProperty('translate')
  }
  document.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerout', onLeave, { passive: true })
  return () => { document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerout', onLeave) }
}

/** Little thumbnail flies from the product to the cart icon. */
export function flyToCart(source: Element | null) {
  if (!source || reduced() || typeof Element.prototype.animate !== 'function') return
  const targets = [...document.querySelectorAll<HTMLElement>('[data-cart-target]')].filter((el) => el.getBoundingClientRect().width > 0)
  const target = targets[0]
  if (!target) return
  const from = source.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const img = source.querySelector('img')
  const size = 64
  const dot = document.createElement('div')
  dot.className = 'fly-dot'
  dot.style.cssText = `left:${from.left + from.width / 2 - size / 2}px;top:${from.top + from.height / 2 - size / 2}px;width:${size}px;height:${size}px;`
  if (img?.currentSrc) dot.style.backgroundImage = `url("${img.currentSrc}")`
  document.body.appendChild(dot)
  const dx = to.left + to.width / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  const anim = dot.animate(
    [
      { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 0 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 70}px) scale(0.7)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.35, offset: 1 },
    ],
    { duration: 780, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' },
  )
  anim.onfinish = () => {
    dot.remove()
    target.classList.remove('cart-pop'); void target.offsetWidth; target.classList.add('cart-pop')
  }
}
