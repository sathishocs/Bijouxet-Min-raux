import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { ProductList, Store } from '../lib/api'
import { useMeta } from '../lib/meta'
import { formatPrice, isUniquePiece, useTitle } from '../lib/format'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { CountUp, SplitWords } from '../components/Motion'
import { Newsletter } from '../components/Newsletter'
import { PromoBanners } from '../components/PromoBanners'
import { StoreCard } from '../components/StoreCard'
import { ProductCard, ProductGridSkeleton } from '../components/ProductCard'
import { ProductImage } from '../components/ProductImage'
import { Reveal } from '../components/Reveal'

const USPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'sparkles', title: 'Montés en atelier', text: 'Bracelets et colliers faits près de Lyon' },
  { icon: 'truck', title: 'Colissimo suivi', text: 'Expédié sous 48-72 h' },
  { icon: 'store', title: 'Retrait gratuit', text: 'Lyon, Brignais ou Vienne' },
  { icon: 'refresh', title: 'Réglage offert', text: 'Taille & réparation, garantie 1 an' },
]

const INTENTS = [
  { label: 'Apaisement', q: 'Apaisement', color: '#9b6fd1' },
  { label: 'Protection', q: 'Protection', color: '#3a3744' },
  { label: 'Confiance', q: 'Confiance', color: '#c8923a' },
  { label: 'Amour de soi', q: 'Amour', color: '#f0aac0' },
  { label: 'Énergie', q: 'Énergie', color: '#e8b53f' },
  { label: 'Chance', q: 'Chance', color: '#4f9d6b' },
  { label: 'Clarté', q: 'Clarté', color: '#7da4d6' },
  { label: 'Ancrage', q: 'Ancrage', color: '#b5443a' },
]

export default function Home() {
  useTitle()
  const { categories, stones } = useMeta()
  const marqueeStones = (stones.length ? stones.map((x) => x.stone) : ['Améthyste', 'Labradorite', 'Lapis-lazuli', 'Quartz rose', 'Turquoise', 'Charoite', 'Citrine', 'Obsidienne']).concat(['Œil de tigre'].filter((x) => !stones.some((y) => y.stone === x)))
  // Home only showcases products that have a real photo, so the page always looks premium.
  const featured = useApi<ProductList>('/products?featured=1&hasImage=1&limit=8&inStock=1')
  const fresh = useApi<ProductList>('/products?isNew=1&hasImage=1&limit=4&sort=new')
  const { data: stores } = useApi<Store[]>('/stores')

  const hero = featured.data?.items ?? []
  // don't repeat on the page what is already shown under « coups de cœur »
  const freshOnly = (fresh.data?.items ?? []).filter((p) => !hero.some((h) => h.id === p.id))
  // hero image: a ring (clean photo, brand-coloured stone, no watermark)
  const big = hero.find((p) => p.ref === 'MC-R7') ?? hero.find((p) => p.category.slug === 'bagues-reglables') ?? hero[0]
  const small = hero.find((p) => p.id !== big?.id && p.stone === 'Améthyste') ?? hero.find((p) => p.id !== big?.id)

  return (
    <>
      <section className="hero">
        <div className="aurora" aria-hidden="true"><i className="a1" /><i className="a2" /><i className="a3" /></div>
        <div className="hero-spot" aria-hidden="true" />
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">Lyon · Brignais · Vienne</div>
            <h1 aria-label="Votre oasis énergétique au cœur de Lyon"><SplitWords words={['Votre', { em: 'oasis' }, 'énergétique', 'au', 'cœur', 'de', 'Lyon']} /></h1>
            <p className="hero-lead">
              Bracelets, bagues, pendentifs et pièces uniques en pierres naturelles, choisis auprès d’une centaine de fournisseurs et montés dans nos ateliers.
            </p>
            <div className="hero-cta">
              <Link to="/boutique" className="btn btn-primary btn-lg" data-magnetic>Découvrir la boutique</Link>
              <Link to="/magasins" className="btn btn-ghost btn-lg"><Icon name="pin" />Nos boutiques</Link>
            </div>
            <div className="hero-proof">
              <div className="stat">
                <div className="stat-ico"><Icon name="calendar" /></div>
                <CountUp to={2005} from={1995} /><small>en ligne depuis</small>
              </div>
              <div className="stat">
                <div className="stat-ico"><Icon name="store" /></div>
                <CountUp to={3} /><small>boutiques</small>
              </div>
              <div className="stat">
                <div className="stat-ico"><Icon name="shield" /></div>
                <CountUp to={1} suffix=" an" /><small>de garantie</small>
              </div>
            </div>
          </div>

          <div className="hero-art" aria-label="Sélection de pierres naturelles">
            {big ? (
              <>
                <Link to={`/produit/${big.slug}`} className="arch" aria-label={big.name}>
                  <ProductImage imageUrl={big.imageUrl} name={big.name} color={big.color} category={big.category.slug} eager />
                </Link>
                {small && (
                  <>
                    <Link to={`/produit/${small.slug}`} className="orb" aria-label={small.name}>
                      <ProductImage imageUrl={small.imageUrl} name={small.name} color={small.color} category={small.category.slug} eager />
                    </Link>
                    <Link to={`/produit/${small.slug}`} className="orb-label">
                      <b>{small.name}</b><span>{formatPrice(small.priceCents)}</span>
                    </Link>
                  </>
                )}
                <Link to={`/produit/${big.slug}`} className="hero-note">
                  <Icon name="sparkles" />
                  <div><small>{isUniquePiece(big) ? 'Pièce unique · choisie à la main' : 'Coup de cœur de la boutique'}</small><b>{big.name}</b><span>{formatPrice(big.priceCents)} · Voir →</span></div>
                </Link>
              </>
            ) : (
              <div className="arch skeleton" />
            )}
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: 8 }}>
        <Reveal className="usp-strip">
          {USPS.map((u) => (
            <div className="usp" key={u.title}>
              <Icon name={u.icon} />
              <div><b>{u.title}</b><span>{u.text}</span></div>
            </div>
          ))}
        </Reveal>
      </div>

      <PromoBanners />

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((n) => (
            <div className="marquee-item" key={n}>
              {marqueeStones.map((st) => (<span key={st} style={{ display: 'inline-flex', alignItems: 'center', gap: 30 }}>{st}<i>◆</i></span>))}
            </div>
          ))}
        </div>
      </div>

      <div className="ribbon" aria-hidden="true">
        <div className="ribbon-track">
          {[0, 1].map((n) => <img key={n} src="/img/site/strip.jpg" alt="" loading="lazy" decoding="async" />)}
        </div>
      </div>

      <section className="section container" aria-labelledby="cats-title">
        <Reveal className="section-head">
          <div><div className="eyebrow">Explorer</div><h2 id="cats-title">Nos univers</h2></div>
        </Reveal>
        <div className="cat-grid">
          {categories.length === 0
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '4/5' }} />)
            : categories.map((c, i) => (
                <Reveal key={c.slug} delay={(i % 4) * 90}>
                  <Link to={`/boutique?categorie=${c.slug}`} className="cat-tile" data-tilt>
                    <ProductImage imageUrl={c.imageUrl} name={c.name} color={c.color} category={c.slug} />
                    <span className="cat-go"><Icon name="right" /></span>
                    <div className="cat-meta">
                      <b>{c.name}</b>
                      <span>{c.count} article{c.count > 1 ? 's' : ''}</span>
                    </div>
                  </Link>
                </Reveal>
              ))}
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 8 }} aria-labelledby="fav-title">
        <Reveal className="section-head">
          <div><div className="eyebrow">Nos coups de cœur</div><h2 id="fav-title">Découvrez notre boutique en ligne</h2></div>
          <p>Possibilité de retirer votre commande en magasin · Pensez à payer en <b>4X sans frais</b> avec <b>PayPal</b></p>
          <Link to="/boutique?tri=featured" className="link-more">Voir toute la boutique →</Link>
        </Reveal>
        {featured.loading && !featured.data ? <ProductGridSkeleton n={4} /> : (
          <div className="scroller">
            {featured.data?.items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </section>

      <section className="section container" style={{ paddingTop: 8 }} aria-labelledby="intent-title">
        <Reveal className="section-head">
          <div><div className="eyebrow">Lithothérapie</div><h2 id="intent-title">Que recherchez-vous ?</h2></div>
          <p>Choisissez une pierre selon l’intention qui vous parle.</p>
        </Reveal>
        <div className="props-grid">
          {INTENTS.map((i, n) => (
            <Reveal key={i.label} delay={(n % 4) * 70}>
              <Link to={`/boutique?q=${encodeURIComponent(i.q)}`} className="prop-tile">
                <span className="prop-dot" style={{ background: `radial-gradient(circle at 30% 28%, #fff8, ${i.color} 55%)` }} />
                {i.label}
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 8 }}>
        <Reveal className="story">
          <div className="story-copy">
            <div className="eyebrow">Minéral Création</div>
            <h2>Lithothérapie, minéraux, bijoux en pierres naturelles</h2>
            <h3 className="story-sub">Des professionnels à votre écoute passionnés de lithothérapie</h3>
            <p>bijouxetmineraux.com est la boutique en ligne de <b>Minéral Création</b> marque déposée. Depuis 2005, nous sélectionnons avec soin nos pierres et minéraux, bijoux en pierres naturelles véritables de qualités extra.</p>
            <Link to="/decouvrir" className="btn btn-primary" data-magnetic>Nous découvrir</Link>
            <p style={{ marginTop: 18 }}><b>Minéral Création</b> est bien plus qu’une simple boutique de minéraux. C’est un véritable oasis énergétique pour tous les passionnés de pierres fines, de lithothérapie et de bien-être. Adresse incontournable pour ceux qui cherchent à s’immerger dans un univers minéral et à découvrir les bienfaits des pierres naturelles.</p>
          </div>
          <div className="story-points">
            {([
              { icon: 'sparkles', t: 'Sélection rigoureuse', d: 'Environ 100 fournisseurs, pierres brutes ou polies.' },
              { icon: 'refresh', t: 'Réglage & réparation', d: 'Taille de bracelet offerte, réparation gratuite, garantie 1 an.' },
              { icon: 'store', t: 'Conseil en boutique', d: 'Lyon, Brignais, Vienne : venez toucher les pierres.' },
              { icon: 'shield', t: 'Paiement sécurisé', d: 'Carte bancaire, Apple Pay, Google Pay, PayPal.' },
            ] as { icon: IconName; t: string; d: string }[]).map((s) => (
              <div className="story-point" key={s.t}>
                <Icon name={s.icon} />
                <div><b>{s.t}</b><span>{s.d}</span></div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {freshOnly.length > 0 && (
        <section className="section container" style={{ paddingTop: 8 }} aria-labelledby="new-title">
          <Reveal className="section-head">
            <div><div className="eyebrow">Fraîchement arrivé</div><h2 id="new-title">Nouveautés</h2></div>
            <Link to="/boutique?tri=new" className="link-more">Toutes les nouveautés →</Link>
          </Reveal>
          <div className="grid-products">
            {freshOnly.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}

      <section className="section container" style={{ paddingTop: 8 }} aria-labelledby="stores-title">
        <Reveal className="section-head">
          <div><div className="eyebrow">Venez nous voir</div><h2 id="stores-title">Nos boutiques</h2></div>
          <p>Touchez les pierres, faites-vous conseiller et repartez avec votre bijou réglé à votre taille.</p>
        </Reveal>
        <div className="store-grid">
          {(stores ?? []).map((st, i) => <StoreCard key={st.id} store={st} index={i} />)}
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 8 }}>
        <Reveal><Newsletter /></Reveal>
      </section>
    </>
  )
}
