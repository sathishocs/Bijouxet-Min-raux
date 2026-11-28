import { Link } from 'react-router-dom'
import { SITE } from '../lib/site'
import { Icon } from './Icon'
import { Sheet } from './Sheet'

export function MenuSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const item = (to: string, label: string, small = false) => (
    <Link to={to} onClick={onClose} className={small ? 'small' : undefined}>
      {label}<Icon name="right" />
    </Link>
  )
  return (
    <Sheet open={open} onClose={onClose} title="Menu">
      <div className="menu-links">
        {item('/compte', 'Mon compte')}
        {item('/magasins', 'Nos magasins')}
        {item('/decouvrir', 'Nous découvrir')}
        {item('/contact', 'Nous contacter')}
        {item('/livraison', 'Livraison & retrait', true)}
        {item('/paiement', 'Paiement', true)}
        {item('/cgv', 'Conditions générales de vente', true)}
        {item('/confidentialite', 'Confidentialité', true)}
      </div>
      <a className="btn btn-soft btn-block" href={SITE.phoneOnlineHref} style={{ marginTop: 20 }}>
        <Icon name="phone" />Appeler le service client
      </a>
      <p className="muted" style={{ fontSize: '.8rem', textAlign: 'center', marginTop: 8 }}>{SITE.phoneHours}</p>
    </Sheet>
  )
}
