import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Store } from '../lib/api'
import { useTitle } from '../lib/format'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'
import { StoreCard } from '../components/StoreCard'

// Texts: the client's "Nos magasins" page (obvious typos corrected).
const POINTS = [
  'Vous serez accueillis avec le sourire et votre accompagnement sera bienveillant.',
  'Nos conseillers ont tous été formés à la lithothérapie, l’énergétique, la géobiologie, à la connaissance des encens, des bols chantants, du symbolisme, des ondes de forme, à la radiesthésie…',
  'Nos conseillers vous guideront avec l’expertise Minéral Création dans les magasins et répondront au mieux à vos attentes et vos besoins. Ils adapteront au plus juste les minéraux pour un résultat maximum dans l’amélioration de votre bien-être.',
  'Nous recherchons pour vous le minéral, le bijou, le livre que vous souhaitez…',
  'Nous avons une grande capacité de stock et pouvons, pour certaines de vos occasions, vous fournir de la quantité.',
  'Nos produits transitent d’un magasin à l’autre pour vos besoins.',
  'Notre service SAV est à votre écoute : nous réglons gratuitement dans nos magasins tous les bracelets perles rondes, olives, à la taille de vos poignets ; nous assurons le SAV de nos produits à réparer, en particulier les bracelets, garantis 1 an : nous les réparons autant de fois que nécessaire.',
]

export default function Stores() {
  useTitle('Nos magasins')
  const { data: stores } = useApi<Store[]>('/stores')
  return (
    <div className="container">
      <div className="page-hero">
        <div className="eyebrow">Des professionnels passionnés, investis depuis 2005</div>
        <h1>Minéral Création : nos magasins de pierres et bijoux</h1>
        <p>bijouxetmineraux.com est la boutique en ligne de Minéral Création. Depuis 2005, nous vous proposons un grand choix de minéraux et bijoux en pierres naturelles véritables de qualité extra, sélectionnés tout au long de l’année avec nos fidèles fournisseurs. Nous vous conseillons en lithothérapie, dans le choix de vos pierres.</p>
      </div>

      <section className="prose" style={{ paddingTop: 20, maxWidth: 820 }}>
        <p>Nous avons débuté en 2005 avec notre boutique en ligne bijouxetmineraux.com. Puis nous avons posé nos « cailloux » dans notre premier magasin à Brignais (69). Nous sommes deux passionnés de pierres, mais également de soins énergétiques et de médecine chinoise.</p>
        <p>Brignais est l’un des premiers magasins installés dans la région lyonnaise. Nous avons mis en avant la beauté et les vertus des minéraux, associées aux bienfaits apportés par le monde minéral et énergétique. Nous avons rendu le bijou en pierres naturelles accessible à tous, alors qu’il était auparavant réservé aux collectionneurs.</p>
        <p>Au fil des années, Minéral Création a ouvert deux autres magasins : Vienne (38) et Lyon (69).</p>
        <p><Link to="/decouvrir" className="btn btn-ghost" style={{ textDecoration: 'none' }}>Nous découvrir<Icon name="right" /></Link></p>
      </section>

      <section className="section" style={{ paddingTop: 24 }}>
        <Reveal className="section-head"><div><div className="eyebrow">Venez nous voir</div><h2>Brignais (69), Vienne (38), Lyon (69)</h2></div></Reveal>
        <div className="store-grid">
          {!stores && [0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 380 }} />)}
          {stores?.map((s, i) => <StoreCard key={s.id} store={s} index={i} />)}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8 }}>
        <Reveal className="story">
          <div className="story-copy">
            <div className="eyebrow">Votre oasis énergétique</div>
            <h2>Plus qu’une simple boutique de minéraux</h2>
            <p>Minéral Création est bien plus qu’une simple boutique de minéraux. C’est un véritable havre pour tous les passionnés de pierres fines, de lithothérapie et d’énergétique. Une adresse incontournable pour ceux qui cherchent à s’immerger dans un univers minéral et à découvrir les bienfaits des pierres naturelles.</p>
            <p>Le magasin de <b>Brignais</b> est le premier d’une longue histoire d’amour avec les pierres et minéraux. Créé en 2006, il est le plus grand magasin de la région lyonnaise. Nous avons d’abord commencé par une gamme simple de pierres et bijoux, puis, au fil des années, nos gammes de produits se sont développées et diversifiées : minéraux bruts, polis, de collection, bijoux argent et bijoux pierres naturelles. Au fil de nos voyages à l’étranger, nous avons enrichi la diversité de produits avec l’art népalais (statues, bols chantants, tentures), les encens, la radiesthésie avec les pendules, et la décoration bien-être et énergétique (fleurs de vie, bougies…).</p>
            <p>Puis la famille s’est agrandie avec Minéral Création <b>Vienne</b>. Le magasin, situé au cœur de la ville, à proximité immédiate de la Mairie de Vienne, nous a permis de proposer nos sélections de minéraux et bijoux à notre fidèle clientèle viennoise.</p>
            <p>Par la suite, Minéral Création <b>Lyon</b> s’est ajouté à notre projet de départ. Lyon a ouvert en septembre 2022, afin de permettre à nos clients lyonnais de profiter de nos produits, de nos conseils en lithothérapie et énergétique.</p>
          </div>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', marginBottom: 14 }}>Dans nos magasins</h3>
            <ul className="check-list">{POINTS.map((p) => <li key={p}><Icon name="check" /><span>{p}</span></li>)}</ul>
          </div>
        </Reveal>
      </section>
    </div>
  )
}
