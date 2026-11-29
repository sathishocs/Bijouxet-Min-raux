import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AuthProvider } from './lib/auth'
import { CartProvider } from './lib/cart'
import { MetaProvider } from './lib/meta'
import About from './pages/About'
import Account from './pages/Account'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import Contact from './pages/Contact'
import Home from './pages/Home'
import Legal from './pages/Legal'
import NotFound from './pages/NotFound'
import Product from './pages/Product'
import Shop from './pages/Shop'
import StoreDetail from './pages/StoreDetail'
import Stores from './pages/Stores'

const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <BrowserRouter>
      <MetaProvider>
        <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="boutique" element={<Shop />} />
              <Route path="produit/:slug" element={<Product />} />
              <Route path="panier" element={<Cart />} />
              <Route path="commande" element={<Checkout />} />
              <Route path="commande/confirmation" element={<Confirmation />} />
              <Route path="compte" element={<Account />} />
              <Route path="magasins" element={<Stores />} />
              <Route path="magasins/:slug" element={<StoreDetail />} />
              <Route path="decouvrir" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="livraison" element={<Legal kind="livraison" />} />
              <Route path="paiement" element={<Legal kind="paiement" />} />
              <Route path="cgv" element={<Legal kind="cgv" />} />
              <Route path="confidentialite" element={<Legal kind="confidentialite" />} />
              <Route path="accueil" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </CartProvider>
        </AuthProvider>
      </MetaProvider>
    </BrowserRouter>
  )
}
