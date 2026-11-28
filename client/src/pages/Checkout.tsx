import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError, useApi } from '../lib/api'
import type { CouponCheck, ShippingMethod, Store } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { formatPrice, useTitle } from '../lib/format'
import { useMeta } from '../lib/meta'
import { CartThumb, EmptyCart } from '../components/CartParts'
import { Icon } from '../components/Icon'

const COUNTRIES: Record<string, string> = {
  BE: 'Belgique', LU: 'Luxembourg', CH: 'Suisse', DE: 'Allemagne', ES: 'Espagne', IT: 'Italie', NL: 'Pays-Bas',
  PT: 'Portugal', AT: 'Autriche', IE: 'Irlande', DK: 'Danemark', SE: 'Suède', FI: 'Finlande', PL: 'Pologne',
  CZ: 'Tchéquie', GR: 'Grèce',
}

interface Form {
  email: string; firstName: string; lastName: string; phone: string
  shippingMethod: ShippingMethod; pickupStoreId: number | null
  line1: string; line2: string; postalCode: string; city: string; country: string
  paymentMethod: 'card' | 'store'; note: string
}
type Errors = Partial<Record<keyof Form | 'form', string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Checkout() {
  useTitle('Commande')
  const { items, subtotalCents } = useCart()
  const { shipping } = useMeta()
  const { data: stores } = useApi<Store[]>('/stores')
  const { user } = useAuth()
  const [couponInput, setCouponInput] = useState('')
  const [coupon, setCoupon] = useState<CouponCheck | null>(null)
  const [couponError, setCouponError] = useState('')
  const [couponBusy, setCouponBusy] = useState(false)
  const [f, setF] = useState<Form>({
    email: '', firstName: '', lastName: '', phone: '', shippingMethod: 'colissimo', pickupStoreId: null,
    line1: '', line2: '', postalCode: '', city: '', country: 'FR', paymentMethod: 'card', note: '',
  })
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((cur) => ({ ...cur, [k]: v }))
    setErrors((e) => ({ ...e, [k]: undefined, form: undefined }))
  }

  // prefill from the customer account
  useEffect(() => {
    if (!user) return
    setF((cur) => ({ ...cur, email: cur.email || user.email, firstName: cur.firstName || user.firstName, lastName: cur.lastName || user.lastName, phone: cur.phone || user.phone }))
  }, [user])

  // default pickup store once loaded
  useEffect(() => {
    if (stores?.length && f.pickupStoreId === null) setF((cur) => ({ ...cur, pickupStoreId: stores[0].id }))
  }, [stores, f.pickupStoreId])

  const rule = shipping[f.shippingMethod]
  const baseShipping = rule.cents === 0 ? 0 : subtotalCents >= rule.freeFromCents ? 0 : rule.cents
  const discountCents = coupon?.ok ? coupon.discountCents ?? 0 : 0
  const shippingCents = coupon?.ok && coupon.freeShipping ? 0 : baseShipping
  const total = subtotalCents - discountCents + shippingCents

  const checkCoupon = async (code: string) => {
    const r = await api<CouponCheck>('/coupons/validate', { method: 'POST', json: { code, subtotalCents, shippingMethod: f.shippingMethod } })
    return r
  }
  const applyCoupon = async () => {
    if (!couponInput.trim()) return
    setCouponBusy(true)
    setCouponError('')
    try {
      const r = await checkCoupon(couponInput.trim())
      if (r.ok) { setCoupon(r); setCouponInput('') } else setCouponError(r.error ?? 'Code promo invalide')
    } catch { setCouponError('Impossible de vérifier le code. Réessayez.') }
    setCouponBusy(false)
  }
  // keep the discount honest when the cart or delivery mode changes
  useEffect(() => {
    if (!coupon?.ok || !coupon.code) return
    let live = true
    checkCoupon(coupon.code).then((r) => {
      if (!live) return
      if (r.ok) setCoupon(r)
      else { setCoupon(null); setCouponError(r.error ?? 'Code promo invalide') }
    }).catch(() => {})
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotalCents, f.shippingMethod])
  const pickup = f.shippingMethod === 'pickup'

  const chooseShipping = (m: ShippingMethod) => {
    setF((cur) => ({
      ...cur,
      shippingMethod: m,
      country: m === 'colissimo' ? 'FR' : m === 'europe' ? (cur.country === 'FR' ? 'BE' : cur.country) : cur.country,
      paymentMethod: m === 'pickup' ? cur.paymentMethod : 'card',
    }))
    setErrors({})
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (!EMAIL_RE.test(f.email)) e.email = 'Adresse e-mail invalide'
    if (!f.firstName.trim()) e.firstName = 'Requis'
    if (!f.lastName.trim()) e.lastName = 'Requis'
    if (pickup && !f.pickupStoreId) e.pickupStoreId = 'Choisissez un magasin'
    if (!pickup) {
      if (f.line1.trim().length < 3) e.line1 = 'Adresse requise'
      if (f.city.trim().length < 2) e.city = 'Ville requise'
      if (f.country === 'FR' ? !/^\d{5}$/.test(f.postalCode.trim()) : f.postalCode.trim().length < 3) e.postalCode = 'Code postal invalide'
    }
    return e
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setBusy(true)
    try {
      const res = await api<{ url: string }>('/checkout', {
        method: 'POST',
        json: {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          email: f.email.trim(), firstName: f.firstName.trim(), lastName: f.lastName.trim(), phone: f.phone.trim(),
          shippingMethod: f.shippingMethod, paymentMethod: pickup ? f.paymentMethod : 'card', note: f.note.trim(),
          ...(coupon?.ok && coupon.code ? { couponCode: coupon.code } : {}),
          ...(pickup ? { pickupStoreId: f.pickupStoreId } : {
            address: { line1: f.line1.trim(), line2: f.line2.trim(), postalCode: f.postalCode.trim(), city: f.city.trim(), country: f.country },
          }),
        },
      })
      window.location.assign(res.url)
    } catch (err) {
      const apiErr = err as ApiError
      setErrors({ form: apiErr.message || 'Une erreur est survenue. Veuillez réessayer.' })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setBusy(false)
    }
  }

  if (items.length === 0) return <div className="container"><EmptyCart /></div>

  const field = (k: keyof Form, label: string, props: Record<string, unknown> = {}, full = false) => (
    <div className="field" style={full ? { gridColumn: '1 / -1' } : undefined}>
      <label htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} className={`input${errors[k] ? ' invalid' : ''}`} data-invalid={!!errors[k]} value={String(f[k] ?? '')}
        onChange={(e) => set(k, e.target.value as never)} aria-invalid={!!errors[k]} {...props} />
      {errors[k] && <span className="field-error" role="alert">{errors[k]}</span>}
    </div>
  )

  const payLabel = pickup && f.paymentMethod === 'store' ? 'Confirmer la commande' : `Payer ${formatPrice(total)}`

  return (
    <div className="container">
      <div className="page-hero">
        <nav className="crumbs"><Link to="/panier">Panier</Link><span aria-hidden>/</span><span>Commande</span></nav>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Finaliser la commande</h1>
      </div>

      <form className="checkout-grid" onSubmit={submit} noValidate style={{ marginTop: 20 }}>
        <div>
          {errors.form && <div className="alert alert-error" role="alert">{errors.form}</div>}

          <section className="panel">
            <h2>1 · Vos coordonnées</h2>
            <div className="row-2">
              {field('firstName', 'Prénom', { autoComplete: 'given-name' })}
              {field('lastName', 'Nom', { autoComplete: 'family-name' })}
              {field('email', 'E-mail', { type: 'email', inputMode: 'email', autoComplete: 'email' })}
              {field('phone', 'Téléphone (facultatif)', { type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}
            </div>
          </section>

          <section className="panel">
            <h2>2 · Livraison</h2>
            {(['colissimo', 'europe', 'pickup'] as ShippingMethod[]).map((m) => {
              const r = shipping[m]
              const cost = r.cents === 0 ? 0 : subtotalCents >= r.freeFromCents ? 0 : r.cents
              const sub = m === 'colissimo' ? 'France métropolitaine · 48-72 h + transport'
                : m === 'europe' ? 'Europe & Suisse'
                : 'Gratuit — prêt sous 24 à 48 h, nous vous prévenons'
              return (
                <label key={m} className={`radio-card${f.shippingMethod === m ? ' on' : ''}`}>
                  <input type="radio" name="ship" checked={f.shippingMethod === m} onChange={() => chooseShipping(m)} />
                  <span><b>{r.label}</b><small>{sub}</small></span>
                  <span className="rc-price">{cost === 0 ? (r.cents ? 'Offerte' : 'Gratuit') : formatPrice(cost)}</span>
                </label>
              )
            })}

            {pickup ? (
              <div style={{ marginTop: 16 }}>
                <div className="label" style={{ marginBottom: 8 }}>Magasin de retrait</div>
                {(stores ?? []).map((s) => (
                  <label key={s.id} className={`radio-card${f.pickupStoreId === s.id ? ' on' : ''}`}>
                    <input type="radio" name="store" checked={f.pickupStoreId === s.id} onChange={() => set('pickupStoreId', s.id)} />
                    <span><b>{s.city}</b><small>{s.address}, {s.postalCode} {s.city} · {s.phone}</small></span>
                  </label>
                ))}
                {errors.pickupStoreId && <span className="field-error">{errors.pickupStoreId}</span>}
              </div>
            ) : (
              <div style={{ marginTop: 16 }}>
                <div className="row-2">
                  {field('line1', 'Adresse', { autoComplete: 'address-line1' }, true)}
                  {field('line2', 'Complément (facultatif)', { autoComplete: 'address-line2' }, true)}
                  {field('postalCode', 'Code postal', { autoComplete: 'postal-code', inputMode: 'numeric' })}
                  {field('city', 'Ville', { autoComplete: 'address-level2' })}
                </div>
                <div className="field">
                  <label htmlFor="f-country">Pays</label>
                  {f.shippingMethod === 'colissimo' ? (
                    <input id="f-country" className="input" value="France" disabled />
                  ) : (
                    <select id="f-country" className="input" value={f.country} onChange={(e) => set('country', e.target.value)}>
                      {Object.entries(COUNTRIES).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                    </select>
                  )}
                </div>
              </div>
            )}
            <div className="field" style={{ marginTop: 8 }}>
              <label htmlFor="f-note">Message pour la boutique (facultatif)</label>
              <textarea id="f-note" className="input" style={{ minHeight: 80 }} maxLength={500} value={f.note} onChange={(e) => set('note', e.target.value)}
                placeholder="Cadeau, taille de poignet, précision…" />
            </div>
          </section>

          <section className="panel">
            <h2>3 · Paiement</h2>
            <label className={`radio-card${f.paymentMethod === 'card' ? ' on' : ''}`}>
              <input type="radio" name="pay" checked={f.paymentMethod === 'card'} onChange={() => set('paymentMethod', 'card')} />
              <span>
                <b>Payer en ligne</b>
                <small>Carte bancaire, Apple Pay, Google Pay, PayPal — sécurisé par Stripe</small>
                <span className="pay-logos"><span>VISA</span><span>MASTERCARD</span><span>CB</span><span>APPLE PAY</span><span>GOOGLE PAY</span><span>PAYPAL</span></span>
              </span>
            </label>
            {pickup && (
              <label className={`radio-card${f.paymentMethod === 'store' ? ' on' : ''}`}>
                <input type="radio" name="pay" checked={f.paymentMethod === 'store'} onChange={() => set('paymentMethod', 'store')} />
                <span><b>Payer en magasin</b><small>Réglez au retrait de votre commande (carte, espèces)</small></span>
              </label>
            )}
            <button className="btn btn-primary btn-lg btn-block" disabled={busy} style={{ marginTop: 14 }}>
              {busy ? 'Un instant…' : <><Icon name="lock" />{payLabel}</>}
            </button>
            <p className="muted" style={{ fontSize: '.78rem', textAlign: 'center', margin: '12px 0 0' }}>
              En commandant, vous acceptez nos <Link to="/cgv" style={{ textDecoration: 'underline' }}>conditions générales de vente</Link>.
            </p>
          </section>
        </div>

        <aside className="panel checkout-summary" style={{ marginTop: 0 }}>
          <h2>Votre commande</h2>
          {items.map((i) => (
            <div className="summary-item" key={i.productId}>
              <div className="cart-thumb" style={{ background: 'none' }}>
                <CartThumb item={i} /><span className="q">{i.quantity}</span>
              </div>
              <span>{i.name}</span>
              <b>{formatPrice(i.priceCents * i.quantity)}</b>
            </div>
          ))}
          <div className="coupon-box">
            {coupon?.ok ? (
              <div className="coupon-applied" role="status">
                <Icon name="check" />
                <div><b>{coupon.code}</b><small>{coupon.description}</small></div>
                <button type="button" onClick={() => { setCoupon(null); setCouponError('') }}>Retirer</button>
              </div>
            ) : (
              <>
                <label htmlFor="f-coupon" className="label">Appliquer un coupon promotionnel</label>
                <div className="coupon-row">
                  <input id="f-coupon" className="input" value={couponInput} onChange={(e) => { setCouponInput(e.target.value.toUpperCase()); setCouponError('') }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon() } }} placeholder="Ex. LIVOFFERT" autoCapitalize="characters" autoComplete="off" />
                  <button type="button" className="btn btn-soft" disabled={couponBusy || !couponInput.trim()} onClick={applyCoupon}>Appliquer</button>
                </div>
                {couponError && <span className="field-error" role="alert">{couponError}</span>}
              </>
            )}
          </div>
          <div className="totals" style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
            <div><span>Sous-total</span><span>{formatPrice(subtotalCents)}</span></div>
            {discountCents > 0 && <div className="discount"><span>Code promo {coupon?.code}</span><span>−{formatPrice(discountCents)}</span></div>}
            <div><span>Livraison</span><span>{shippingCents === 0 ? 'Offerte' : formatPrice(shippingCents)}</span></div>
            <div className="grand"><span>Total TTC</span><span>{formatPrice(total)}</span></div>
          </div>
          <div className="secure"><Icon name="lock" />Paiement 100 % sécurisé</div>
        </aside>
      </form>
    </div>
  )
}
