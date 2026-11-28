# Questions à poser au client (à traiter plus tard)

Priorité actuelle : **design + toutes les pages du site actuel** (pour la démo au client).
Les points ci-dessous sont mis de côté volontairement.

## Paiement (plus tard)
- [ ] Compte Stripe du client + moyens de paiement à activer (carte, Apple/Google Pay, PayPal)
- [ ] Paiement en 4X sans frais (PayPal Pay Later / Klarna / Alma) : réellement disponible ? sinon retirer la mention sur l'accueil
- [ ] Virement / chèque (ancien CGV : chèque jusqu'à 110 € TTC) : conserver ?
- [ ] Paiement en magasin pour le retrait : OK ?

## Livraison (plus tard)
- [ ] Tarifs réels Colissimo (l'ancien site facture au poids) — nous avons mis 4,90 € France / 9,90 € Europe (hypothèse)
- [ ] Seuil de livraison offerte (hypothèse 60 € / 150 €). Ancienne promo : offerte dès 10 € avec le code LIVOFFERT
- [ ] Pays livrés (ancien CGV : France, DOM, Europe, Suisse, Belgique ; autres sur devis)
- [ ] Délai d'expédition 48-72 h : confirmé ?

## Autres
- [ ] URLs réelles Facebook / Instagram (ancien site : liens vers la racine seulement)
- [ ] E-mail de contact réel (ancien footer : mail@example.com)
- [ ] Textes légaux (CGV de 2008 : délai de rétractation 10 j → 14 j légal, TVA, médiateur de la consommation)
- [ ] Version anglaise souhaitée ? (l'ancien site avait un widget de traduction)
- [ ] Interface admin pour codes promo / bandeaux ; « mot de passe oublié » (envoi d'e-mails)
- [ ] Vraies photos catégories + photos produits d'origine (sans filigrane)
- [ ] Catalogue complet (export de l'ancienne boutique)

## Contenu repris de l'ancien site (à valider avec le client)
- [ ] Page « Nos magasins » : phrase d'origine « Puis en ......, la famille s'est agrandie avec Vienne » (année manquante) → quelle année d'ouverture pour Vienne ?
- [ ] Années d'ouverture Brignais : 2005 / 2006 selon les pages de l'ancien site → laquelle garder ?
- [ ] Pages Livraison / Paiement / CGV reprises mot pour mot : elles parlent de Paybox (Crédit Agricole), chèque (70 € sur la page Paiement, 110 € dans les CGV), délai de rétractation 10 jours, CGV « à compter du 01 janvier 2008 » → à mettre à jour avec le client quand on traitera paiement / livraison.
- [ ] Horaires des magasins repris de l'ancien site (Brignais, Vienne, Lyon) : toujours valables ? (jours fériés / vacances ?)
- [ ] Fautes d'orthographe corrigées dans « Nous découvrir » et « Nos magasins » (ex. « dès premiers » → « des premiers ») : OK pour le client ?
- [ ] Numéro de TVA utilisé : FR5451311439700021 (repris de leurs CGV) — à vérifier.

## Catalogue (priorité haute — vu dans le sitemap de l'ancien site)
- [ ] **Export Ecwid (CSV)** de la boutique : l'ancien sitemap liste **1 725 produits et 209 catégories** (ex. une catégorie par pierre : Améthyste, Labradorite…, « Bracelet X », « X bague réglable », « X pendentifs », galets A–H / I–P / Q–Z). Notre site n'a que 36 produits de démonstration et 8 catégories principales.
- [ ] Qui est la boutique réelle derrière le téléphone 04 78 59 76 36 (champ `telephone` du JSON-LD de l'ancien site) ? Brignais = 04 78 05 14 47 ou 04 78 59 76 36 ?
- [ ] Page `/a-propos-de-nous/` de l'ancien site = page modèle IONOS (« Puur », clinique) : on la redirige vers « Nous découvrir ». OK ?
- [ ] Instagram : aucun compte trouvé (Facebook trouvé : facebook.com/mineralcreation69).
