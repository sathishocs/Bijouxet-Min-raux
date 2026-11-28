import { useEffect, useState } from 'react'
import { api } from './api'
import type { Promotion } from './api'

// one request shared by every component that needs the active promotions
let cache: Promise<Promotion[]> | null = null
const load = () => (cache ??= api<Promotion[]>('/promotions').catch(() => []))

export function usePromotions(): Promotion[] {
  const [promos, setPromos] = useState<Promotion[]>([])
  useEffect(() => {
    let live = true
    load().then((p) => live && setPromos(p))
    return () => { live = false }
  }, [])
  // drop promotions whose end date has passed while the page stays open
  const now = Date.now()
  return promos.filter((p) => !p.endsAt || new Date(p.endsAt).getTime() > now)
}

export interface Countdown { d: number; h: number; m: number; s: number; done: boolean }

export function useCountdown(endsAt: string | null): Countdown | null {
  const target = endsAt ? new Date(endsAt).getTime() : null
  const calc = (t: number): Countdown => {
    const ms = Math.max(t - Date.now(), 0)
    return { d: Math.floor(ms / 86_400_000), h: Math.floor(ms / 3_600_000) % 24, m: Math.floor(ms / 60_000) % 60, s: Math.floor(ms / 1000) % 60, done: ms === 0 }
  }
  const [c, setC] = useState<Countdown | null>(target ? calc(target) : null)
  useEffect(() => {
    if (!target) return
    setC(calc(target))
    const id = window.setInterval(() => setC(calc(target)), 1000)
    return () => window.clearInterval(id)
  }, [target])
  return c
}
