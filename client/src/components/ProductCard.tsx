import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import type { Product } from '../lib/api'
import { useCart } from '../lib/cart'
import { flyToCart } from '../lib/fx'
import { formatPrice, isUniquePiece } from '../lib/format'
import { Icon } from './Icon'
import { ProductImage } from './ProductImage'
import { Reveal } from './Reveal'

export function ProductCard({ product: p, index = 0 }: { product: Product; index?: number }) {
  const { add } = useCart()
  const [done, setDone] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const media = useRef<HTMLDivElement>(null)
  const onAdd = () => {
    if (!add(p)) return
    flyToCart(media.current)
    setDone(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setDone(false), 1200)
  }
  const out = p.stock <= 0
  const sale = p.compareAtCents && p.compareAtCents > p.priceCents
  const href = `/produit/${p.slug}`

  return (
    <Reveal as="article" className={`pcard${out ? ' is-out' : ''}`} delay={(index % 4) * 80}>
      <div className="pcard-media" ref={media} data-tilt style={{ '--c': p.color } as CSSProperties}>
        <Link to={href} aria-label={p.name} className="pcard-link">
          <ProductImage imageUrl={p.imageUrl} name={p.name} color={p.color} category={p.category.slug} />
        </Link>
        <div className="pcard-badges">
          {out && <span className="badge badge-out">Épuisé</span>}
          {!out && isUniquePiece(p) && <span className="badge badge-unique">Pièce unique</span>}
          {!out && p.isNew && <span className="badge badge-new">Nouveau</span>}
          {!out && sale && <span className="badge badge-sale">Promo</span>}
        </div>
        <button className={`pcard-add${done ? ' done' : ''}`} disabled={out} onClick={onAdd} aria-label={`Ajouter ${p.name} au panier`}>
          <Icon name={done ? 'check' : 'plus'} />
        </button>
      </div>
      <Link to={href} className="pcard-body">
        {p.stone && <span className="pcard-stone">{p.stone}</span>}
        <span className="pcard-name">{p.name}</span>
        <span className="pcard-price">
          <span>{formatPrice(p.priceCents)}</span>
          {sale && <s>{formatPrice(p.compareAtCents!)}</s>}
        </span>
      </Link>
    </Reveal>
  )
}

export function ProductGridSkeleton({ n = 8 }: { n?: number }) {
  return (
    <div className="grid-products" aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i}>
          <div className="skeleton" style={{ aspectRatio: '1' }} />
          <div className="skeleton" style={{ height: 14, width: '40%', marginTop: 12 }} />
          <div className="skeleton" style={{ height: 16, width: '85%', marginTop: 8 }} />
        </div>
      ))}
    </div>
  )
}
