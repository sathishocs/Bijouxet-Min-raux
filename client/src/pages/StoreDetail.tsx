import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Store } from '../lib/api'
import { useTitle } from '../lib/format'
import { isTodayRow, openStatus } from '../lib/hours'
import { ContactForm } from '../components/ContactForm'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'
import NotFound from './NotFound'

export default function StoreDetail() {
  const { slug } = useParams()
  const { data: stores, loading } = useApi<Store[]>('/stores')
  const [mapOn, setMapOn] = useState(false)
  const s = stores?.find((x) => x.slug === slug)
  useTitle(s ? `Magasin de ${s.city}` : 'Magasin')

  if (loading && !stores) return <div className="container"><div className="skeleton" style={{ height: 420, marginTop: 40 }} /></div>
  if (!s) return <NotFound message="Ce magasin n’existe pas." />
  const tel = s.phone.replace(/\s/g, '')
  const status = openStatus(s.hours)
  const others = (stores ?? []).filter((x) => x.id !== s.id)

  return (
    <div className="container">
      <div className="page-hero">
        <nav className="crumbs"><Link to="/">Accueil</Link><span aria-hidden>/</span><Link to="/magasins">Nos magasins</Link><span aria-hidden>/</span><span>{s.city}</span></nav>
        <div className="eyebrow">Minéral Création</div>
        <h1>Magasin de {s.city}</h1>
      </div>

      <div className="store-detail">
        <Reveal className="store-hero-photo">
          {s.imageUrl && <img src={s.imageUrl} alt={`Boutique Minéral Création ${s.city}`} />}
          <span className={`open-badge${status.open ? ' on' : ''}`}><i />{status.text}</span>
        </Reveal>

        <Reveal className="panel store-facts" delay={80}>
          <h2>Minéral Création {s.city}</h2>
          <div className="row"><Icon name="pin" /><span>{s.address}<br />{s.postalCode} {s.city}</span></div>
          <div className="row"><Icon name="phone" /><a href={`tel:${tel}`}>Tel : {s.phone}</a></div>
          <h3 className="hours-title"><Icon name="clock" />Horaires du magasin</h3>
          <dl className="hours">
            {s.hours.map((h) => (
              <div key={h.label} className={isTodayRow(h) ? 'today' : ''}><dt>{h.label}</dt><dd>{h.time}</dd></div>
            ))}
          </dl>
          <p className="muted" style={{ fontSize: '.92rem' }}>{s.description}</p>
          <div className="store-actions">
            <a className="btn btn-primary" href={`tel:${tel}`}><Icon name="phone" />Appeler</a>
            <a className="btn btn-ghost" href={s.mapsUrl} target="_blank" rel="noreferrer">Itinéraire</a>
          </div>
        </Reveal>
      </div>

      <section className="section" style={{ paddingTop: 20 }}>
        <div className="map-box">
          {mapOn ? (
            <iframe title={`Carte — magasin de ${s.city}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(`${s.address}, ${s.postalCode} ${s.city}`)}&output=embed`} />
          ) : (
            <div className="map-consent">
              <Icon name="pin" />
              <p>Pour afficher la carte, nous chargeons un service tiers (Google Maps) qui peut collecter des données sur votre navigation.</p>
              <button className="btn btn-primary" onClick={() => setMapOn(true)}>Afficher la carte</button>
              <a href={s.mapsUrl} target="_blank" rel="noreferrer" className="link-more">ou ouvrir l’itinéraire →</a>
            </div>
          )}
        </div>
      </section>

      <section className="two-col" style={{ paddingBottom: 40 }}>
        <ContactForm subject={`Magasin de ${s.city}`} title={`Contacter directement votre magasin de ${s.city}`} idPrefix="sd" />
        <div className="contact-info">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>Nos autres magasins</h3>
          {others.map((o) => (
            <Link key={o.id} to={`/magasins/${o.slug}`} className="info-card">
              <Icon name="store" />
              <div><b>Magasin de {o.city}</b><span>{o.address}, {o.postalCode} {o.city}<br />Tel : {o.phone}</span></div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
