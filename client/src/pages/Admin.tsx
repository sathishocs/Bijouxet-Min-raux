import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, ApiError } from '../lib/api'
import { formatPrice, useTitle } from '../lib/format'

interface Stats { orders: number; revenueCents: number; toProcess: number; lowStock: number; subscribers: number; messages: number }
interface AdminOrder {
  id: string; number: number; status: string; paymentMethod: string; paymentStatus: string; email: string; name: string
  phone: string; shippingMethod: string; storeName: string | null; address: { line1: string; line2?: string; postalCode: string; city: string; country: string } | null
  note: string; totalCents: number; createdAt: string; items: { name: string; quantity: number; ref: string }[]
}
interface AdminProduct { id: number; ref: string; name: string; priceCents: number; stock: number; active: boolean; category: { name: string } }

const STATUS_FR: Record<string, string> = {
  paid: 'Payée', processing: 'À préparer', shipped: 'Expédiée', ready: 'Prête (retrait)', completed: 'Terminée', cancelled: 'Annulée',
}

export default function Admin() {
  useTitle('Administration')
  const [token, setToken] = useState(() => sessionStorage.getItem('mc_admin') ?? '')
  const [authed, setAuthed] = useState(false)
  const [tab, setTab] = useState<'orders' | 'products'>('orders')
  const [stats, setStats] = useState<Stats | null>(null)
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [products, setProducts] = useState<AdminProduct[]>([])
  const [error, setError] = useState('')

  const call = useCallback(<T,>(path: string, init?: Parameters<typeof api>[1]) =>
    api<T>(`/admin${path}`, { ...init, headers: { 'x-admin-token': token } }), [token])

  const refresh = useCallback(async () => {
    try {
      const [s, o, p] = await Promise.all([call<Stats>('/stats'), call<AdminOrder[]>('/orders'), call<AdminProduct[]>('/products')])
      setStats(s); setOrders(o); setProducts(p); setAuthed(true); setError('')
      sessionStorage.setItem('mc_admin', token)
    } catch (e) {
      setAuthed(false)
      setError((e as ApiError).status === 401 ? 'Jeton invalide' : 'Erreur de chargement')
    }
  }, [call, token])

  useEffect(() => { if (token) refresh() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const login = (e: FormEvent) => { e.preventDefault(); refresh() }
  const setStatus = async (id: string, status: string) => {
    if (status === 'cancelled' && !confirm('Annuler cette commande et remettre les articles en stock ?')) return
    try { await call(`/orders/${id}`, { method: 'PATCH', json: { status } }); refresh() } catch (e) { alert((e as Error).message) }
  }
  const patchProduct = async (id: number, patch: Partial<{ priceCents: number; stock: number; active: boolean }>) => {
    try { await call(`/products/${id}`, { method: 'PATCH', json: patch }); refresh() } catch (e) { alert((e as Error).message) }
  }

  if (!authed) {
    return (
      <div className="container" style={{ maxWidth: 420, paddingBlock: 60 }}>
        <form className="panel" onSubmit={login}>
          <h2>Administration</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="field"><label htmlFor="tk">Jeton d’accès</label>
            <input id="tk" className="input" type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="current-password" /></div>
          <button className="btn btn-primary btn-block">Se connecter</button>
        </form>
      </div>
    )
  }

  return (
    <div className="container" style={{ paddingBlock: 28 }}>
      <div className="section-head row"><h1 style={{ fontSize: '2.2rem' }}>Administration</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => { sessionStorage.removeItem('mc_admin'); setAuthed(false); setToken('') }}>Déconnexion</button></div>
      {stats && (
        <div className="admin-stats">
          <div className="stat"><b>{stats.toProcess}</b><span>Commandes à traiter</span></div>
          <div className="stat"><b>{stats.orders}</b><span>Commandes</span></div>
          <div className="stat"><b>{formatPrice(stats.revenueCents)}</b><span>Chiffre d’affaires encaissé</span></div>
          <div className="stat"><b>{stats.lowStock}</b><span>Produits en stock faible (≤ 2)</span></div>
          <div className="stat"><b>{stats.subscribers}</b><span>Abonnés newsletter</span></div>
          <div className="stat"><b>{stats.messages}</b><span>Messages reçus</span></div>
        </div>
      )}
      <div className="tabs">
        <button className={`chip${tab === 'orders' ? ' active' : ''}`} onClick={() => setTab('orders')}>Commandes</button>
        <button className={`chip${tab === 'products' ? ' active' : ''}`} onClick={() => setTab('products')}>Produits & stock</button>
      </div>

      {tab === 'orders' && (
        <div className="table-wrap">
          <table className="t">
            <thead><tr><th>N°</th><th>Client</th><th>Articles</th><th>Livraison</th><th>Total</th><th>Statut</th></tr></thead>
            <tbody>
              {orders.length === 0 && <tr><td colSpan={6} className="muted">Aucune commande pour l’instant.</td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><b>#{o.number}</b><br /><small className="muted">{new Date(o.createdAt).toLocaleDateString('fr-FR')}</small></td>
                  <td>{o.name}<br /><small className="muted">{o.email}{o.phone && ` · ${o.phone}`}</small>{o.note && <><br /><small>💬 {o.note}</small></>}</td>
                  <td>{o.items.map((i) => <div key={i.ref + i.name}>{i.quantity}× {i.name}</div>)}</td>
                  <td>{o.shippingMethod === 'pickup' ? `Retrait ${o.storeName}` : <>{o.address?.line1}{o.address?.line2 && `, ${o.address.line2}`}<br />{o.address?.postalCode} {o.address?.city} ({o.address?.country})</>}</td>
                  <td><b>{formatPrice(o.totalCents)}</b><br /><small className="muted">{o.paymentMethod === 'store' ? 'à payer en magasin' : o.paymentStatus === 'paid' ? 'payé' : 'non payé'}</small></td>
                  <td>
                    <span className={`status ${o.status}`}>{STATUS_FR[o.status] ?? o.status}</span><br />
                    {o.status !== 'cancelled' && o.status !== 'completed' && (
                      <select className="input" style={{ marginTop: 6 }} value="" onChange={(e) => e.target.value && setStatus(o.id, e.target.value)} aria-label="Changer le statut">
                        <option value="">Changer…</option>
                        <option value="processing">À préparer</option>
                        {o.shippingMethod === 'pickup' ? <option value="ready">Prête (retrait)</option> : <option value="shipped">Expédiée</option>}
                        <option value="completed">Terminée</option>
                        <option value="cancelled">Annuler</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'products' && (
        <div className="table-wrap">
          <table className="t">
            <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix (€)</th><th>Stock</th><th>En ligne</th></tr></thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}<br /><small className="muted">{p.ref}</small></td>
                  <td>{p.category.name}</td>
                  <td><input className="input" inputMode="decimal" defaultValue={(p.priceCents / 100).toFixed(2)} key={p.priceCents}
                    onBlur={(e) => { const v = Math.round(parseFloat(e.target.value.replace(',', '.')) * 100); if (Number.isFinite(v) && v !== p.priceCents) patchProduct(p.id, { priceCents: v }) }} /></td>
                  <td><input className="input" inputMode="numeric" defaultValue={p.stock} key={p.stock}
                    onBlur={(e) => { const v = parseInt(e.target.value, 10); if (Number.isInteger(v) && v >= 0 && v !== p.stock) patchProduct(p.id, { stock: v }) }} /></td>
                  <td><input type="checkbox" checked={p.active} onChange={(e) => patchProduct(p.id, { active: e.target.checked })} aria-label="Visible en boutique" style={{ width: 20, height: 20, accentColor: 'var(--brand)' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
