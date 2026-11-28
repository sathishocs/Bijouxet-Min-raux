import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Product as ProductT, Store } from '../lib/api'
import { useCart } from '../lib/cart'
import { flyToCart } from '../lib/fx'
import { formatPrice, isUniquePiece, stockLabel, useTitle } from '../lib/format'
import { useMeta } from '../lib/meta'
import { SITE } from '../lib/site'
import { Qty } from '../components/CartParts'
import { Icon } from '../components/Icon'
import { ProductCard } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import NotFound from './NotFound'

function ProductView({ product: p, related }: { product: ProductT; related: ProductT[] }) {
  const { add, openCart, items } = useCart()
  const { shipping } = useMeta()
  const [qty, setQty] = useState(1)
  useTitle(p.name)
  const { data: stores } = useApi<Store[]>('/stores')

  // structured data for search engines (price, availability, image)
  useEffect(() => {
    const ld = document.createElement('script')
    ld.type = 'application/ld+json'
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.ref, description: p.shortDescription,
      image: p.imageUrl ? [new URL(p.imageUrl, location.origin).href] : undefined, brand: { '@type': 'Brand', name: 'Minéral Création' },
      offers: { '@type': 'Offer', priceCurrency: 'EUR', price: (p.priceCents / 100).toFixed(2), availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: location.href },
    })
    document.head.appendChild(ld)
    return () => { ld.remove() }
  }, [p])

  const inCart = items.find((i) => i.productId === p.id)?.quantity ?? 0
  const remaining = Math.max(p.stock - inCart, 0)
  const unique = isUniquePiece(p)
  const st = stockLabel(p.stock, unique)
  const sale = p.compareAtCents && p.compareAtCents > p.priceCents
  const disabled = remaining <= 0
  const media = useRef<HTMLDivElement>(null)
  const onAdd = () => { if (add(p, Math.min(qty, remaining))) { setQty(1); flyToCart(media.current) } }

  return (
    <div className="container has-sticky">
      <div className="pdp">
        <div className="pdp-media" ref={media} data-zoom style={{ '--c': p.color } as CSSProperties}>
          <ProductImage imageUrl={p.imageUrl} name={p.name} color={p.color} category={p.category.slug} eager />
        </div>

        <div className="pdp-info">
          <nav className="crumbs" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link><span aria-hidden>/</span>
            <Link to={`/boutique?categorie=${p.category.slug}`}>{p.category.name}</Link>
          </nav>
          {p.stone && <div className="eyebrow">{p.stone}</div>}
          <h1>{p.name}</h1>
          <div className="pdp-ref">Réf. {p.ref}</div>
          <div className="price">
            <b>{formatPrice(p.priceCents)}</b>
            {sale && <s>{formatPrice(p.compareAtCents!)}</s>}
            <span className="muted" style={{ fontSize: '.8rem' }}>TTC</span>
          </div>
          <div className={`stock ${st.tone}`}>{st.text}</div>
          <p style={{ color: 'var(--ink-2)' }}>{p.shortDescription}</p>

          {p.properties.length > 0 && (
            <div className="props" aria-label="Propriétés traditionnellement associées">
              {p.properties.map((x) => <span className="chip" key={x}>{x}</span>)}
            </div>
          )}

          <div className="buy-row">
            {!unique && !disabled && <Qty value={qty} max={remaining} onChange={(n) => setQty(Math.min(Math.max(n, 1), remaining))} />}
            <button className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={disabled} onClick={onAdd}>
              <Icon name="bag" />{p.stock <= 0 ? 'Épuisé' : disabled ? 'Déjà dans votre panier' : 'Ajouter au panier'}
            </button>
          </div>
          {inCart > 0 && (
            <button className="btn btn-soft btn-block" style={{ marginBottom: 18 }} onClick={openCart}>Voir mon panier ({inCart})</button>
          )}

          <div className="trust">
            <div><Icon name="truck" /><span>Livraison offerte dès {formatPrice(shipping.colissimo.freeFromCents)} · expédié sous 48-72 h</span></div>
            <div className="pickup"><Icon name="store" /><span>Retrait gratuit en magasin
              <span className="pickup-chips">{(stores ?? []).map((s) => <Link key={s.id} to={`/magasins/${s.slug}`}>{s.city}</Link>)}</span></span></div>
            <div><Icon name="lock" /><span>Paiement 100 % sécurisé</span></div>
            <div><Icon name="refresh" /><span>Retour possible sous {SITE.returnDays} jours</span></div>
          </div>

          <details className="acc" open>
            <summary>Description</summary>
            <div className="acc-body"><p>{p.description || p.shortDescription}</p>
              <p style={{ marginBottom: 0 }}>Les pierres sont naturelles : leur couleur, leurs motifs et leur forme peuvent légèrement différer de la photo.</p></div>
          </details>
          <details className="acc">
            <summary>Caractéristiques</summary>
            <div className="acc-body">
              <dl className="specs">
                {p.stone && (<><dt>Pierre</dt><dd>{p.stone}</dd></>)}
                {p.origin && (<><dt>Origine</dt><dd>{p.origin}</dd></>)}
                <dt>Poids</dt><dd>{p.weightG} g</dd>
                <dt>Catégorie</dt><dd>{p.category.name}</dd>
                <dt>Référence</dt><dd>{p.ref}</dd>
              </dl>
            </div>
          </details>
          <details className="acc">
            <summary>Livraison & retours</summary>
            <div className="acc-body">
              <p>Expédition par Colissimo suivi sous 48 à 72 h après paiement. Retrait gratuit en magasin. Vous disposez de {SITE.returnDays} jours après réception pour exercer votre droit de rétractation.</p>
              <p style={{ marginBottom: 0 }}><Link to="/livraison" style={{ color: 'var(--brand)', textDecoration: 'underline' }}>Détails de livraison</Link></p>
            </div>
          </details>
          <details className="acc">
            <summary>Entretien de vos pierres</summary>
            <div className="acc-body">
              <p style={{ marginBottom: 0 }}>Évitez les produits chimiques, les chocs et l’exposition prolongée au soleil. Nettoyez à l’eau claire avec un chiffon doux. Retirez vos bijoux pour le sport, la douche et la piscine.</p>
            </div>
          </details>
          <p className="disclaimer">
            La lithothérapie est une pratique de bien-être traditionnelle. Les propriétés évoquées n’ont pas fait l’objet de preuves scientifiques et ne remplacent pas un avis médical.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section" style={{ paddingTop: 16 }}>
          <div className="section-head"><h2>Vous aimerez aussi</h2></div>
          <div className="grid-products">{related.map((r) => <ProductCard key={r.id} product={r} />)}</div>
        </section>
      )}

      <div className="pdp-sticky">
        <div className="p">{formatPrice(p.priceCents)}<small>{st.text}</small></div>
        <button className="btn btn-primary" disabled={disabled} onClick={onAdd}>
          {p.stock <= 0 ? 'Épuisé' : disabled ? 'Dans le panier' : 'Ajouter au panier'}
        </button>
      </div>
    </div>
  )
}

export default function Product() {
  const { slug } = useParams()
  const { data, error, loading } = useApi<{ product: ProductT; related: ProductT[] }>(`/products/${slug}`)

  if (error && !data) return <NotFound message="Ce produit n’existe plus ou n’est plus disponible." />
  if (loading || !data || data.product.slug !== slug) {
    return (
      <div className="container pdp" aria-busy="true">
        <div className="skeleton" style={{ aspectRatio: '1', borderRadius: 24 }} />
        <div>
          <div className="skeleton" style={{ height: 40, width: '80%' }} />
          <div className="skeleton" style={{ height: 24, width: '30%', marginTop: 16 }} />
          <div className="skeleton" style={{ height: 120, marginTop: 24 }} />
        </div>
      </div>
    )
  }
  return <ProductView key={data.product.id} product={data.product} related={data.related} />
}
