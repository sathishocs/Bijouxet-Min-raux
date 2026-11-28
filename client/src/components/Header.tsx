import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { useMeta } from '../lib/meta'
import { Icon } from './Icon'

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="BijouxetMinéraux — accueil">
      <img className="logo-mark" src="/logo-mark.svg" alt="" width="46" height="44" />
      <span className="logo-text">
        <span className="lt-main">Bijoux<em>et</em>Minéraux</span>
        <small>Le bien-être par les minéraux</small>
      </span>
    </Link>
  )
}

export function Header({ onSearch }: { onSearch: () => void }) {
  const { count, openCart, bump } = useCart()
  const { user } = useAuth()
  const { categories } = useMeta()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const onShop = pathname.startsWith('/boutique') || pathname.startsWith('/produit')
  const [q, setQ] = useState('')
  const [pulse, setPulse] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!bump) return
    setPulse(true)
    const t = window.setTimeout(() => setPulse(false), 450)
    return () => window.clearTimeout(t)
  }, [bump])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) nav(`/boutique?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="container header-inner">
        <Logo />
        <nav className="nav" aria-label="Navigation principale">
          <NavLink to="/" end className={({ isActive }) => `nav-link nav-home${isActive ? ' active' : ''}`}>Accueil</NavLink>
          <div className="nav-dd">
            <NavLink to="/boutique" className={`nav-link${onShop ? ' active' : ''}`} aria-haspopup="true">
              Boutique<Icon name="down" className="chev" />
            </NavLink>
            <div className="mega">
              <Link to="/boutique" className="mega-all">Accédez à notre boutique<Icon name="right" className="" /></Link>
              {categories.map((c) => (
                <Link key={c.slug} to={`/boutique?categorie=${c.slug}`}>
                  <i className="dot" style={{ background: c.color }} />
                  {c.name}
                  <small>{c.count}</small>
                </Link>
              ))}
            </div>
          </div>
          <NavLink to="/magasins" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Nos magasins</NavLink>
          <NavLink to="/decouvrir" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Nous découvrir</NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Nous contacter</NavLink>
        </nav>
        <form className="search-desktop search-box" onSubmit={submit} role="search">
          <Icon name="search" />
          <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Recherche de produits" aria-label="Recherche de produits" style={{ minHeight: 42 }} />
        </form>
        <button className="icon-btn search-mobile-btn" onClick={onSearch} aria-label="Recherche de produits">
          <Icon name="search" />
        </button>
        <Link to="/compte" className="icon-btn account-btn" aria-label={user ? `Mon compte (${user.firstName})` : 'Connexion / Mon compte'}>
          <Icon name="user" />
          {user && <span className="user-dot" />}
        </Link>
        <button className="icon-btn" data-cart-target onClick={openCart} aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}>
          <Icon name="bag" />
          {count > 0 && <span className={`cart-count${pulse ? ' bump' : ''}`}>{count}</span>}
        </button>
      </div>
    </header>
  )
}
