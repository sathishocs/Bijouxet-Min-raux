import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from './api'
import type { Product, ProductList } from './api'

export interface CartItem {
  productId: number
  slug: string
  name: string
  priceCents: number
  imageUrl: string | null
  color: string
  categorySlug: string
  quantity: number
  stock: number
}

interface Toast {
  id: number
  text: string
}

interface CartApi {
  items: CartItem[]
  count: number
  subtotalCents: number
  add: (p: Product, qty?: number) => boolean
  setQty: (productId: number, qty: number) => void
  remove: (productId: number) => void
  clear: () => void
  drawerOpen: boolean
  openCart: () => void
  closeCart: () => void
  toast: Toast | null
  dismissToast: () => void
  bump: number
}

const KEY = 'mc_cart_v1'
const CartContext = createContext<CartApi | null>(null)

function load(): CartItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw) ? raw.filter((i) => i && Number.isInteger(i.productId) && i.quantity > 0) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const [bump, setBump] = useState(0)
  const toastTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  // Keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === KEY && setItems(load())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  // Re-validate prices / stock / availability against the server once on load.
  useEffect(() => {
    const ids = load().map((i) => i.productId)
    if (!ids.length) return
    api<ProductList>(`/products?ids=${ids.join(',')}&limit=48`)
      .then(({ items: fresh }) => {
        const byId = new Map(fresh.map((p) => [p.id, p]))
        setItems((cur) =>
          cur
            .map((i) => {
              const p = byId.get(i.productId)
              if (!p || p.stock <= 0) return null
              return { ...i, name: p.name, priceCents: p.priceCents, stock: p.stock, imageUrl: p.imageUrl, quantity: Math.min(i.quantity, p.stock) }
            })
            .filter((i): i is CartItem => i !== null),
        )
      })
      .catch(() => {})
  }, [])

  const showToast = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), text })
    toastTimer.current = window.setTimeout(() => setToast(null), 3500)
  }, [])

  const add = useCallback(
    (p: Product, qty = 1) => {
      const existing = items.find((i) => i.productId === p.id)
      const have = existing?.quantity ?? 0
      if (p.stock <= 0 || have >= p.stock) {
        showToast(p.stock <= 0 ? 'Cet article est épuisé' : `Stock maximum atteint (${p.stock})`)
        return false
      }
      const next = Math.min(have + qty, p.stock)
      setItems((cur) => {
        const line: CartItem = {
          productId: p.id, slug: p.slug, name: p.name, priceCents: p.priceCents, imageUrl: p.imageUrl,
          color: p.color, categorySlug: p.category.slug, quantity: next, stock: p.stock,
        }
        return existing ? cur.map((i) => (i.productId === p.id ? line : i)) : [...cur, line]
      })
      setBump((b) => b + 1)
      showToast(`Ajouté au panier : ${p.name}`)
      return true
    },
    [items, showToast],
  )

  const setQty = useCallback((productId: number, qty: number) => {
    setItems((cur) =>
      cur.flatMap((i) => (i.productId !== productId ? [i] : qty <= 0 ? [] : [{ ...i, quantity: Math.min(qty, i.stock) }])),
    )
  }, [])
  const remove = useCallback((productId: number) => setItems((cur) => cur.filter((i) => i.productId !== productId)), [])
  const clear = useCallback(() => setItems([]), [])
  const openCart = useCallback(() => { setToast(null); setDrawerOpen(true) }, [])
  const closeCart = useCallback(() => setDrawerOpen(false), [])
  const dismissToast = useCallback(() => setToast(null), [])

  const value = useMemo<CartApi>(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotalCents: items.reduce((n, i) => n + i.quantity * i.priceCents, 0),
      add, setQty, remove, clear, drawerOpen,
      openCart,
      closeCart,
      toast,
      dismissToast,
      bump,
    }),
    [items, add, setQty, remove, clear, drawerOpen, openCart, closeCart, dismissToast, toast, bump],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
