import { useEffect, useState } from 'react'
import { useTitle } from '../../lib/format'
import { adminApi, eur, fmtDateTime, useAdminData } from '../api'
import type { Paged } from '../api'
import { Ico } from '../icons'
import { Badge, Card, Empty, Loading, Modal, PageHead, Pagination, STATUS_FR, StatusBadge, useDebounced, useUi } from '../ui'

interface Order {
  id: string; number: number; status: string; paymentMethod: 'card' | 'store'; paymentStatus: string; email: string; name: string; phone: string
  shippingMethod: string; storeName: string | null; address: { line1: string; line2?: string; postalCode: string; city: string; country: string } | null
  note: string; subtotalCents: number; discountCents: number; couponCode: string | null; shippingCents: number; totalCents: number; createdAt: string; paidAt: string | null
  items: { name: string; quantity: number; unitPriceCents: number; ref: string; imageUrl: string | null }[]
}
type OrdersRes = Paged<Order> & { counts: Record<string, number> }
const FILTERS = ['', 'paid', 'processing', 'shipped', 'ready', 'completed', 'cancelled']
const pay = (o: Order) => (o.paymentMethod === 'store' ? (o.paymentStatus === 'paid' ? 'Payé en magasin' : 'À payer en magasin') : o.paymentStatus === 'paid' ? 'Payé par carte' : 'Non payé')

export default function Orders() {
  useTitle('Commandes — Administration')
  const { toast, confirm } = useUi()
  const [status, setStatus] = useState('')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<Order | null>(null)
  const dq = useDebounced(q)
  useEffect(() => setPage(1), [dq, status])
  const params = new URLSearchParams({ status, q: dq, page: String(page) })
  const { data, loading, reload } = useAdminData<OrdersRes>(`/orders?${params}`)
  const total = data ? Object.values(data.counts).reduce((a, b) => a + b, 0) : 0

  const setOrderStatus = async (o: Order, next: string) => {
    if (next === 'cancelled' && !(await confirm({ title: `Annuler la commande #${o.number} ?`, text: 'Les articles seront remis en stock. Cette action est définitive.', confirmLabel: 'Annuler la commande', danger: true }))) return
    try { await adminApi(`/orders/${o.id}`, { method: 'PATCH', json: { status: next } }); toast('Statut mis à jour'); setOpen(null); reload() } catch (e) { toast((e as Error).message, 'error') }
  }

  return (
    <>
      <PageHead title="Commandes">
        <a className="ad-btn" href={`/api/admin/orders/export.csv?${new URLSearchParams({ status, q: dq })}`}><Ico name="download" size={16} />Exporter en CSV</a>
      </PageHead>
      <Card flush>
        <div className="ad-tabs">
          {FILTERS.map((s) => (
            <button key={s} className={`ad-tab${status === s ? ' on' : ''}`} onClick={() => setStatus(s)}>
              {s ? STATUS_FR[s] : 'Toutes'} <i>{s ? (data?.counts[s] ?? 0) : total}</i>
            </button>
          ))}
        </div>
        <div className="ad-toolbar"><div className="ad-search"><Ico name="search" /><input className="ad-input" placeholder="N° de commande, nom ou e-mail…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" /></div></div>
        {!data ? (loading ? <Loading /> : null) : data.items.length === 0 ? <Empty icon="bag" title="Aucune commande" text="Les commandes de la boutique apparaîtront ici." /> : (
          <div style={{ opacity: loading ? 0.6 : 1 }}>
            <div className="ad-card-flush">
              <table className="ad-table">
                <thead><tr><th>Commande</th><th>Client</th><th>Livraison</th><th>Paiement</th><th className="num">Total</th><th>Statut</th></tr></thead>
                <tbody>
                  {data.items.map((o) => (
                    <tr key={o.id} className="click" onClick={() => setOpen(o)}>
                      <td><b>#{o.number}</b><br /><small className="ad-mute">{fmtDateTime(o.createdAt)}</small></td>
                      <td>{o.name}<br /><small className="ad-mute">{o.email}</small></td>
                      <td className="ad-mute">{o.shippingMethod === 'pickup' ? `Retrait ${o.storeName ?? ''}` : o.shippingMethod === 'europe' ? 'Europe' : 'Colissimo'}</td>
                      <td><Badge tone={o.paymentStatus === 'paid' ? 'ok' : 'warn'}>{pay(o)}</Badge></td>
                      <td className="num"><b>{eur(o.totalCents)}</b></td>
                      <td><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
          </div>
        )}
      </Card>
      {open && (
        <Modal side title={`Commande #${open.number}`} onClose={() => setOpen(null)}
          footer={open.status !== 'cancelled' && open.status !== 'completed' ? (
            <>
              <button className="ad-btn ghost-danger" onClick={() => setOrderStatus(open, 'cancelled')}>Annuler la commande</button>
              <span style={{ flex: 1 }} />
              {open.status !== 'processing' && <button className="ad-btn" onClick={() => setOrderStatus(open, 'processing')}>À préparer</button>}
              {open.shippingMethod === 'pickup'
                ? open.status !== 'ready' && <button className="ad-btn" onClick={() => setOrderStatus(open, 'ready')}>Prête (retrait)</button>
                : open.status !== 'shipped' && <button className="ad-btn" onClick={() => setOrderStatus(open, 'shipped')}>Marquer expédiée</button>}
              <button className="ad-btn primary" onClick={() => setOrderStatus(open, 'completed')}>Terminée</button>
            </>) : undefined}>
          <p style={{ margin: '0 0 14px' }}><StatusBadge status={open.status} /> <Badge tone={open.paymentStatus === 'paid' ? 'ok' : 'warn'}>{pay(open)}</Badge> <small className="ad-mute">{fmtDateTime(open.createdAt)}</small></p>
          <Card title="Articles" flush>
            <div style={{ padding: '0 18px 14px' }}>
              <table className="ad-items"><tbody>
                {open.items.map((i, k) => (
                  <tr key={k}>
                    <td style={{ width: 54 }}>{i.imageUrl ? <img className="ad-thumb" src={i.imageUrl} alt="" /> : <span className="ad-thumb ph"><Ico name="image" /></span>}</td>
                    <td><b>{i.name}</b><br /><small className="ad-mute">{i.ref} · {i.quantity} × {eur(i.unitPriceCents)}</small></td>
                    <td>{eur(i.quantity * i.unitPriceCents)}</td>
                  </tr>
                ))}
              </tbody></table>
              <div className="ad-sum">
                <div><span>Sous-total</span><span>{eur(open.subtotalCents)}</span></div>
                {open.discountCents > 0 && <div><span>Remise {open.couponCode && `(${open.couponCode})`}</span><span>−{eur(open.discountCents)}</span></div>}
                <div><span>Livraison</span><span>{eur(open.shippingCents)}</span></div>
                <div className="tot"><span>Total</span><span>{eur(open.totalCents)}</span></div>
              </div>
            </div>
          </Card>
          <Card title="Client">
            <dl className="ad-kv">
              <dt>Nom</dt><dd>{open.name}</dd>
              <dt>E-mail</dt><dd><a className="ad-link" href={`mailto:${open.email}`}>{open.email}</a></dd>
              {open.phone && <><dt>Téléphone</dt><dd><a className="ad-link" href={`tel:${open.phone}`}>{open.phone}</a></dd></>}
              <dt>Livraison</dt>
              <dd>{open.shippingMethod === 'pickup' ? `Retrait en magasin — ${open.storeName ?? ''}` : open.address ? <>{open.address.line1}{open.address.line2 && <>, {open.address.line2}</>}<br />{open.address.postalCode} {open.address.city} ({open.address.country})</> : '—'}</dd>
              {open.note && <><dt>Note</dt><dd>{open.note}</dd></>}
            </dl>
          </Card>
        </Modal>
      )}
    </>
  )
}
