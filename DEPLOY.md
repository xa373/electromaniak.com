# Déploiement ElectroManiak — electromaniak.com (Hostinger)

Runbook complet : **frontend Next.js sur electromaniak.com**, back-office **WordPress + WooCommerce sur wp.electromaniak.com**.

---

## A. Frontend Next.js — déploiement GitHub (méthode Hostinger recommandée)

> Le déploiement SSH direct n'est pas utilisé : la Web App Node.js de Hostinger gère automatiquement build et redéploiement à chaque `git push`.

### A.1 — De votre côté (une seule fois)

1. **Créez un dépôt GitHub privé** (ex. `electromaniak`) — vide, sans README.
2. **Créez un jeton GitHub fine-grained** :
   GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate
   - Repository access : **uniquement le dépôt `electromaniak`**
   - Permissions : **Contents → Read and write**
   - Durée : 90 jours (renouvelable)
3. Transmettez le jeton à GLM (il sert uniquement au `git push`, révocable à tout moment).
4. Dans hPanel → **Web App → Node.js** → créez l'application sur le domaine **electromaniak.com** :
   - **Connect with GitHub** → dépôt `electromaniak`, branche `main`
   - Framework : **Next.js**
   - Version Node : **20** ou **22**
   - Build : `npm run build` (copie static + public dans le standalone)
   - Démarrage : `npm start` — pousse automatiquement le schéma Prisma
     (`prisma db push`) puis lance `node .next/standalone/server.js`.
     La base SQLite et ses tables sont donc créées au premier démarrage,
     sans intervention manuelle.

### A.2 — Variables d'environnement (hPanel → Web App → Variables)

```
NODE_ENV=production
DATABASE_URL=file:/home/u218806282/domains/electromaniak.com/data/em.db
NEXT_PUBLIC_SITE_URL=https://electromaniak.com
```

> La base SQLite vit **hors** de `hbuilds` (dossier `data/`) pour survivre aux redéploiements — l'application crée le dossier automatiquement.

> **DATABASE_URL — à recopier EXACTEMENT** : la valeur doit rester dans
> votre dossier d'application. Une valeur tronquée type `file:///data/em.db`
> (racine du serveur) est non inscriptible sur Hostinger → « Impossible
> d'enregistrer la commande ». Filet de sécurité intégré : si le dossier
> configuré n'est pas inscriptible, l'application replie automatiquement
> sur `<dossier app>/data/em.db` et `/api/health` l'affiche
> (`database.fallback` + `database.requestedPath` + `database.path`).

Les clés WooCommerce seront ajoutées au même endroit dès leur création (voir B.4) :

```
WOOCOMMERCE_STORE_URL=https://wp.electromaniak.com
WOOCOMMERCE_CONSUMER_KEY=ck_…
WOOCOMMERCE_CONSUMER_SECRET=cs_…
```

**Paiement carte (Stripe Checkout)** — obligatoire pour que « Payer par
carte » ouvre la page Stripe (voir `public/kit/guide-stripe-woocommerce.md`,
Partie A) :

```
STRIPE_SECRET_KEY=sk_live_…   (ou sk_test_… pour le mode test)
```

> Sans cette variable, les commandes « carte » restent enregistrées mais
> aucune page de paiement ne s'ouvre (mode dégradé : lien de paiement
> envoyé manuellement). Après tout ajout/modification de variable →
> **Redeploy** du Web App.
>
> **Diagnostic à distance** : `https://electromaniak.com/api/health` —
> statut base SQLite, clé Stripe (mode test/live, appel API réel), API
> WooCommerce. Premier réflexe si « le paiement ne passe pas ».

> **Synchronisation des commandes** (intégrée depuis le 02/12) : chaque commande EM-XXXXXX validée sur electromaniak.com est enregistrée en SQLite (source de vérité) puis poussée dans WooCommerce via `POST /wp-json/wc/v3/orders` (statut « En attente », meta `em_order_number`, produits résolus par SKU = slug). Best-effort : si l'API est absente ou injoignable, la commande reste valable en local (`wooSynced: false`). Détails : `src/lib/woo.ts`.

### A.3 — Déploiement

GLM pousse le code → Hostinger clone, installe, build, démarre, redéploie à chaque push. SSL : activer **Forcer HTTPS** sur electromaniak.com.

---

## B. Back-office WooCommerce — wp.electromaniak.com

WordPress est installé. Reste à faire (assistant WooCommerce ou réglages manuels) :

| # | Étape | Où |
|---|---|---|
| B.1 | Devise **CHF**, pays **CH/FR/BE/LU**, langue **Français** | Assistant WooCommerce / Réglages |
| B.2 | Téléverser les **38 photos** du dossier `images-produits/` du kit vers `wp-content/uploads/em-import/` | hPanel → Gestionnaire de fichiers |
| B.3 | **Importer les produits** : `electromaniak-produits-woocommerce.csv` (12 produits, prix CHF exacts, sans packs — URLs images pointant vers wp.electromaniak.com) | Produits → Importer |
| B.4 | Créer la **clé API REST** (Permissions Lecture/Écriture) → transmettre Consumer Key/Secret pour les variables d'environnement (A.2) | WooCommerce → Réglages → Avancé → API REST |
| B.5 | Pages légales : CGV, Mentions légales, Confidentialité (fichiers `.txt` du kit — champs entre crochets à compléter avec vos informations réelles) | Pages |
| B.6 | Zones de livraison CH + FR/BE/LU — « Livraison à la porte — 1 à 2 semaines » | Réglages → Livraison |
| B.7 | Paiements : **Stripe** (carte Visa/Mastercard/Amex) + **Virement bancaire** (RIB) | Réglages → Paiements |
| B.8 | E-mails expéditeur `pro@electromaniak.com` ; permaliens « Titre de la publication » ; logo `logo-embleme-512.png` | Réglages / Apparence |

Kit complet : `electromaniak-kit-woocommerce.zip` (CSV + 38 photos + textes légaux + logo + guide).

---

## C. Vérification finale

1. `https://electromaniak.com` affiche la vitrine (hero, produits, panier, checkout).
2. Commande test → numéro `EM-XXXXXX` enregistré dans la base SQLite.
3. `https://wp.electromaniak.com/wp-admin` : les 12 produits sont en ligne avec photos.
4. Une fois B.4 fait et les variables ajoutées : le frontend consomme l'API WooCommerce.

---

## Notes techniques

- `output: "standalone"` — le build produit `.next/standalone/server.js` (Node ≥ 20.9).
- `postinstall` lance `prisma generate` ; `npm start` pousse le schéma SQLite
  (`prisma db push --skip-generate`) avant de démarrer le serveur.
- **Auto-réparation base** (depuis le 09/12) : `src/instrumentation.ts` crée
  la table `Order` au démarrage du serveur si absente (DDL idempotent) — le
  site fonctionne même si la Web App démarre sans `prisma db push`
  (`node .next/standalone/server.js` direct). Aucune perte de données.
- `outputFileTracingIncludes` copie le moteur et le schéma Prisma dans le
  bundle standalone (garde-fou Hostinger).
- Build de production **validé** : compilation 12 s, pages statiques 6/6, commande
  test POST /api/orders persistée avec succès (numéro `EM-XXXXXX`).
- Aucun secret dans le dépôt : `.env` ignoré, tout passe par les variables d'environnement Hostinger.
- Clé publique SSH (référence, accès console) :
  `ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIJV/LedzMGOMoKQiRNZcokpb9DcgmljYCwL+V2uN7VPY glm-deploy@electromaniak.com`
