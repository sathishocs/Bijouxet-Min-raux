import { Link } from 'react-router-dom'
import { useApi } from '../lib/api'
import type { Store } from '../lib/api'
import { useTitle } from '../lib/format'
import { SITE } from '../lib/site'
import { ContactForm } from '../components/ContactForm'
import { Icon } from '../components/Icon'
import { Reveal } from '../components/Reveal'

// Texts: the client's "Nous contacter" page.
export default function Contact() {
  useTitle('Nous contacter')
  const { data: stores } = useApi<Store[]>('/stores')
  return (
    <div className="container">
      <div className="page-hero">
        <div className="eyebrow">Vous avez 2 possibilités !</div>
        <h1>Vous cherchez à nous joindre !</h1>
      </div>

      <div className="contact-choices">
        <Reveal className="panel choice">
          <span className="choice-n">1</span>
          <h2>Notre boutique en ligne</h2>
          <p className="muted">Vous souhaitez des renseignements liés à notre boutique en ligne www.bijouxetmineraux.com : commandes passées, produits en stock, livraison de votre commande et autres demandes.</p>
          <h3 className="choice-sub">Vous souhaitez joindre notre service client internet de bijouxetmineraux.com</h3>
          <div className="info-card"><Icon name="phone" /><div><b>Par téléphone ou SMS</b><span>Mardi au samedi, de 10h à 12h et de 14h à 18h<br /><a href={SITE.phoneOnlineHref}><b>{SITE.phoneOnline}</b></a></span></div></div>
          <div className="info-card"><Icon name="mail" /><div><b>Par mail</b><span>Lundi au dimanche<br /><a href={`mailto:${SITE.email}`}><b>{SITE.email}</b></a></span></div></div>
          <p className="muted" style={{ marginBottom: 0 }}>Notre service commande et notre service SAV vous accompagnent dans vos interrogations, des vertus des minéraux jusqu’à la finalisation de votre commande. Nous vous aidons à passer vos commandes. Nous sommes là pour vous guider de l’enregistrement de votre compte sur notre boutique en ligne jusqu’à la réception de vos produits.</p>
        </Reveal>

        <Reveal className="panel choice" delay={90}>
          <span className="choice-n">2</span>
          <h2>Nos magasins Minéral Création</h2>
          <p className="muted">Vous souhaitez des renseignements liés à nos magasins physiques Minéral Création : Brignais, Lyon, Vienne, pour les horaires d’ouverture, la disponibilité de produits et autres questions.</p>
          <h3 className="choice-sub">Vous souhaitez joindre nos magasins Brignais, Lyon, Vienne</h3>
          <p className="muted" style={{ margin: 0 }}>Informations sur nos horaires d’ouverture, la disponibilité d’un produit (une pierre spécifique, bijoux pierres naturelles, statues, encens, ondes de forme, pendules et autres produits) ou les promotions en cours dans les magasins : vous devez contacter le magasin concerné.</p>
          {(stores ?? []).map((s) => (
            <Link key={s.id} to={`/magasins/${s.slug}`} className="info-card">
              <Icon name="store" />
              <div><b>Minéral Création {s.city}</b><span>Tel : {s.phone}<br />{s.address}, {s.postalCode} {s.city}</span></div>
            </Link>
          ))}
        </Reveal>
      </div>

      <section style={{ maxWidth: 760, paddingBlock: '8px 48px' }}>
        <ContactForm subject="Boutique en ligne" title="Nous écrire" idPrefix="ct" />
      </section>
    </div>
  )
}
