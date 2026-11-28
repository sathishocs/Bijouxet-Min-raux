import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { initFx } from '../lib/fx'
import { AnnounceBar } from './AnnounceBar'
import { CartDrawer } from './CartDrawer'
import { Footer } from './Footer'
import { Header } from './Header'
import { MenuSheet } from './MenuSheet'
import { ScrollProgress } from './Motion'
import { SearchSheet } from './SearchSheet'
import { TabBar } from './TabBar'

export function Layout() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const { closeCart, toast, dismissToast, openCart } = useCart()
  const nav = useNavigate()

  useEffect(() => initFx(), [])

  // New page → scroll to top, close any open sheet
  useEffect(() => {
    window.scrollTo({ top: 0 })
    closeCart()
    setSearchOpen(false)
    setMenuOpen(false)
  }, [pathname, closeCart])

  return (
    <>
      <a href="#main" className="sr-only">Aller au contenu</a>
      <ScrollProgress />
      <AnnounceBar />
      <Header onSearch={() => setSearchOpen(true)} />
      <main id="main" className="page-enter" key={pathname}>
        <Outlet />
      </main>
      <Footer />
      <TabBar onSearch={() => setSearchOpen(true)} onMenu={() => setMenuOpen(true)} />
      <CartDrawer />
      <SearchSheet open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
      {toast && (
        <div className="toast" role="status" key={toast.id}>
          <span className="toast-text">{toast.text}</span>
          <button onClick={() => { dismissToast(); if (window.matchMedia('(min-width: 900px)').matches) openCart(); else nav('/panier') }}>Voir</button>
        </div>
      )}
    </>
  )
}
