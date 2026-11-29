# BijouxetMinéraux — nouvelle boutique en ligne (Minéral Création)

Remplace l'ancien site IONOS de **bijouxetmineraux.com** (Lyon · Brignais · Vienne).
React + TypeScript (Vite) · Node.js + Express + TypeScript · PostgreSQL · Stripe Checkout.

## Démarrer en local

```bash
npm install
npm run db:up        # PostgreSQL (Docker, port 5440)
npm run db:setup     # schéma + données de démo
npm run dev          # site: http://localhost:5173 · API: http://localhost:4000
```

Sans clé Stripe, le paiement par carte fonctionne en **mode démo** (la commande est marquée payée instantanément).
Admin : http://localhost:5173/admin — compte créé au démarrage depuis `ADMIN_EMAIL` / `ADMIN_PASSWORD` (`server/.env`).

## Déployer sur GitHub Codespaces (une seule commande)

Dans un Codespace de ce dépôt :

```bash
bash scripts/deploy-codespaces.sh
```

Le script installe Node / PostgreSQL si besoin, construit le site, charge les données de démo, démarre le serveur et affiche l'URL publique + le jeton admin.
`bash scripts/deploy-codespaces.sh stop` arrête le site, `... logs` affiche les journaux. Un Codespace s'arrête après inactivité : relancer la commande ci-dessus.

## Structure

```
client/   React + TSX, CSS pur (thème clair violet), mobile-first
          < 900 px : barre d'onglets type application · ≥ 900 px : site classique
server/   API Express : catalogue, commandes, Stripe, admin, redirections 301 de l'ancien site
  sql/schema.sql   schéma PostgreSQL        src/seed.ts   catalogue de démo
```

## Paiement réel (Stripe)

1. Créer un compte Stripe, activer carte, Apple Pay / Google Pay, PayPal, (Klarna/Alma pour le paiement en plusieurs fois) dans *Paramètres → Moyens de paiement*.
2. `server/.env` : `STRIPE_SECRET_KEY=sk_live_…`
3. Webhook : endpoint `https://VOTRE-DOMAINE/api/webhooks/stripe`, événements `checkout.session.completed`, `.async_payment_succeeded`, `.async_payment_failed`, `.expired` → `STRIPE_WEBHOOK_SECRET=whsec_…`
   (en local : `stripe listen --forward-to localhost:4000/api/webhooks/stripe`)

Le stock est **réservé à la création de la commande** (important pour les pièces uniques) et remis en vente si le paiement expire ou échoue.

## Production

```bash
npm run build && NODE_ENV=production npm start   # Express sert l'API + le site (client/dist)
```
Variables : `DATABASE_URL`, `SITE_URL` (https://www.bijouxetmineraux.com), `STRIPE_*`, `ADMIN_EMAIL` + `ADMIN_PASSWORD` (premier compte admin), `UPLOAD_DIR` (photos envoyées depuis l'admin — à placer sur un volume).
Mettre derrière HTTPS (Caddy / Nginx / plateforme PaaS). Les anciennes URLs sont redirigées en 301 (`server/src/redirects.ts`).

## Fonctionnalités de la boutique

- Catalogue, panier, paiement Stripe (carte, Apple/Google Pay, PayPal selon activation), retrait en magasin avec paiement sur place
- **Codes promo** (table `coupons`) : livraison offerte / pourcentage / montant, minimum d'achat, dates, nombre d'utilisations. Code de démo : `LIVOFFERT` (livraison offerte dès 10 €, jusqu'au 30/11/2026)
- **Bandeaux promotionnels** (table `promotions`) : affichage automatique entre `starts_at` et `ends_at`, compte à rebours, code copiable
- **Comptes clients** : inscription / connexion (scrypt + cookie de session httpOnly), historique des commandes, pré-remplissage du paiement. Commande sans compte toujours possible
- Redirections 301 depuis l'ancien site
- **Back-office** (`/admin`, connexion e-mail + mot de passe) : tableau de bord (CA, graphique 30 j, stock faible, meilleures ventes), produits (création / modification / suppression, plusieurs photos, stock et prix en ligne, actions groupées), catégories (ordre, image), commandes (filtres, détail, statuts, export CSV), codes promo, bandeaux promo, comptes clients, newsletter (export CSV), messages, équipe & mot de passe

## À faire avant la mise en ligne (voir aussi le récapitulatif)

- Remplacer les produits de démo par le vrai catalogue + photos (import CSV ou saisie admin).
- Valider avec le client : tarifs de livraison (`server/src/config.ts`), textes légaux (`client/src/pages/Legal.tsx`), médiateur de la consommation, réseaux sociaux (`client/src/lib/site.ts`).
- « Mot de passe oublié » côté client (nécessite l'envoi d'e-mails).
- Réseaux sociaux : renseigner `facebook` / `instagram` dans `client/src/lib/site.ts` (les liens de l'ancien site pointaient vers la racine de facebook.com / instagram.com).
- Vérifier le paiement en 4X (PayPal Pay Later / Klarna / Alma) dans le tableau de bord Stripe avant d'afficher la mention.
- E-mails transactionnels (confirmation de commande) : brancher Resend/SMTP.
