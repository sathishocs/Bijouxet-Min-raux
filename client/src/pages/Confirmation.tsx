import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { OrderSummary } from '../lib/api'
import { useCart } from '../lib/cart'
import { formatPrice, useTitle } from '../lib/format'
import { CartThumb } from '../components/CartParts'
import { Icon } from '../components/Icon'
import NotFound from './NotFound'

export default function Confirmation() {
  useTitle('Confirmation de commande')
  const [params] = useSearchParams()
  const orderId = params.get('order')
  const demo = params.get('demo') === '1'
  const { clear } = useCart()
  const [tick, setTick] = useState(0)
  const { data: order, error, loading } = useApi<OrderSummary>(orderId ? `/orders/${orderId}` : null, [tick])

  // Card payments may take a moment to be confirmed by Stripe → poll for a short while.
  useEffect(() => {
    if (order?.status !== 'pending' || tick >= 10) return
    const t = window.setTimeout(() => setTick((n) => n + 1), 2000)
    return () => window.clearTimeout(t)
  }, [order?.status, tick])

  // Once the order is confirmed, empty the cart.
  useEffect(() => {
    if (order && order.status !== 'pending' && order.status !== 'cancelled') clear()
  }, [order, clear])

  if (!orderId || (error && !order)) return <NotFound message="Commande introuvable." />
  if (!order && loading) return <div className="container"><div className="skeleton" style={{ height: 320, marginTop: 40 }} /></div>
  if (!order) return null

  const pending = order.status === 'pending'
  const cancelled = order.status === 'cancelled'
  const toPayInStore = order.paymentMethod === 'store'
  const pickup = order.shippingMethod === 'pickup'

  return (
    <div className="container">
      <div className="confirm">
        {cancelled ? (
          <>
            <h1>Commande annulée</h1>
            <p className="muted">Le paiement n’a pas abouti et la commande n° {order.number} a été annulée. Vos articles sont de nouveau disponibles.</p>
            <Link to="/panier" className="btn btn-primary">Retourner au panier</Link>
          </>
        ) : (
          <>
            <div className="check-anim"><Icon name="check" /></div>
            <div className="eyebrow">Commande n° {order.number}</div>
            <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3rem)' }}>
              {pending ? 'Paiement en cours de validation…' : `Merci ${order.firstName} !`}
            </h1>
            <p className="muted" style={{ marginTop: 10 }}>
              {pending && 'Nous attendons la confirmation de votre banque. Cette page se met à jour automatiquement.'}
              {!pending && toPayInStore && 'Votre commande est enregistrée. Vous la réglerez au moment du retrait ; nous vous prévenons dès qu’elle est prête.'}
              {!pending && !toPayInStore && pickup && 'Paiement reçu. Nous préparons votre commande et vous prévenons dès qu’elle est prête à être retirée.'}
              {!pending && !toPayInStore && !pickup && 'Paiement reçu. Votre colis sera expédié sous 48 à 72 h par Colissimo.'}
            </p>
            {demo && <div className="alert alert-info" style={{ marginTop: 14 }}>Mode démo : aucun paiement réel n’a été effectué.</div>}
          </>
        )}

        {!cancelled && (
          <div className="panel">
            {order.pickupStore && (
              <div className="info-card" style={{ marginBottom: 16, background: 'var(--brand-xl)' }}>
                <Icon name="pin" />
                <div><b>Retrait : {order.pickupStore.name}</b><span>{order.pickupStore.address}<br />{order.pickupStore.phone}</span></div>
              </div>
            )}
            {order.items.map((i) => (
              <div className="summary-item" key={i.ref + i.name}>
                <CartThumb item={{ imageUrl: i.imageUrl, name: i.name, color: '#a78bfa', categorySlug: 'pebble' }} />
                <span>{i.name}<br /><small className="muted">Qté {i.quantity}</small></span>
                <b>{formatPrice(i.unitPriceCents * i.quantity)}</b>
              </div>
            ))}
            <div className="totals" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
              <div><span>Sous-total</span><span>{formatPrice(order.subtotalCents)}</span></div>
              {order.discountCents > 0 && <div className="discount"><span>Code promo {order.couponCode}</span><span>−{formatPrice(order.discountCents)}</span></div>}
              <div><span>Livraison</span><span>{order.shippingCents === 0 ? 'Offerte' : formatPrice(order.shippingCents)}</span></div>
              <div className="grand"><span>{toPayInStore ? 'À payer en magasin' : 'Total payé'}</span><span>{formatPrice(order.totalCents)}</span></div>
            </div>
          </div>
        )}
        <div style={{ marginTop: 24 }}>
          <Link to="/boutique" className="btn btn-ghost">Continuer mes achats</Link>
        </div>
      </div>
    </div>
  )
}
