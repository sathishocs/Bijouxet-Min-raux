import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { ProductList } from '../lib/api'
import { useMeta } from '../lib/meta'
import { usePromotions } from '../lib/promos'
import { useTitle } from '../lib/format'
import { Icon } from '../components/Icon'
import { ProductCard, ProductGridSkeleton } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { Sheet } from '../components/Sheet'
import { StoneArt } from '../components/StoneArt'

const SORTS = [
  { v: 'featured', l: 'Sélection' },
  { v: 'new', l: 'Nouveautés' },
  { v: 'price_asc', l: 'Prix croissant' },
  { v: 'price_desc', l: 'Prix décroissant' },
  { v: 'name', l: 'Nom A–Z' },
]

type Setter = (patch: Record<string, string | null>) => void

function Filters({ params, set }: { params: URLSearchParams; set: Setter }) {
  const { stones } = useMeta()
  const [all, setAll] = useState(false)
  // optimistic local state: the checkbox answers instantly, the URL/data catch up right after
  const urlStones = (params.get('pierre') ?? '').split(',').filter(Boolean)
  const [selected, setSelected] = useState(urlStones)
  const [inStock, setInStock] = useState(params.get('stock') === '1')
  useEffect(() => { setSelected(urlStones); setInStock(params.get('stock') === '1') }, [params.get('pierre'), params.get('stock')]) // eslint-disable-line react-hooks/exhaustive-deps
  const shown = all ? stones : stones.filter((s, i) => i < 7 || selected.includes(s.stone))
  const toggle = (s: string) => {
    const next = selected.includes(s) ? selected.filter((x) => x !== s) : [...selected, s]
    setSelected(next)
    set({ pierre: next.length ? next.join(',') : null })
  }
  return (
    <div>
      <details className="filter-group" open>
        <summary><h4>Disponibilité</h4></summary>
        <label className="check">
          <span className="lbl">
            <input type="checkbox" checked={inStock} onChange={(e) => { setInStock(e.target.checked); set({ stock: e.target.checked ? '1' : null }) }} />
            En stock uniquement
          </span>
        </label>
      </details>
      <details className="filter-group" open>
        <summary><h4>Pierre{selected.length > 0 && <em className="filter-count">{selected.length}</em>}</h4></summary>
        {shown.map((s) => (
          <label className="check" key={s.stone}>
            <span className="lbl">
              <input type="checkbox" checked={selected.includes(s.stone)} onChange={() => toggle(s.stone)} />
              {s.stone}
            </span>
            <span className="n">{s.count}</span>
          </label>
        ))}
        {stones.length > 7 && (
          <button type="button" className="link-more more-stones" onClick={() => setAll(!all)}>{all ? 'Voir moins' : `Voir plus (${stones.length - 7})`}</button>
        )}
      </details>
      <details className="filter-group" open>
        <summary><h4>Prix (€)</h4></summary>
        <div className="price-inputs">
          <input className="input" inputMode="numeric" placeholder="Min" aria-label="Prix minimum" defaultValue={params.get('min') ?? ''}
            key={`min${params.get('min')}`} onBlur={(e) => set({ min: e.target.value.replace(/\D/g, '') || null })} />
          <span>–</span>
          <input className="input" inputMode="numeric" placeholder="Max" aria-label="Prix maximum" defaultValue={params.get('max') ?? ''}
            key={`max${params.get('max')}`} onBlur={(e) => set({ max: e.target.value.replace(/\D/g, '') || null })} />
        </div>
      </details>
    </div>
  )
}

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { categories } = useMeta()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const category = params.get('categorie') ?? ''
  const q = params.get('q') ?? ''
  const sort = params.get('tri') ?? 'featured'
  const page = Math.max(Number(params.get('page')) || 1, 1)
  const activeCat = categories.find((c) => c.slug === category)

  const set: Setter = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v === null || v === '' ? next.delete(k) : next.set(k, v))
    if (!('page' in patch)) next.delete('page')
    setParams(next, { replace: true })
  }

  const query = new URLSearchParams({ limit: '12', sort, page: String(page) })
  if (category) query.set('category', category)
  if (q) query.set('q', q)
  if (params.get('pierre')) query.set('stone', params.get('pierre')!)
  if (params.get('min')) query.set('min', params.get('min')!)
  if (params.get('max')) query.set('max', params.get('max')!)
  if (params.get('stock') === '1') query.set('inStock', '1')

  const { data, loading, error } = useApi<ProductList>(`/products?${query}`)
  const title = q ? `Résultats pour « ${q} »` : activeCat?.name ?? 'Toute la boutique'
  useTitle(title)

  const activeFilters = ['pierre', 'min', 'max', 'stock'].filter((k) => params.get(k)).length
  const promo = usePromotions().find((p) => p.code)
  const pills: { label: string; clear: () => void }[] = [
    ...(params.get('pierre') ?? '').split(',').filter(Boolean).map((st) => ({ label: st, clear: () => set({ pierre: (params.get('pierre') ?? '').split(',').filter((x) => x && x !== st).join(',') || null }) })),
    ...(params.get('min') || params.get('max') ? [{ label: `${params.get('min') || 0} – ${params.get('max') || '∞'} €`, clear: () => set({ min: null, max: null }) }] : []),
    ...(params.get('stock') === '1' ? [{ label: 'En stock', clear: () => set({ stock: null }) }] : []),
  ]

  return (
    <div className="container">
      <div className="shop-hero">
        <div className="shop-hero-copy">
          <nav className="crumbs" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link><span aria-hidden>/</span>
            {activeCat || q ? <><Link to="/boutique">Boutique</Link><span aria-hidden>/</span><span>{activeCat?.name ?? 'Recherche'}</span></> : <span>Boutique</span>}
          </nav>
          <div className="eyebrow">{q ? 'Recherche' : 'Boutique en ligne'}</div>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.1rem)' }}>{title}</h1>
          <p>{activeCat?.description ?? (q ? `${data?.total ?? '…'} résultat${(data?.total ?? 0) > 1 ? 's' : ''} dans la boutique.` : 'Découvrez notre boutique en ligne. Possibilité de retirer votre commande en magasin · Pensez à payer en 4X sans frais avec PayPal.')}</p>
        </div>
        <div className={`shop-hero-art${activeCat ? ' single' : ''}`} aria-hidden="true">
          {(activeCat ? [activeCat] : categories.slice(0, 3)).map((c, i) => c.imageUrl && (
            <Reveal key={c.slug} className={`sha sha-${i}`} delay={i * 110}><img src={c.imageUrl} alt="" loading="eager" /></Reveal>
          ))}
        </div>
      </div>
      {promo && (
        <Link to="/panier" className="shop-promo">
          <span className="shop-promo-dot" />
          <span><b>{promo.title}</b> — code <em>{promo.code}</em><span className="hide-sm"> : {promo.text}</span></span>
          <Icon name="right" />
        </Link>
      )}

      <div className="cat-chips" role="tablist" aria-label="Catégories">
        <button className={`chip${!category ? ' active' : ''}`} onClick={() => set({ categorie: null })}>Tout</button>
        {categories.map((c) => (
          <button key={c.slug} className={`chip${category === c.slug ? ' active' : ''}`} onClick={() => set({ categorie: c.slug })}>{c.name}</button>
        ))}
      </div>

      <div className="shop-layout">
        <aside className="filters-desktop" aria-label="Filtres">
          <Filters params={params} set={set} />
          {(activeFilters > 0 || q) && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 16 }} onClick={() => setParams(category ? { categorie: category } : {}, { replace: true })}>
              Réinitialiser
            </button>
          )}
        </aside>

        <section aria-live="polite">
          {pills.length > 0 && (
            <div className="pills" role="list" aria-label="Filtres actifs">
              {pills.map((p) => <button key={p.label} className="pill" role="listitem" onClick={p.clear}>{p.label}<Icon name="x" /></button>)}
              <button className="pill-clear" onClick={() => setParams(category ? { categorie: category } : {}, { replace: true })}>Tout effacer</button>
            </div>
          )}
          <div className="toolbar">
            <span className="count">{data ? `${data.total} article${data.total > 1 ? 's' : ''}` : ' '}</span>
            <div className="toolbar-actions">
              <button className="btn btn-ghost btn-sm filter-btn-mobile" onClick={() => setFiltersOpen(true)}>
                <Icon name="filter" />Filtres{activeFilters > 0 && ` (${activeFilters})`}
              </button>
              <select className="input" value={sort} onChange={(e) => set({ tri: e.target.value === 'featured' ? null : e.target.value })} aria-label="Trier par">
                {SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
            </div>
          </div>

          {error && <div className="alert alert-error">Impossible de charger les produits. <button className="btn btn-sm btn-ghost" onClick={() => location.reload()}>Réessayer</button></div>}
          {!data && loading && <ProductGridSkeleton n={8} />}
          {data && data.items.length === 0 && (
            <div className="empty">
              <StoneArt category="galets-petits-prix" color="#a78bfa" />
              <h3>Aucun résultat</h3>
              <p>Essayez d’autres filtres ou une autre recherche.</p>
              <button className="btn btn-primary" onClick={() => setParams({}, { replace: true })}>Voir toute la boutique</button>
            </div>
          )}
          {data && data.items.length > 0 && (
            <div className="grid-products grid-shop" style={{ opacity: loading ? 0.55 : 1, transition: 'opacity .2s' }}>
              {data.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}

          {data && data.pages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => { set({ page: String(page - 1) }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                <Icon name="left" />Précédent
              </button>
              <span className="muted">Page {data.page} / {data.pages}</span>
              <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => { set({ page: String(page + 1) }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                Suivant<Icon name="right" />
              </button>
            </nav>
          )}
        </section>
      </div>

      <Sheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filtres"
        footer={<button className="btn btn-primary btn-lg btn-block" onClick={() => setFiltersOpen(false)}>Voir {data?.total ?? ''} résultat{(data?.total ?? 0) > 1 ? 's' : ''}</button>}>
        <Filters params={params} set={set} />
      </Sheet>
    </div>
  )
}
