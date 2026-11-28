import { Link } from 'react-router-dom'
import { useTitle } from '../lib/format'
import { StoneArt } from '../components/StoneArt'

export default function NotFound({ message }: { message?: string }) {
  useTitle('Page introuvable')
  return (
    <div className="container">
      <div className="empty" style={{ padding: '72px 16px' }}>
        <StoneArt category="bien-etre-protection" color="#a78bfa" />
        <h3>Oups, cette page s’est égarée</h3>
        <p>{message ?? 'La page que vous cherchez n’existe pas ou a été déplacée.'}</p>
        <Link to="/boutique" className="btn btn-primary">Retourner à la boutique</Link>
      </div>
    </div>
  )
}
