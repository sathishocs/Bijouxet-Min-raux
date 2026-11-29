import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from '../lib/api'

/** Back-office API call. A 401 anywhere sends the user back to the login screen. */
export function adminApi<T>(path: string, init?: Parameters<typeof api>[1]): Promise<T> {
  return api<T>(`/admin${path}`, init).catch((e) => {
    if (e instanceof ApiError && e.status === 401 && path !== '/me' && path !== '/login') window.dispatchEvent(new Event('admin:unauthorized'))
    throw e
  })
}

/** Load-on-mount (and on path change) with manual reload. Keeps previous data while refetching. */
export function useAdminData<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(path !== null)
  const req = useRef(0)
  const load = useCallback(() => {
    if (path === null) return
    const id = ++req.current
    setLoading(true)
    adminApi<T>(path)
      .then((d) => { if (id === req.current) { setData(d); setError('') } })
      .catch((e: Error) => { if (id === req.current) setError(e.message) })
      .finally(() => { if (id === req.current) setLoading(false) })
  }, [path])
  useEffect(load, [load])
  return { data, error, loading, reload: load, setData }
}

export interface Paged<T> { items: T[]; total: number; page: number; pages: number }

/** Resize in the browser (max 1600 px, JPEG) so uploads stay light, then send to the server. */
export async function uploadImage(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp|gif|avif|heic)$/i.test(file.type) && !file.type.startsWith('image/')) throw new Error('Ce fichier n’est pas une image')
  let bmp: ImageBitmap
  try { bmp = await createImageBitmap(file) } catch { throw new Error('Image illisible (formats : JPEG, PNG, WebP)') }
  const max = 1600
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  bmp.close()
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.86))
  if (!blob) throw new Error('Conversion de l’image impossible')
  const res = await adminApi<{ url: string }>('/uploads', { method: 'POST', body: blob, headers: { 'content-type': 'image/jpeg' } })
  return res.url
}

export const eur = (cents: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(cents / 100)
export const centsToInput = (c: number | null | undefined) => (c == null ? '' : (c / 100).toFixed(2).replace('.', ','))
export function inputToCents(s: string): number | null {
  const n = parseFloat(s.replace(/\s/g, '').replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : null
}
export const fmtDate = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString('fr-FR') : '—')
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })
/** ISO → value for <input type="date"> in local time */
export function isoToDateInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const dateInputToIso = (v: string, end = false) => (v ? new Date(`${v}T${end ? '23:59:59' : '00:00:00'}`).toISOString() : null)
export const slugPreview = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
