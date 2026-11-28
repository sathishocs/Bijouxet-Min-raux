import { useEffect, useRef, useState } from 'react'

export interface Product {
  id: number
  ref: string
  slug: string
  name: string
  shortDescription: string
  description: string
  category: { slug: string; name: string }
  stone: string
  color: string
  origin: string
  properties: string[]
  priceCents: number
  compareAtCents: number | null
  stock: number
  weightG: number
  imageUrl: string | null
  images: string[]
  featured: boolean
  isNew: boolean
}

export interface Category {
  id: number
  slug: string
  name: string
  description: string
  color: string
  imageUrl: string | null
  count: number
}

export type ShippingMethod = 'colissimo' | 'europe' | 'pickup'

export interface Meta {
  categories: Category[]
  stones: { stone: string; count: number }[]
  priceRange: { min: number; max: number }
  shipping: Record<ShippingMethod, { label: string; cents: number; freeFromCents: number }>
}

export interface Store {
  id: number
  slug: string
  name: string
  address: string
  postalCode: string
  city: string
  phone: string
  description: string
  mapsUrl: string
  imageUrl: string | null
  hours: { label: string; time: string; days: number[]; ranges: [string, string][] }[]
}

export interface ProductList {
  items: Product[]
  total: number
  page: number
  pages: number
}

export interface OrderSummary {
  id: string
  number: number
  status: string
  paymentMethod: 'card' | 'store'
  paymentStatus: string
  shippingMethod: ShippingMethod
  firstName: string
  subtotalCents: number
  discountCents: number
  couponCode: string | null
  shippingCents: number
  totalCents: number
  pickupStore: { name: string; address: string; phone: string } | null
  items: { name: string; ref: string; unitPriceCents: number; quantity: number; imageUrl: string | null }[]
}

export interface Promotion {
  id: number
  slug: string
  title: string
  text: string
  detail: string
  code: string
  ctaLabel: string
  ctaUrl: string
  note: string
  endsAt: string | null
}

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  phone: string
}

export interface CouponCheck {
  ok: boolean
  error?: string
  code?: string
  kind?: 'free_shipping' | 'percent' | 'fixed'
  description?: string
  discountCents?: number
  freeShipping?: boolean
  shippingSavedCents?: number
}

export class ApiError extends Error {
  status: number
  details?: { path: (string | number)[]; message: string }[]
  constructor(message: string, status: number, details?: ApiError['details']) {
    super(message)
    this.status = status
    this.details = details
  }
}

export async function api<T>(path: string, init?: RequestInit & { json?: unknown; headers?: Record<string, string> }): Promise<T> {
  const { json, headers, ...rest } = init ?? {}
  const res = await fetch(`/api${path}`, {
    ...rest,
    headers: { ...(json !== undefined ? { 'content-type': 'application/json' } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error ?? 'Une erreur est survenue', res.status, data.details)
  return data as T
}

/** Tiny data-fetching hook. Keeps previous data while a new request loads (no flicker when filtering). */
export function useApi<T>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(path !== null)
  const reqId = useRef(0)

  useEffect(() => {
    if (path === null) return
    const id = ++reqId.current
    setLoading(true)
    api<T>(path)
      .then((d) => {
        if (id !== reqId.current) return
        setData(d)
        setError(null)
      })
      .catch((e: Error) => {
        if (id !== reqId.current) return
        setError(e.message)
      })
      .finally(() => {
        if (id === reqId.current) setLoading(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps])

  return { data, error, loading }
}
