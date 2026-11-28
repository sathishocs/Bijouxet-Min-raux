import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Store } from '../lib/api'
import { useMeta } from '../lib/meta'
import { SITE } from '../lib/site'
import { Icon } from './Icon'
import { Logo } from './Header'

export function Footer() {
  const { categories } = useMeta()
  const { data: stores } = useApi<Store[]>('/stores')
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="brand-col">
            <Logo />
            <p className="muted" style={{ marginTop: 14, fontSize: '.92rem', maxWidth: 300 }}>
              Le bien-être par les minéraux, avec Minéral Création. Bijoux en pierres naturelles montés dans nos ateliers autour de Lyon depuis 2005.
            </p>
            <div className="socials">
              {SITE.facebook && <a href={SITE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" /></a>}
              {SITE.instagram && <a href={SITE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>}
              <a href={`mailto:${SITE.email}`} aria-label="Nous écrire"><Icon name="mail" /></a>
            </div>
            <p style={{ fontSize: '.9rem' }}>
              <a href={SITE.phoneOnlineHref}><b>{SITE.phoneOnline}</b></a><br />
              <a href={`mailto:${SITE.email}`} className="muted">{SITE.email}</a>
            </p>
          </div>
          <div>
            <h4>Boutique</h4>
            <ul>
              {categories.map((c) => (
                <li key={c.slug}><Link to={`/boutique?categorie=${c.slug}`}>{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Informations</h4>
            <ul>
              <li><Link to="/livraison">Conditions de livraisons</Link></li>
              <li><Link to="/paiement">Conditions de paiements</Link></li>
              <li><Link to="/cgv">CGV</Link></li>
              <li><Link to="/cgv#mentions-legales">Mentions légales</Link></li>
              <li><Link to="/confidentialite">Confidentialité</Link></li>
              <li><Link to="/decouvrir">Nous découvrir</Link></li>
              <li><Link to="/contact">Nous contacter</Link></li>
            </ul>
          </div>
          <div>
            <h4>Nos magasins</h4>
            <ul>
              {(stores ?? []).map((s) => (
                <li key={s.id}>
                  <Link to="/magasins"><b>{s.city}</b></Link><br />
                  <span className="muted" style={{ fontSize: '.85rem' }}>{s.address}<br />{s.phone}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {SITE.name} · {SITE.legalName} · SIREN {SITE.siren}</span>
          <span>Paiement sécurisé · Colissimo · Retrait gratuit en magasin</span>
        </div>
      </div>
    </footer>
  )
}
