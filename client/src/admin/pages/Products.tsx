import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTitle } from '../../lib/format'
import { adminApi, centsToInput, eur, inputToCents, useAdminData } from '../api'
import type { Paged } from '../api'
import { Ico } from '../icons'
import { Badge, Card, Empty, Loading, PageHead, Pagination, Switch, useDebounced, useUi } from '../ui'

export interface AdminProduct {
  id: number; ref: string; slug: string; name: string; categoryId: number; category: { slug: string; name: string }
  priceCents: number; compareAtCents: number | null; stock: number; imageUrl: string | null; active: boolean; featured: boolean; isNew: boolean
}
export interface AdminCategory { id: number; slug: string; name: string; description: string; color: string; imageUrl: string | null; position: number; productCount: number }

export default function Products() {
  useTitle('Produits — Administration')
  const nav = useNavigate()
  const { toast, confirm } = useUi()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [status, setStatus] = useState('')
  const [sort, setSort] = useState('new')
  const [page, setPage] = useState(1)
  const [sel, setSel] = useState<number[]>([])
  const dq = useDebounced(q)
  useEffect(() => { setPage(1); setSel([]) }, [dq, cat, status, sort])
  const params = new URLSearchParams({ q: dq, category: cat, status, sort, page: String(page), limit: '25' })
  const { data, loading, reload } = useAdminData<Paged<AdminProduct>>(`/products?${params}`)
  const { data: cats } = useAdminData<AdminCategory[]>('/categories')

  const patch = async (id: number, body: object) => {
    try { await adminApi(`/products/${id}`, { method: 'PATCH', json: body }); reload() } catch (e) { toast((e as Error).message, 'error'); reload() }
  }
  const bulk = async (action: 'activate' | 'deactivate' | 'delete') => {
    if (action === 'delete' && !(await confirm({ title: `Supprimer ${sel.length} produit(s) ?`, text: 'Les produits déjà commandés sont masqués au lieu d’être supprimés.', confirmLabel: 'Supprimer', danger: true }))) return
    try {
      const r = await adminApi<{ deleted?: number; hidden?: number; updated?: number }>('/products/bulk', { method: 'POST', json: { ids: sel, action } })
      toast(action === 'delete' ? `${r.deleted} supprimé(s)${r.hidden ? `, ${r.hidden} masqué(s) (déjà commandés)` : ''}` : `${r.updated} produit(s) mis à jour`)
      setSel([]); reload()
    } catch (e) { toast((e as Error).message, 'error') }
  }
  const remove = async (p: AdminProduct) => {
    if (!(await confirm({ title: `Supprimer « ${p.name} » ?`, text: 'Cette action est définitive.', confirmLabel: 'Supprimer', danger: true }))) return
    try { await adminApi(`/products/${p.id}`, { method: 'DELETE' }); toast('Produit supprimé'); reload() } catch (e) { toast((e as Error).message, 'error') }
  }
  const items = data?.items ?? []
  const allSel = items.length > 0 && items.every((p) => sel.includes(p.id))

  return (
    <>
      <PageHead title="Produits" sub={data ? `${data.total} produit${data.total > 1 ? 's' : ''}` : undefined}>
        <Link className="ad-btn primary" to="/admin/produits/nouveau"><Ico name="plus" size={16} />Nouveau produit</Link>
      </PageHead>
      <Card flush>
        <div className="ad-toolbar">
          <div className="ad-search"><Ico name="search" /><input className="ad-input" placeholder="Rechercher (nom, référence, pierre)…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Rechercher" /></div>
          <select className="ad-input" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Catégorie">
            <option value="">Toutes les catégories</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="ad-input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Statut">
            <option value="">Tous les statuts</option><option value="active">En ligne</option><option value="inactive">Masqués</option><option value="out">Épuisés</option><option value="low">Stock faible (1–2)</option>
          </select>
          <select className="ad-input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Tri">
            <option value="new">Plus récents</option><option value="name">Nom A→Z</option><option value="price_asc">Prix croissant</option><option value="price_desc">Prix décroissant</option><option value="stock_asc">Stock croissant</option><option value="stock_desc">Stock décroissant</option>
          </select>
        </div>
        {sel.length > 0 && (
          <div className="ad-bulk"><b>{sel.length} sélectionné(s)</b>
            <button className="ad-btn sm" onClick={() => bulk('activate')}>Mettre en ligne</button>
            <button className="ad-btn sm" onClick={() => bulk('deactivate')}>Masquer</button>
            <button className="ad-btn sm ghost-danger" onClick={() => bulk('delete')}><Ico name="trash" size={14} />Supprimer</button>
            <button className="ad-btn sm" onClick={() => setSel([])}>Désélectionner</button></div>
        )}
        {!data && loading ? <Loading /> : items.length === 0 ? (
          <Empty icon="box" title="Aucun produit" text={dq || cat || status ? 'Aucun résultat pour ces filtres.' : 'Ajoutez votre premier produit.'}>
            {!dq && !cat && !status && <Link className="ad-btn primary" to="/admin/produits/nouveau">Nouveau produit</Link>}
          </Empty>
        ) : (
          <div style={{ opacity: loading ? 0.6 : 1, transition: 'opacity .15s' }}>
            <div className="ad-card-flush">
              <table className="ad-table">
                <thead><tr>
                  <th style={{ width: 34 }}><input type="checkbox" className="ad-check" checked={allSel} onChange={(e) => setSel(e.target.checked ? items.map((p) => p.id) : [])} aria-label="Tout sélectionner" /></th>
                  <th>Produit</th><th>Catégorie</th><th style={{ width: 120 }}>Prix (€)</th><th style={{ width: 90 }}>Stock</th><th>En ligne</th><th /></tr></thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p.id}>
                      <td><input type="checkbox" className="ad-check" checked={sel.includes(p.id)} onChange={(e) => setSel(e.target.checked ? [...sel, p.id] : sel.filter((x) => x !== p.id))} aria-label={`Sélectionner ${p.name}`} /></td>
                      <td>
                        <div className="ad-cell">
                          {p.imageUrl ? <img className="ad-thumb" src={p.imageUrl} alt="" loading="lazy" /> : <span className="ad-thumb ph"><Ico name="image" /></span>}
                          <div style={{ minWidth: 0 }}>
                            <Link className="ad-link" to={`/admin/produits/${p.id}`}>{p.name}</Link>
                            <small className="ad-mute" style={{ display: 'block' }}>{p.ref || '—'} {p.featured && <Badge tone="brand">Vedette</Badge>} {p.isNew && <Badge tone="info">Nouveau</Badge>}</small>
                          </div>
                        </div>
                      </td>
                      <td className="ad-mute">{p.category.name}</td>
                      <td><input className="ad-input sm" inputMode="decimal" defaultValue={centsToInput(p.priceCents)} key={`p${p.priceCents}`} aria-label={`Prix de ${p.name}`}
                        onBlur={(e) => { const v = inputToCents(e.target.value); if (v === null) { e.target.value = centsToInput(p.priceCents); return } if (v !== p.priceCents) patch(p.id, { priceCents: v }) }}
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} />
                        {p.compareAtCents && <small className="ad-mute" style={{ textDecoration: 'line-through' }}>{eur(p.compareAtCents)}</small>}</td>
                      <td><input className="ad-input sm" inputMode="numeric" defaultValue={p.stock} key={`s${p.stock}`} aria-label={`Stock de ${p.name}`}
                        style={p.stock === 0 ? { borderColor: '#f4b4b4', background: '#fff5f5' } : undefined}
                        onBlur={(e) => { const v = parseInt(e.target.value, 10); if (!Number.isInteger(v) || v < 0) { e.target.value = String(p.stock); return } if (v !== p.stock) patch(p.id, { stock: v }) }}
                        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} /></td>
                      <td><Switch checked={p.active} onChange={(v) => patch(p.id, { active: v })} label={`${p.name} visible en boutique`} /></td>
                      <td className="actions">
                        <button className="ad-icon-btn" onClick={() => nav(`/admin/produits/${p.id}`)} aria-label="Modifier"><Ico name="edit" /></button>
                        <a className="ad-icon-btn" href={`/produit/${p.slug}`} target="_blank" rel="noreferrer" aria-label="Voir en boutique"><Ico name="external" /></a>
                        <button className="ad-icon-btn danger" onClick={() => remove(p)} aria-label="Supprimer"><Ico name="trash" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data?.page ?? 1} pages={data?.pages ?? 1} total={data?.total ?? 0} onPage={setPage} />
          </div>
        )}
      </Card>
    </>
  )
}
