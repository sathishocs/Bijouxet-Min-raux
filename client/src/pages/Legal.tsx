import { useEffect, useState } from 'react'
import { LEGAL } from '../content/legal'
import { useTitle } from '../lib/format'
import { Reveal } from '../components/Reveal'

/* Texts are the client's own, copied verbatim from the previous site (see content/legal.ts). */

type Kind = 'livraison' | 'paiement' | 'cgv' | 'confidentialite'

const TITLES: Record<Kind, string> = {
  livraison: 'Les conditions de Livraisons',
  paiement: 'Les conditions de Paiements',
  cgv: 'Conditions générales de vente',
  confidentialite: 'Politique de confidentialité',
}
const EYEBROW: Record<Kind, string> = { livraison: 'Informations', paiement: 'Informations', cgv: 'Mentions légales', confidentialite: 'Vos données' }

const slug = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60)
const headingId = (text: string) => (text.startsWith('Mentions légales') ? 'mentions-legales' : slug(text))

export default function Legal({ kind }: { kind: Kind }) {
  const page = LEGAL[kind]
  const title = TITLES[kind]
  useTitle(title)
  // unique ids even when a heading repeats (e.g. « Pourquoi utiliser PayPal ? » appears twice)
  const seen = new Map<string, number>()
  const blockIds = page.blocks.map((b) => {
    if (b.t !== 'h2') return ''
    const base = headingId(b.text)
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return n === 1 ? base : `${base}-${n}`
  })
  const headings: { text: string; id: string }[] = []
  page.blocks.forEach((b, i) => {
    if (b.t === 'h2' && !headings.some((h) => h.text === b.text)) headings.push({ text: b.text, id: blockIds[i] })
  })
  const [active, setActive] = useState('')
  const showToc = headings.length > 5

  useEffect(() => {
    if (!showToc) return
    const els = headings.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => { const v = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActive(v.target.id) },
      { rootMargin: '-90px 0px -65% 0px' },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind])

  // jump to #anchor on arrival (e.g. footer "Mentions légales")
  useEffect(() => {
    if (!location.hash) return
    const t = window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    return () => window.clearTimeout(t)
  }, [kind])

  return (
    <div className="container">
      <div className="page-hero">
        <div className="eyebrow">{EYEBROW[kind]}</div>
        <h1>{title}</h1>
      </div>
      <div className={`legal-layout${showToc ? ' with-toc' : ''}`}>
        {showToc && (
          <nav className="toc" aria-label="Sommaire">
            <div className="toc-title">Sommaire</div>
            {headings.map((h) => (
              <a key={h.id} href={`#${h.id}`} className={active === h.id ? 'on' : ''}>{h.text}</a>
            ))}
          </nav>
        )}
        <article className="prose legal-body">
          {page.blocks.map((b, i) => {
            if (b.t === 'id') return <Reveal key={i} className="id-card">{b.lines.map((l, k) => <div key={k}>{l}</div>)}</Reveal>
            if (b.t === 'h2') return <h2 key={i} id={blockIds[i]}>{b.text}</h2>
            if (b.t === 'ul') return <ul key={i}>{b.items.map((it, k) => <li key={k}>{it}</li>)}</ul>
            return <p key={i}>{b.text}</p>
          })}
        </article>
      </div>
    </div>
  )
}
