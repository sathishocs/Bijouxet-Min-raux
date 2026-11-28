import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Store } from '../lib/api'
import { useTitle } from '../lib/format'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'
import { StoreCard } from '../components/StoreCard'

// Texts: the client's "Nous découvrir" page (obvious typos corrected).
const OFFER: { lead: string; text: string }[] = [
  { lead: 'Le choix est vaste', text: 'avec des bijoux en pierres naturelles (pierres percées, donuts, bracelets), bijoux argent pierres fines, pendules, encens, bols chantants, statues…' },
  { lead: 'Des bijoux uniques', text: 'Nous créons nos bijoux argent pierres fines après la sélection de nos gemmes. Nous fabriquons nos bracelets et colliers pierres naturelles dans nos magasins.' },
  { lead: 'Des produits liés à la lithothérapie et à l’énergétique', text: 'pendules, encens, livres, huiles et sprays auriques…' },
  { lead: 'Une ambiance zen et chaleureuse', text: 'Nos équipes de conseillers sont formées dans notre centre de formation au monde vibratoire et des énergies. Nous vous accueillons dans un environnement calme, convivial, bienveillant pour répondre à vos besoins en minéraux et adapter avec précision les pierres selon vos demandes.' },
]
const SERVICES = [
  'un SAV de ses produits, en particulier les bracelets, par la réparation gratuite',
  'une mise à la taille gratuite de vos bracelets',
  'le suivi de vos demandes particulières en pierres, bijoux et décoration',
  'un accompagnement en énergétique dans le but d’améliorer votre bien-être…',
]

export default function About() {
  useTitle('Nous découvrir')
  const { data: stores } = useApi<Store[]>('/stores')
  return (
    <div className="container">
      <div className="page-hero">
        <div className="eyebrow">Des professionnels investis et passionnés depuis 2005</div>
        <h1>Minéral Création est né de deux passionnés de minéraux, d’énergie et de lithothérapie</h1>
      </div>

      <section className="two-col" style={{ paddingBlock: '28px 8px', alignItems: 'start' }}>
        <div className="prose">
          <p>bijouxetmineraux.com est la boutique en ligne de <b>Minéral Création</b>. Depuis 2005, nous vous proposons un grand choix de minéraux et bijoux en pierres véritables de qualité extra, sélectionnés tout au long de l’année avec nos fidèles fournisseurs.</p>
          <p>Minéral Création est une petite entreprise familiale spécialisée dans la vente au détail de minéraux bruts et polis, bijoux en pierres naturelles, de la décoration liée au monde énergétique : pendules, encens et tous objets rattachés au monde des minéraux et des pratiques de bien-être non conventionnelles comme l’énergétique, la géobiologie, la lithothérapie…</p>
          <p>Nous avons débuté en 2005 avec notre boutique en ligne bijouxetmineraux.com. Puis nous avons posé nos « cailloux » dans notre premier magasin à Brignais (69). Nous sommes deux passionnés de pierres, mais également de soins énergétiques et de médecine chinoise.</p>
          <p>Brignais est l’un des premiers magasins installés dans la région lyonnaise. Nous avons mis en avant la beauté et les vertus des minéraux associées aux bienfaits apportés par le monde minéral et énergétique. Nous avons rendu le bijou en pierres naturelles accessible à tous, alors qu’il était auparavant réservé aux collectionneurs. Au fil des années, Minéral Création a ouvert deux autres magasins : Vienne (38) et Lyon (69).</p>
          <p>Nous avons également élargi notre offre en proposant une variété de produits bruts et de bijoux finement travaillés, la décoration, les bols chantants, les statues, les encens et l’art népalais.</p>
        </div>
        <Reveal className="panel about-ethic">
          <Icon name="sparkles" />
          <h2>Une démarche engagée et éthique</h2>
          <p>Nous avons veillé à l’investissement de Minéral Création dans une démarche engagée et éthique. Nous avons référencé une centaine de fournisseurs de minéraux, de bijoux et de fabrication de produits associés, respectant l’humain, la nature et l’environnement. Nous connaissons nos fournisseurs depuis la création de Minéral Création, en établissant des relations directes et de confiance.</p>
        </Reveal>
      </section>

      <section className="section" style={{ paddingTop: 28 }}>
        <Reveal className="section-head"><div><div className="eyebrow">Notre offre</div><h2>Une large sélection de minéraux et de bijoux</h2></div><p>Articles énergétiques de décoration, articles en provenance du Népal.</p></Reveal>
        <div className="offer-grid">
          {OFFER.map((o, i) => (
            <Reveal key={o.lead} className="offer-card" delay={i * 70}>
              <span className="offer-n">{String(i + 1).padStart(2, '0')}</span>
              <h3>{o.lead}</h3>
              <p>{o.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <Reveal className="story">
          <div className="story-copy">
            <div className="eyebrow">Un voyage au cœur des minéraux</div>
            <h2>La « caverne d’Ali Baba » des minéraux</h2>
            <p>En franchissant le seuil de Minéral Création, vous entrez dans une véritable « caverne d’Ali Baba » où les minéraux du monde entier vous attendent. Que vous soyez à la recherche d’une pierre spécifique pour ses vertus thérapeutiques ou simplement d’un beau bijou en pierres naturelles, vous trouverez forcément votre bonheur.</p>
          </div>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', marginBottom: 14 }}>Les plus de Minéral Création</h3>
            <ul className="check-list">
              <li><Icon name="check" /><span><b>Le savoir-faire :</b> il est acquis en interne avec une formation continue aux produits (minéraux, symboles, encens…). Nos conseillers sont des passionnés des pratiques non conventionnelles. Ils sauront vous accompagner dans le choix de vos minéraux, avec bienveillance et générosité. Ils vous proposeront des associations de pierres donnant lieu à une réelle amélioration de votre quotidien.</span></li>
              <li><Icon name="check" /><span><b>La qualité :</b> les produits proposés sont rigoureusement sélectionnés pour leur qualité et leur authenticité. Des contrôles systématiques des minéraux sont réalisés en interne par notre équipe formée en gemmologie.</span></li>
              <li><Icon name="check" /><span><b>Les services :</b> en plus de la vente de minéraux et de bijoux, Minéral Création propose {SERVICES.join(' ; ')}</span></li>
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <Reveal className="section-head"><div><div className="eyebrow">Nos magasins</div><h2>Votre oasis énergétique</h2></div>
          <p>Minéral Création est bien plus qu’une simple boutique de minéraux. C’est un véritable havre pour tous les passionnés de pierres fines, de lithothérapie et d’énergétique. Venez découvrir nos magasins : Brignais (69), Vienne (38), Lyon (69).</p></Reveal>
        <div className="store-grid">{(stores ?? []).map((s, i) => <StoreCard key={s.id} store={s} index={i} />)}</div>
        <p style={{ textAlign: 'center', marginTop: 28 }}><Link to="/boutique" className="btn btn-primary btn-lg" data-magnetic>Découvrir la boutique en ligne</Link></p>
      </section>
    </div>
  )
}
