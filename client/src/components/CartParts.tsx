import { Link } from 'react-router-dom'
import type { CSSProperties } from 'react'
import { useCart } from '../lib/cart'
import type { CartItem } from '../lib/cart'
import { formatPrice } from '../lib/format'
import { useMeta } from '../lib/meta'
import { Icon } from './Icon'
import { ProductImage } from './ProductImage'

export function CartThumb({ item }: { item: Pick<CartItem, 'imageUrl' | 'name' | 'color' | 'categorySlug'> }) {
  return (
    <div className="cart-thumb" style={{ '--c': item.color } as CSSProperties}>
      <ProductImage imageUrl={item.imageUrl} name={item.name} color={item.color} category={item.categorySlug} />
    </div>
  )
}

export function Qty({ value, max, onChange, small }: { value: number; max: number; onChange: (n: number) => void; small?: boolean }) {
  return (
    <div className={`qty${small ? ' sm' : ''}`}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="Diminuer la quantité">
        <Icon name="minus" />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Augmenter la quantité">
        <Icon name="plus" />
      </button>
    </div>
  )
}

export function FreeShippingBar({ subtotalCents }: { subtotalCents: number }) {
  const threshold = useMeta().shipping.colissimo.freeFromCents
  if (!threshold || subtotalCents <= 0) return null
  const left = threshold - subtotalCents
  return (
    <div className="free-ship">
      {left > 0 ? (
        <>Plus que <b>{formatPrice(left)}</b> pour la livraison offerte en France 🚚</>
      ) : (
        <>🎉 <b>Livraison offerte</b> en France pour cette commande</>
      )}
      <div className="bar"><i style={{ width: `${Math.min(100, (subtotalCents / threshold) * 100)}%` }} /></div>
    </div>
  )
}

export function CartLines() {
  const { items, setQty, remove } = useCart()
  return (
    <div className="cart-lines">
      {items.map((i) => (
        <div className="cart-line" key={i.productId}>
          <Link to={`/produit/${i.slug}`}><CartThumb item={i} /></Link>
          <div>
            <h4><Link to={`/produit/${i.slug}`}>{i.name}</Link></h4>
            <div className="muted" style={{ fontSize: '.85rem' }}>{formatPrice(i.priceCents)}</div>
            <div className="meta">
              <Qty small value={i.quantity} max={i.stock} onChange={(n) => setQty(i.productId, n)} />
              <b>{formatPrice(i.priceCents * i.quantity)}</b>
            </div>
            <button className="rm" onClick={() => remove(i.productId)}>Retirer</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyCart({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="empty">
      <Icon name="bag" className="" />
      <h3>Votre panier est vide</h3>
      <p>Découvrez nos bijoux et minéraux, choisis un par un.</p>
      <Link to="/boutique" className="btn btn-primary" onClick={onNavigate}>Voir la boutique</Link>
    </div>
  )
}
