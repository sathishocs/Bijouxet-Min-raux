import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import type { Product, ProductList } from '../lib/api'
import { formatPrice } from '../lib/format'
import { useMeta } from '../lib/meta'
import { CartThumb } from './CartParts'
import { Icon } from './Icon'
import { Sheet } from './Sheet'

export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState<Product[]>([])
  const nav = useNavigate()
  const { stones } = useMeta()

  useEffect(() => {
    const term = q.trim()
    if (term.length < 2) { setResults([]); return }
    const t = window.setTimeout(() => {
      api<ProductList>(`/products?q=${encodeURIComponent(term)}&limit=5`).then((r) => setResults(r.items)).catch(() => {})
    }, 220)
    return () => window.clearTimeout(t)
  }, [q])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    onClose()
    nav(`/boutique?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <Sheet open={open} onClose={onClose} title="Recherche de produits">
      <form onSubmit={submit} className="search-box" role="search">
        <Icon name="search" />
        <input className="input" type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Recherche de produits" aria-label="Recherche de produits" enterKeyHint="search" />
      </form>
      {results.length > 0 ? (
        <div className="suggest">
          {results.map((p) => (
            <Link key={p.id} to={`/produit/${p.slug}`} onClick={onClose}>
              <CartThumb item={{ ...p, categorySlug: p.category.slug }} />
              <b>{p.name}</b>
              <span>{formatPrice(p.priceCents)}</span>
            </Link>
          ))}
          <Link to={`/boutique?q=${encodeURIComponent(q.trim())}`} onClick={onClose} style={{ display: 'block', textAlign: 'center', color: 'var(--brand)', fontWeight: 600 }}>
            Voir tous les résultats
          </Link>
        </div>
      ) : (
        <div style={{ marginTop: 20 }}>
          <div className="label" style={{ marginBottom: 10 }}>Recherches populaires</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[...stones.slice(0, 6).map((s) => s.stone), 'Protection', 'Apaisement'].map((t) => (
              <Link key={t} className="chip" to={`/boutique?q=${encodeURIComponent(t)}`} onClick={onClose}>{t}</Link>
            ))}
          </div>
        </div>
      )}
    </Sheet>
  )
}
