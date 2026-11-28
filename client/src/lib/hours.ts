import type { Store } from './api'

type Hours = Store['hours']
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const MAP: Record<string, number> = { dim: 0, lun: 1, mar: 2, mer: 3, jeu: 4, ven: 5, sam: 6 }

/** Current day (0 = Sunday) and minutes since midnight, in the shops' timezone. */
function parisNow(now: Date) {
  const parts = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = MAP[get('weekday').replace('.', '').slice(0, 3).toLowerCase()] ?? 0
  return { day, mins: (Number(get('hour')) % 24) * 60 + Number(get('minute')) }
}
const toMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
const label = (hhmm: string) => { const [h, m] = hhmm.split(':'); return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}` }

export function openStatus(hours: Hours, now = new Date()): { open: boolean; text: string } {
  const { day, mins } = parisNow(now)
  const today = hours.find((h) => h.days.includes(day))
  if (today) {
    for (const [a, b] of today.ranges) {
      if (mins >= toMin(a) && mins < toMin(b)) return { open: true, text: `Ouvert · ferme à ${label(b)}` }
    }
    const next = today.ranges.find(([a]) => mins < toMin(a))
    if (next) return { open: false, text: `Fermé · ouvre à ${label(next[0])}` }
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7
    const h = hours.find((x) => x.days.includes(d))
    if (h) return { open: false, text: `Fermé · ouvre ${i === 1 ? 'demain' : DAYS[d]} à ${label(h.ranges[0][0])}` }
  }
  return { open: false, text: 'Fermé' }
}

/** Is this schedule row today's? (for highlighting) */
export function isTodayRow(row: Hours[number], now = new Date()) {
  return row.days.includes(parisNow(now).day)
}
