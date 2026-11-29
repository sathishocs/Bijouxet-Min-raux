import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTitle } from '../../lib/format'
import { eur, fmtDateTime, useAdminData } from '../api'
import { Ico } from '../icons'
import { Card, Empty, Loading, PageHead, StatusBadge } from '../ui'

interface Dash {
  revenueTodayCents: number; revenue7Cents: number; revenue30Cents: number; orders30: number; ordersToday: number; toProcess: number; avgBasketCents: number
  productsActive: number; outOfStock: number; customers: number; subscribers: number; messages: number
  series: { date: string; revenueCents: number; orders: number }[]
  recentOrders: { id: string; number: number; status: string; totalCents: number; createdAt: string; name: string }[]
  lowStock: { id: number; name: string; ref: string; stock: number; imageUrl: string | null }[]
  topProducts: { name: string; productId: number; quantity: number; revenueCents: number }[]
}

/** 30-day revenue, one series → no legend; the card title names it. Hover/focus shows the exact day. */
function RevenueChart({ series }: { series: Dash['series'] }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 720, H = 220, L = 44, B = 26, T = 10, R = 6
  const max = Math.max(1000, ...series.map((s) => s.revenueCents))
  const step = Math.pow(10, Math.floor(Math.log10(max / 3)))
  const nice = [1, 2, 5, 10].map((m) => m * step).find((s) => max / s <= 4) ?? step * 10
  const top = Math.ceil(max / nice) * nice
  const ticks = Array.from({ length: Math.round(top / nice) + 1 }, (_, i) => i * nice)
  const bw = (W - L - R) / series.length
  const y = (v: number) => T + (H - T - B) * (1 - v / top)
  const h = hover != null ? series[hover] : null
  return (
    <div className="ad-chart" style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Chiffre d’affaires encaissé par jour sur 30 jours">
        {ticks.map((t) => (
          <g key={t}><line className="grid" x1={L} x2={W - R} y1={y(t)} y2={y(t)} /><text x={L - 8} y={y(t) + 4} textAnchor="end">{t / 100 >= 1000 ? `${t / 100000} k€` : `${t / 100} €`}</text></g>
        ))}
        {series.map((s, i) => {
          const x = L + i * bw
          const bh = Math.max(s.revenueCents ? 2 : 0, (H - T - B) - (y(s.revenueCents) - T))
          return (
            <g key={s.date} className={`col${hover === i ? ' on' : ''}`}>
              {/* wide invisible hit target, bigger than the mark */}
              <rect x={x} y={T} width={bw} height={H - T - B} fill="transparent" tabIndex={0} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                aria-label={`${new Date(s.date).toLocaleDateString('fr-FR')} : ${eur(s.revenueCents)}, ${s.orders} commande(s)`} />
              <rect className={`bar${s.revenueCents ? '' : ' zero'}`} x={x + bw * 0.2} width={bw * 0.6} y={s.revenueCents ? H - B - bh : H - B - 2} height={s.revenueCents ? bh : 2} rx={s.revenueCents ? 3 : 1} pointerEvents="none" />
              {(i % 5 === 0 || i === series.length - 1) && <text x={x + bw / 2} y={H - 8} textAnchor="middle">{new Date(s.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</text>}
            </g>
          )
        })}
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#d9cbdc" />
      </svg>
      {h && hover != null && (
        <div className="ad-tip" style={{ left: `${((L + hover * bw + bw / 2) / W) * 100}%`, top: `${(y(h.revenueCents) / H) * 100}%` }}>
          <b>{new Date(h.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' })}</b>
          {eur(h.revenueCents)} · {h.orders} commande{h.orders > 1 ? 's' : ''}
        </div>
      )}
    </div>
  )
}

export default function Dashboard() {
  useTitle('Tableau de bord — Administration')
  const { data: d, loading, error } = useAdminData<Dash>('/dashboard')
  if (!d) return <>{loading ? <Loading /> : <div className="ad-alert">{error || 'Erreur de chargement'}</div>}</>
  const kpi = (label: string, value: string, sub?: string, alert?: boolean) => (
    <div className={`ad-kpi${alert ? ' hot' : ''}`}><span>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div>
  )
  return (
    <>
      <PageHead title="Tableau de bord" sub="Vue d’ensemble de la boutique">
        <Link className="ad-btn primary" to="/admin/produits/nouveau"><Ico name="plus" size={16} />Nouveau produit</Link>
      </PageHead>
      <div className="ad-kpis">
        {kpi('CA aujourd’hui', eur(d.revenueTodayCents), `${d.ordersToday} commande${d.ordersToday > 1 ? 's' : ''}`)}
        {kpi('CA 7 jours', eur(d.revenue7Cents))}
        {kpi('CA 30 jours', eur(d.revenue30Cents), `${d.orders30} commandes`)}
        {kpi('Panier moyen (30 j)', eur(d.avgBasketCents))}
        {kpi('Commandes à traiter', String(d.toProcess), d.toProcess ? 'à préparer / expédier' : 'tout est à jour', d.toProcess > 0)}
        {kpi('Produits en ligne', String(d.productsActive), `${d.outOfStock} épuisé${d.outOfStock > 1 ? 's' : ''}`)}
      </div>
      <div className="ad-grid2">
        <div className="ad-stack">
          <Card title="Chiffre d’affaires encaissé — 30 derniers jours"><RevenueChart series={d.series} /></Card>
          <Card title="Dernières commandes" actions={<Link className="ad-link" to="/admin/commandes">Tout voir</Link>} flush>
            {d.recentOrders.length === 0 ? <Empty icon="bag" title="Aucune commande pour l’instant" /> : (
              <ul className="ad-list">
                {d.recentOrders.map((o) => (
                  <li key={o.id}>
                    <div className="grow"><b>#{o.number} · {o.name}</b><small>{fmtDateTime(o.createdAt)}</small></div>
                    <StatusBadge status={o.status} /><b style={{ minWidth: 80, textAlign: 'right' }}>{eur(o.totalCents)}</b>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div className="ad-stack">
          <Card title="Stock faible (≤ 2)" actions={<Link className="ad-link" to="/admin/produits">Produits</Link>} flush>
            {d.lowStock.length === 0 ? <Empty icon="box" title="Aucun produit en stock faible" /> : (
              <ul className="ad-list">
                {d.lowStock.map((p) => (
                  <li key={p.id}>
                    {p.imageUrl ? <img className="ad-thumb" src={p.imageUrl} alt="" /> : <span className="ad-thumb ph"><Ico name="image" /></span>}
                    <div className="grow"><Link className="ad-link" to={`/admin/produits/${p.id}`}><b>{p.name}</b></Link><small>{p.ref}</small></div>
                    <span className={`ad-badge ${p.stock === 0 ? 'danger' : 'warn'}`}>{p.stock === 0 ? 'Épuisé' : `${p.stock} en stock`}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Meilleures ventes (30 j)" flush>
            {d.topProducts.length === 0 ? <Empty icon="star" title="Pas encore de ventes" /> : (
              <ul className="ad-list">
                {d.topProducts.map((p) => (
                  <li key={p.productId}><div className="grow"><b>{p.name}</b><small>{p.quantity} vendu{p.quantity > 1 ? 's' : ''}</small></div><b>{eur(p.revenueCents)}</b></li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Clients">
            <dl className="ad-kv"><dt>Comptes clients</dt><dd>{d.customers}</dd><dt>Newsletter</dt><dd>{d.subscribers} abonnés</dd><dt>Messages</dt><dd>{d.messages}</dd></dl>
          </Card>
        </div>
      </div>
    </>
  )
}
