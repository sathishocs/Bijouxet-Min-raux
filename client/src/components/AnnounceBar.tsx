import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/format'
import { useMeta } from '../lib/meta'
import { usePromotions } from '../lib/promos'

/** Slim top bar that rotates between the standing offer and the live promotions. */
export function AnnounceBar() {
  const { shipping } = useMeta()
  const promos = usePromotions()
  const [i, setI] = useState(0)

  const messages: ReactNode[] = [
    <>Livraison offerte dès <strong>{formatPrice(shipping.colissimo.freeFromCents)}</strong> · Retrait gratuit<span className="hide-sm"> en boutique · Réglage de taille offert</span></>,
    ...promos.map((p) => (
      <Link key={p.id} to={p.ctaUrl || '/boutique'}>
        <strong>{p.title}</strong>
        {p.code && <> · code <span className="announce-code">{p.code}</span></>}
        <span className="hide-sm"> · {p.text}</span>
      </Link>
    )),
  ]

  useEffect(() => {
    if (messages.length < 2) return
    const id = window.setInterval(() => setI((n) => n + 1), 4800)
    return () => window.clearInterval(id)
  }, [messages.length])

  return (
    <div className="announce" role="region" aria-label="Informations">
      <div className="announce-msg" key={i % messages.length}>{messages[i % messages.length]}</div>
    </div>
  )
}
