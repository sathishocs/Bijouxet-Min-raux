import { Link } from 'react-router-dom'
import type { Store } from '../lib/api'
import { openStatus } from '../lib/hours'
import { Icon } from './Icon'
import { Reveal } from './Reveal'

const shortDays = (s: string) =>
  s.replace(/mardi/i, 'Mar').replace(/vendredi/i, 'Ven').replace(/samedi/i, 'Sam').replace(' au ', ' – ')

/** Boutique card: photo with live open/closed status, address, phone, hours, and a clear primary action. */
export function StoreCard({ store: s, index = 0 }: { store: Store; index?: number }) {
  const tel = s.phone.replace(/\s/g, '')
  const status = s.hours.length ? openStatus(s.hours) : null
  return (
    <Reveal as="article" className="store-card has-photo" delay={index * 90}>
      {s.imageUrl && (
        <Link to={`/magasins/${s.slug}`} className="store-photo" aria-label={`Découvrez notre magasin de ${s.city}`} tabIndex={-1}>
          <img src={s.imageUrl} alt={`Boutique Minéral Création ${s.city}`} loading="lazy" decoding="async" />
          <span className="store-tag">{s.postalCode} {s.city}</span>
          {status && <span className={`open-badge${status.open ? ' on' : ''}`}><i />{status.text}</span>}
        </Link>
      )}
      <div className="store-info">
        <div className="store-head">
          <span className="store-eyebrow">Minéral Création</span>
          <h3>{s.city}</h3>
        </div>
        <ul className="store-lines">
          <li><Icon name="pin" /><span>{s.address}<br />{s.postalCode} {s.city}</span></li>
          <li><Icon name="phone" /><a href={`tel:${tel}`}>{s.phone}</a></li>
          {s.hours.length > 0 && (
            <li className="store-hours">
              <Icon name="clock" />
              <span className="hours-rows">{s.hours.map((h) => <span key={h.label}><b>{shortDays(h.label)}</b><span>{h.time}</span></span>)}</span>
            </li>
          )}
        </ul>
        <div className="store-actions">
          <Link className="btn-arrow" to={`/magasins/${s.slug}`}>
            Découvrir le magasin<span className="arr"><Icon name="right" /></span>
          </Link>
          <a className="icon-circle" href={s.mapsUrl} target="_blank" rel="noreferrer" aria-label={`Itinéraire vers le magasin de ${s.city}`} title="Itinéraire"><Icon name="pin" /><span className="ic-label">Itinéraire</span></a>
          <a className="icon-circle" href={`tel:${tel}`} aria-label={`Appeler le magasin de ${s.city}`} title="Appeler"><Icon name="phone" /><span className="ic-label">Appeler</span></a>
        </div>
      </div>
    </Reveal>
  )
}
