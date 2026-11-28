import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Promotion } from '../lib/api'
import { useCountdown, usePromotions } from '../lib/promos'
import { Icon } from './Icon'
import { Reveal } from './Reveal'

const pad = (n: number) => String(n).padStart(2, '0')

function Timer({ endsAt }: { endsAt: string | null }) {
  const c = useCountdown(endsAt)
  if (!c || c.done) return null
  return (
    <div className="timer" aria-label="Temps restant">
      <Icon name="clock" />
      <span className="timer-label">Se termine dans</span>
      {[['j', c.d], ['h', c.h], ['min', c.m], ['s', c.s]].map(([u, v]) => (
        <span className="timer-cell" key={String(u)}><b>{pad(Number(v))}</b>{u}</span>
      ))}
    </div>
  )
}

function CodeChip({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(code) } catch { /* clipboard unavailable: still show feedback */ }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button className={`code-chip${copied ? ' copied' : ''}`} onClick={copy} aria-label={`Copier le code ${code}`}>
      <span className="code-text">{code}</span>
      <span className="code-act"><Icon name={copied ? 'check' : 'copy'} />{copied ? 'Copié !' : 'Copier'}</span>
    </button>
  )
}

function Card({ p, index }: { p: Promotion; index: number }) {
  return (
    <Reveal className={`promo promo-${(index % 2) + 1}`} delay={index * 100}>
      <div className="promo-glow" aria-hidden="true" />
      <span className="promo-spark s1" aria-hidden="true" /><span className="promo-spark s2" aria-hidden="true" /><span className="promo-spark s3" aria-hidden="true" />
      <div className="promo-body">
        <span className="promo-tag">Offre à durée limitée</span>
        <h3 className="promo-title">{p.title}</h3>
        <p className="promo-text">{p.text}</p>
        {p.detail && <p className="promo-detail">{p.detail}</p>}
        <Timer endsAt={p.endsAt} />
        <div className="promo-actions">
          {p.code && <CodeChip code={p.code} />}
          {p.ctaLabel && <Link to={p.ctaUrl || '/boutique'} className="btn btn-light">{p.ctaLabel}<Icon name="right" /></Link>}
        </div>
        {p.note && <small className="promo-note">{p.note}</small>}
      </div>
    </Reveal>
  )
}

export function PromoBanners() {
  const promos = usePromotions()
  if (promos.length === 0) return null
  return (
    <section className="section container promo-section" aria-label="Offres en cours">
      <div className={`promo-grid n${promos.length}`}>
        {promos.map((p, i) => <Card key={p.id} p={p} index={i} />)}
      </div>
    </section>
  )
}
