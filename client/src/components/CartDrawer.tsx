import { Link } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { formatPrice } from '../lib/format'
import { CartLines, EmptyCart, FreeShippingBar } from './CartParts'
import { Sheet } from './Sheet'

export function CartDrawer() {
  const { drawerOpen, closeCart, items, subtotalCents, count } = useCart()
  return (
    <Sheet
      open={drawerOpen}
      onClose={closeCart}
      side
      title={count ? `Panier (${count})` : 'Panier'}
      footer={
        items.length > 0 && (
          <>
            <div className="totals" style={{ marginBottom: 12 }}>
              <div><span>Sous-total</span><b>{formatPrice(subtotalCents)}</b></div>
              <small className="muted">Frais de livraison calculés à l’étape suivante</small>
            </div>
            <Link to="/commande" className="btn btn-primary btn-lg btn-block" onClick={closeCart}>Commander</Link>
            <Link to="/panier" className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={closeCart}>Voir le panier</Link>
          </>
        )
      }
    >
      {items.length === 0 ? (
        <EmptyCart onNavigate={closeCart} />
      ) : (
        <>
          <FreeShippingBar subtotalCents={subtotalCents} />
          <CartLines />
        </>
      )}
    </Sheet>
  )
}
