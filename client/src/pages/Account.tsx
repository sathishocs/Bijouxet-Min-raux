import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { formatPrice, useTitle } from '../lib/format'
import { Icon } from '../components/Icon'

interface OrderRow {
  id: string
  number: number
  status: string
  paymentMethod: string
  shippingMethod: string
  totalCents: number
  createdAt: string
  items: number
}

const STATUS_FR: Record<string, string> = {
  paid: 'Payée', processing: 'En préparation', shipped: 'Expédiée', ready: 'Prête au retrait', completed: 'Terminée', cancelled: 'Annulée',
}

function AuthForms() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [f, setF] = useState({ email: '', password: '', firstName: '', lastName: '', phone: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const bind = (k: keyof typeof f) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'login') await login(f.email, f.password)
      else await register(f)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel auth-panel" onSubmit={submit}>
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'login'} className={`chip${mode === 'login' ? ' active' : ''}`} onClick={() => { setMode('login'); setError('') }}>Connexion</button>
        <button type="button" role="tab" aria-selected={mode === 'register'} className={`chip${mode === 'register' ? ' active' : ''}`} onClick={() => { setMode('register'); setError('') }}>Créer un compte</button>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {mode === 'register' && (
        <div className="row-2">
          <div className="field"><label htmlFor="a-fn">Prénom</label><input id="a-fn" className="input" required autoComplete="given-name" {...bind('firstName')} /></div>
          <div className="field"><label htmlFor="a-ln">Nom</label><input id="a-ln" className="input" required autoComplete="family-name" {...bind('lastName')} /></div>
        </div>
      )}
      <div className="field"><label htmlFor="a-em">E-mail</label><input id="a-em" className="input" type="email" required autoComplete="email" {...bind('email')} /></div>
      <div className="field">
        <label htmlFor="a-pw">Mot de passe</label>
        <input id="a-pw" className="input" type="password" required minLength={mode === 'register' ? 8 : 1} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} {...bind('password')} />
        {mode === 'register' && <small className="muted">8 caractères minimum</small>}
      </div>
      {mode === 'register' && (
        <div className="field"><label htmlFor="a-ph">Téléphone (facultatif)</label><input id="a-ph" className="input" type="tel" autoComplete="tel" {...bind('phone')} /></div>
      )}
      <button className="btn btn-primary btn-lg btn-block" disabled={busy}>{busy ? 'Un instant…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
      <p className="muted" style={{ fontSize: '.85rem', marginTop: 14, textAlign: 'center' }}>
        Pas besoin de compte pour commander : <Link to="/boutique" style={{ textDecoration: 'underline' }}>continuer sans compte</Link>.
      </p>
    </form>
  )
}

export default function Account() {
  useTitle('Mon compte')
  const { user, loading, logout } = useAuth()
  const [orders, setOrders] = useState<OrderRow[] | null>(null)

  useEffect(() => {
    if (!user) { setOrders(null); return }
    api<OrderRow[]>('/account/orders').then(setOrders).catch(() => setOrders([]))
  }, [user])

  return (
    <div className="container">
      <div className="page-hero">
        <div className="eyebrow">Espace client</div>
        <h1>{user ? `Bonjour ${user.firstName}` : 'Mon compte'}</h1>
        {!user && <p>Connectez-vous pour retrouver vos commandes et commander plus vite.</p>}
      </div>

      <div style={{ paddingBlock: '24px 36px' }}>
        {loading ? <div className="skeleton" style={{ height: 280, maxWidth: 520 }} /> : !user ? (
          <div style={{ maxWidth: 520 }}><AuthForms /></div>
        ) : (
          <div className="two-col">
            <section>
              <h2 style={{ fontSize: '1.7rem', marginBottom: 16 }}>Mes commandes</h2>
              {orders === null && <div className="skeleton" style={{ height: 160 }} />}
              {orders?.length === 0 && (
                <div className="panel"><p style={{ margin: 0 }}>Vous n’avez pas encore de commande. <Link to="/boutique" style={{ color: 'var(--brand)', textDecoration: 'underline' }}>Découvrir la boutique</Link></p></div>
              )}
              <div className="order-list">
                {orders?.map((o) => (
                  <Link key={o.id} to={`/commande/confirmation?order=${o.id}`} className="order-row">
                    <div><b>Commande n° {o.number}</b><small className="muted">{new Date(o.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · {o.items} article{o.items > 1 ? 's' : ''}</small></div>
                    <span className={`status ${o.status}`}>{STATUS_FR[o.status] ?? o.status}</span>
                    <b>{formatPrice(o.totalCents)}</b>
                    <Icon name="right" />
                  </Link>
                ))}
              </div>
            </section>
            <aside className="panel" style={{ alignSelf: 'start' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 10 }}>Mes informations</h2>
              <p style={{ margin: 0 }}>{user.firstName} {user.lastName}<br /><span className="muted">{user.email}</span>{user.phone && <><br /><span className="muted">{user.phone}</span></>}</p>
              <button className="btn btn-ghost btn-block" style={{ marginTop: 18 }} onClick={() => logout()}>Se déconnecter</button>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
