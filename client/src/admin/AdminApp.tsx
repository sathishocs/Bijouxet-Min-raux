import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useTitle } from '../lib/format'
import { adminApi } from './api'
import './admin.css'
import { Ico } from './icons'
import type { AdminIcon } from './icons'
import { UiProvider } from './ui'
import Categories from './pages/Categories'
import Dashboard from './pages/Dashboard'
import { Coupons, Promotions } from './pages/Marketing'
import Orders from './pages/Orders'
import { Customers, Messages, Newsletter } from './pages/People'
import ProductForm from './pages/ProductForm'
import Products from './pages/Products'
import Settings from './pages/Settings'

export interface Me { id: number; email: string; name: string }

const NAV: { title?: string; items: { to: string; label: string; icon: AdminIcon; end?: boolean }[] }[] = [
  { items: [{ to: '/admin', label: 'Tableau de bord', icon: 'dashboard', end: true }] },
  { title: 'Boutique', items: [
    { to: '/admin/commandes', label: 'Commandes', icon: 'bag' },
    { to: '/admin/produits', label: 'Produits', icon: 'box' },
    { to: '/admin/categories', label: 'Catégories', icon: 'folder' },
  ] },
  { title: 'Marketing', items: [
    { to: '/admin/codes-promo', label: 'Codes promo', icon: 'tag' },
    { to: '/admin/bannieres', label: 'Bandeaux promo', icon: 'megaphone' },
  ] },
  { title: 'Clients', items: [
    { to: '/admin/clients', label: 'Comptes clients', icon: 'users' },
    { to: '/admin/newsletter', label: 'Newsletter', icon: 'mail' },
    { to: '/admin/messages', label: 'Messages', icon: 'message' },
  ] },
  { title: 'Système', items: [{ to: '/admin/parametres', label: 'Paramètres', icon: 'settings' }] },
]

function Login({ onLogin }: { onLogin: (m: Me) => void }) {
  useTitle('Connexion — Administration')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError('')
    try { onLogin(await adminApi<Me>('/login', { method: 'POST', json: { email, password } })) }
    catch (err) { setError((err as Error).message) } finally { setBusy(false) }
  }
  return (
    <div className="ad ad-login">
      <form onSubmit={submit}>
        <div className="ad-brand"><img src="/logo-mark.svg" alt="" /><div><b>BijouxetMinéraux</b><span>Administration</span></div></div>
        <h1>Connexion</h1>
        <p>Accédez à la gestion de la boutique.</p>
        {error && <div className="ad-alert" role="alert">{error}</div>}
        <div className="ad-field"><label htmlFor="em">E-mail</label>
          <input id="em" className="ad-input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /></div>
        <div className="ad-field"><label htmlFor="pw">Mot de passe</label>
          <input id="pw" className="ad-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        <button className="ad-btn primary" style={{ width: '100%', height: 44 }} disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
      </form>
    </div>
  )
}

function Shell({ me, onLogout }: { me: Me; onLogout: () => void }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }) }, [pathname])
  return (
    <div className={`ad ad-shell${open ? ' open' : ''}`}>
      <aside className="ad-side" aria-label="Navigation">
        <div className="ad-brand"><img src="/logo-mark.svg" alt="" /><div><b>BijouxetMinéraux</b><span>Administration</span></div></div>
        <nav className="ad-nav">
          {NAV.map((g, i) => (
            <div key={i} style={{ display: 'contents' }}>
              {g.title && <h4>{g.title}</h4>}
              {g.items.map((it) => <NavLink key={it.to} to={it.to} end={it.end}><Ico name={it.icon} />{it.label}</NavLink>)}
            </div>
          ))}
        </nav>
        <div className="ad-side-foot">
          <a href="/" target="_blank" rel="noreferrer"><Ico name="external" />Voir la boutique</a>
          <div className="ad-me" title={me.email}>{me.name || me.email}</div>
          <button onClick={onLogout}><Ico name="logout" />Déconnexion</button>
        </div>
      </aside>
      <div className="ad-scrim" onClick={() => setOpen(false)} />
      <div className="ad-main">
        <div className="ad-top"><button onClick={() => setOpen(true)} aria-label="Menu"><Ico name="menu" size={22} /></button><b>Administration</b></div>
        <div className="ad-content">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="commandes" element={<Orders />} />
            <Route path="produits" element={<Products />} />
            <Route path="produits/nouveau" element={<ProductForm />} />
            <Route path="produits/:id" element={<ProductForm />} />
            <Route path="categories" element={<Categories />} />
            <Route path="codes-promo" element={<Coupons />} />
            <Route path="bannieres" element={<Promotions />} />
            <Route path="clients" element={<Customers />} />
            <Route path="newsletter" element={<Newsletter />} />
            <Route path="messages" element={<Messages />} />
            <Route path="parametres" element={<Settings me={me} />} />
            <Route path="*" element={<div className="ad-card"><div className="ad-card-body">Page introuvable. <Link className="ad-link" to="/admin">Retour au tableau de bord</Link></div></div>} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default function AdminApp() {
  const [me, setMe] = useState<Me | null | undefined>(undefined)
  useEffect(() => {
    document.body.classList.add('admin-mode')
    return () => document.body.classList.remove('admin-mode')
  }, [])
  useEffect(() => { adminApi<Me>('/me').then(setMe).catch(() => setMe(null)) }, [])
  useEffect(() => {
    const h = () => setMe(null)
    window.addEventListener('admin:unauthorized', h)
    return () => window.removeEventListener('admin:unauthorized', h)
  }, [])
  const logout = useCallback(async () => { await adminApi('/logout', { method: 'POST' }).catch(() => {}); setMe(null) }, [])

  if (me === undefined) return <div className="ad"><div className="ad-loading" style={{ minHeight: '100vh' }}><span className="ad-spin" /></div></div>
  return <UiProvider>{me ? <Shell me={me} onLogout={logout} /> : <Login onLogin={setMe} />}</UiProvider>
}
