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
```

Les deux dernières alimentent la **synchronisation des commandes** : chaque commande EM-XXXXXX est poussée dans WooCommerce (best-effort — si les clés sont absentes, le site fonctionne quand même, commandes gardées en local).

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

1. Commande test sur electromaniak.com → confirmation **EM-XXXXXX**.
2. WooCommerce → Commandes : la commande apparaît, statut « En attente », meta `em_order_number`.
3. Lien « Payer cette commande » → paiement Stripe (test `4242…`) → statut « En traitement ».
4. Virement : RIB affiché au client, statut manuel à réception.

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
