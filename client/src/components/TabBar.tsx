import { NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { Icon } from './Icon'

interface Props {
  onSearch: () => void
  onMenu: () => void
}

/** Bottom navigation shown below 900px — gives phones and tablets an app-like feel. */
export function TabBar({ onSearch, onMenu }: Props) {
  const { count, openCart, drawerOpen } = useCart()
  const { pathname } = useLocation()
  const onShop = pathname.startsWith('/boutique') || pathname.startsWith('/produit')

  return (
    <nav className="tabbar" aria-label="Navigation mobile">
      <NavLink to="/" end className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
        <Icon name="home" />Accueil
      </NavLink>
      <NavLink to="/boutique" className={() => `tab${onShop ? ' active' : ''}`}>
        <Icon name="gem" />Boutique
      </NavLink>
      <button className="tab" onClick={onSearch}>
        <Icon name="search" />Recherche
      </button>
      <button className={`tab${drawerOpen ? ' active' : ''}`} data-cart-target onClick={openCart}>
        <Icon name="bag" />Panier
        {count > 0 && <span className="tab-badge">{count}</span>}
      </button>
      <button className="tab" onClick={onMenu}>
        <Icon name="menu" />Plus
      </button>
    </nav>
  )
}
