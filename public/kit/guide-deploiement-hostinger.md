# Déploiement ElectroManiak — Hostinger

Architecture à deux domaines :

| Domaine | Rôle | Tech |
|---|---|---|
| `electromaniak.com` | Vitrine + tunnel de commande (client) | Next.js 16 standalone, Node 20+, SQLite |
| `wp.electromaniak.com` | Back-office : catalogue, commandes, paiements Stripe/RIB | WordPress + WooCommerce |

Communication : **WooCommerce REST API** — les clés vont uniquement dans les variables d'environnement Hostinger.

---

## A. Front-end Next.js (electromaniak.com)

Déjà en place : repo GitHub `xa373/electromaniak.com` → Web App Node.js (Next.js, Node 20, npm).

Variables d'environnement hPanel (Website → Node.js Web App → Environment Variables) :

```
DATABASE_URL=file:/home/u218806282/domains/electromaniak.com/data/em.db
NEXT_PUBLIC_SITE_URL=https://electromaniak.com
WOOCOMMERCE_STORE_URL=https://wp.electromaniak.com
WOOCOMMERCE_CONSUMER_KEY=ck_xxxxxxxxxxxx
WOOCOMMERCE_CONSUMER_SECRET=cs_xxxxxxxxxxxx
STRIPE_SECRET_KEY=sk_live_xxxxxxxxxxxx
```

> **DATABASE_URL — à recopier EXACTEMENT (piège classique)**
> La valeur doit pointer vers un dossier de VOTRE application :
> `file:/home/u218806282/domains/electromaniak.com/data/em.db`
>
> Une valeur tronquée comme `file:///data/em.db` (dossier `/data` à la racine du serveur) est **non accessible en écriture** sur Hostinger : le site s'affiche mais **chaque commande échoue** avec « Impossible d'enregistrer la commande » / « erreur serveur ».
>
> Le site intègre un repli automatique : si le dossier configuré n'est pas inscriptible, les commandes sont quand même enregistrées dans `data/em.db` du dossier de l'application — et `/api/health` affiche le repli et la cause (`database.fallback` + `database.requestedPath`). Corrigez la valeur puis **Redeploy**.

- Les deux clés WooCommerce alimentent la **synchronisation des commandes** : chaque commande EM-XXXXXX est poussée dans WooCommerce (best-effort — si les clés sont absentes, le site fonctionne quand même, commandes gardées en local).
- **STRIPE_SECRET_KEY est OBLIGATOIRE pour le paiement carte en ligne** : sans elle, le bouton « Payer par carte » n'ouvre pas la page Stripe — la commande reste enregistrée et un lien de paiement est envoyé manuellement (mode dégradé). Depuis dashboard.stripe.com → Développeurs → Clés API : `sk_test_…` pour tester, puis `sk_live_…` après activation du compte. Après chaque ajout/modification de variable → **Redeploy** du Web App.

**Vérification à distance** : ouvrir `https://electromaniak.com/api/health` — le JSON indique si la base répond ET est inscriptible (sondage d'écriture), si la clé Stripe est acceptée (mode test/live) et si l'API WooCommerce est joignable. C'est le premier réflexe si « le paiement ne passe pas » ou « impossible d'enregistrer la commande ».

**Dépannage rapide — « Impossible d'enregistrer la commande »** :

1. Ouvrir `/api/health` → regarder `database` :
   - `status:"ok"` → la base est inscriptible, le problème est ailleurs (Stripe : voir `stripe.*`).
   - `fallback` renseigné → la `DATABASE_URL` configurée est inutilisable ; `path` montre où les commandes sont réellement enregistrées (tout fonctionne, mais corrigez la variable).
   - `status:"échec"` → lire `detail` : la cause et l'action à faire y sont écrites en français.
2. Erreur visible dans le toast : `Error code 14: Unable to open the database file` → le dossier ou le fichier de base configuré n'est pas accessible en écriture (ou créé par un autre utilisateur lors d'un build). **Redeploy** : le site replie automatiquement sur un dossier inscriptible (chaîne : chemin configuré → `data/` de l'application → `/tmp` en dernier recours) et `/api/health` affiche le repli.
3. Après toute correction de variable dans hPanel → **Redeploy**, puis re-vérifier `/api/health`.

Build : `npm run build` (webpack) — Start : `npm start` (pousse le schéma SQLite puis lance le serveur standalone).

## B. WooCommerce (wp.electromaniak.com)

1. **WordPress** installé sur le sous-domaine wp. (fait)
2. **WooCommerce** : Extensions → Ajouter → « WooCommerce » → Installer → Activer → assistant : pays **Suisse**, devise **CHF**, vendre en Suisse/France/Belgique/Luxembourg.
3. **Images** : uploader le dossier `images/` du kit dans `wp-content/uploads/` → résultat attendu : `wp-content/uploads/em-import/{slug}/{photo}.jpg` (garder la structure de dossiers — via hPanel File Manager ou FTP).
4. **Importer les produits** : Produits → Tous les produits → Importer → `csv/electromaniak-produits.csv` → colonnes mappées automatiquement → 12 produits, prix CHF exacts (6'990 / 3'690 / 2'475 / 3'420 / 2'975 / 2'189 + 6 accessoires).
5. **Clés REST API** : WooCommerce → Réglages → Avancé → API REST → Ajouter : description `ElectroManiak front`, utilisateur admin, permissions **Lecture/Écriture** → copier `ck_…` et `cs_…` → les coller dans les variables d'environnement hPanel (voir A) → **Redeploy** du Web App.
6. **Pages légales** : créer 3 pages avec le contenu de `legal/*.txt` (CGV, Mentions légales, Politique de confidentialité) ; Réglages → Confidentialité : page de politique choisie.
7. **Livraison** : Réglages → Livraison → Zone « Suisse/France/Belgique/Luxembourg » → méthode **Livraison gratuite** intitulée `Livraison à la porte — 1 à 2 semaines` (offerte dès 500 CHF — cohérent avec les CGV).
8. **Identité** : Site Title `ElectroManiak Gaming`, permaliens en « Nom de l'article », logo depuis `logo/electromaniak-logo.svg`.
9. **Paiements** → voir `guide-stripe-woocommerce.md` (Stripe + RIB, rien d'autre).

## C. Vérification bout en bout

0. **Diagnostic** : `https://electromaniak.com/api/health` → `stripe.apiCheck:"ok"` + `stripe.mode` correct + `database.status:"ok"`.
1. Commande test sur electromaniak.com → confirmation **EM-XXXXXX**.
2. Paiement carte → redirection vers la page **Stripe Checkout** (pay.stripe.com) → carte test `4242 4242 4242 4242`, date future, CVC `123` → retour automatique sur electromaniak.com → toast « Paiement confirmé ».
3. WooCommerce → Commandes : la commande apparaît, statut « En attente », meta `em_order_number`.
4. Lien « Payer cette commande » → paiement Stripe (test `4242…`) → statut « En traitement ».
5. Virement : RIB affiché au client, statut manuel à réception.

---

### Fichiers du kit

```
csv/electromaniak-produits.csv    Import produits (12, SKU = slug, prix CHF)
images/…                          51 photos → wp-content/uploads/em-import/
legal/*.txt                       CGV + mentions + confidentialité
logo/electromaniak-logo.svg
guide-deploiement-hostinger.md    Ce guide
guide-stripe-woocommerce.md       Stripe + virement (paiements)
```
