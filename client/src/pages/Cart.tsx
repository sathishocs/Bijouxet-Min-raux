import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { formatPrice, useTitle } from '../lib/format'
import { CartLines, EmptyCart, FreeShippingBar } from '../components/CartParts'
import { Icon } from '../components/Icon'

export default function Cart() {
  useTitle('Panier')
  const { items, subtotalCents } = useCart()
  const [params] = useSearchParams()

  return (
    <div className="container">
      <div className="page-hero"><h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Votre panier</h1></div>
      {params.get('annule') && (
        <div className="alert alert-info" style={{ marginTop: 16 }}>Paiement annulé — votre panier a été conservé. Vous pouvez reprendre votre commande.</div>
      )}
      {items.length === 0 ? <EmptyCart /> : (
        <div className="cart-page" style={{ marginTop: 20 }}>
          <div>
            <FreeShippingBar subtotalCents={subtotalCents} />
            <CartLines />
          </div>
          <aside className="panel checkout-summary">
            <h2>Récapitulatif</h2>
            <div className="totals">
              <div><span>Sous-total</span><b>{formatPrice(subtotalCents)}</b></div>
              <div className="muted"><span>Livraison</span><span>Calculée à l’étape suivante</span></div>
            </div>
            <Link to="/commande" className="btn btn-primary btn-lg btn-block" style={{ marginTop: 18 }}>Passer la commande</Link>
            <Link to="/boutique" className="btn btn-ghost btn-block" style={{ marginTop: 8 }}>Continuer mes achats</Link>
            <div className="secure"><Icon name="lock" />Paiement 100 % sécurisé</div>
          </aside>
        </div>
      )}
    </div>
  )
}
