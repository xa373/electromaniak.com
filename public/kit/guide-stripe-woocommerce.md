# Guide Stripe — Electromaniak

ElectroManiak — electromaniak.com + wp.electromaniak.com

> Deux moyens de paiement, et uniquement deux :
> 1. **Carte bancaire via Stripe**
>    - **A. Paiement immédiat sur le site** : Stripe Checkout — le client est
>      redirigé vers la page hébergée par Stripe dès la validation de la
>      commande (page pay.stripe.com, aucune donnée carte sur le site).
>    - **B. Lien de paiement WooCommerce** : envoyé depuis le back-office
>      (secours si A n'est pas encore configuré, ou relance client).
> 2. **Virement bancaire (RIB)** — méthode « Virement bancaire direct » incluse dans WooCommerce
>
> Tous les autres moyens de paiement (chèque, paiement à la livraison, PayPal, etc.) restent désactivés.

---

## Partie A — Paiement immédiat sur le site (Stripe Checkout) — À FAIRE EN PREMIER

Le site electromaniak.com redirige le client vers Stripe **seulement si la
clé secrète est présente sur le serveur**. Sans elle : la commande reste
enregistrée, mais aucune page de paiement ne s'ouvre (c'est la cause n°1
des « paiements qui ne passent pas »).

1. **Clé secrète** : Dashboard Stripe → Développeurs → Clés API → copier
   la clé secrète (`sk_test_…` en test, `sk_live_…` en production).
2. **hPanel** → Websites → Node.js Web App (electromaniak.com) →
   **Environment Variables** → ajouter :

   ```
   STRIPE_SECRET_KEY=sk_live_xxxxxxxxxxxx
   ```

3. **Redeploy** du Web App (les variables ne s'appliquent qu'au redémarrage).
4. **Vérifier** : ouvrir `https://electromaniak.com/api/health` →
   - `"stripe": { "configured": true, "apiCheck": "ok" }` → OK,
     le bouton « Payer par carte » ouvre la page Stripe.
   - `"apiCheck": "échec"` → la cause exacte est dans `detail`
     (clé invalide, compte Stripe non activé…).
5. **Conditions pour encaisser en `sk_live_`** : compte Stripe activé
   (identité + IBAN de versement validés par Stripe). Tant que le compte
   n'est pas activé, les paiements réels sont refusés par Stripe — rester
   en `sk_test_` pour les essais.
6. **Tester en mode test** : commande → redirection pay.stripe.com →
   carte `4242 4242 4242 4242`, date future, CVC `123` → retour
   automatique sur electromaniak.com → toast « Paiement confirmé ».
7. **Aucun webhook n'est requis pour A** : le site vérifie le paiement
   auprès de Stripe au retour du client (session vérifiée côté serveur).
   Les webhooks de la Partie B restent utiles pour WooCommerce.

## Étape 1 — Installer l'extension Stripe (partie B — lien de paiement WooCommerce)

1. Admin WordPress → **Extensions → Ajouter**
2. Rechercher : **WooCommerce Stripe Payment Gateway** (éditeur : WooCommerce / Stripe — slug `woocommerce-gateway-stripe`)
3. **Installer** puis **Activer**
4. Si WooCommerce propose un assistant de configuration, fermer-le : ce guide couvre tout.

## Étape 2 — Compte Stripe

1. Créer un compte sur [dashboard.stripe.com/register](https://dashboard.stripe.com/register)
   — pays : **Suisse**, type d'activité : e-commerce / vente en ligne.
2. Compléter l'activation du compte (identité, IBAN de versement, activités).
   Tant que le compte n'est pas vérifié, rester en **mode Test**.
3. Dashboard Stripe → **Développeurs → Clés API** :
   - **Clé publiable** : `pk_live_…` (ou `pk_test_…` en test)
   - **Clé secrète** : `sk_live_…` (ou `sk_test_…` en test)
   - La clé secrète va dans **deux endroits uniquement** : les variables
     d'environnement Hostinger (Partie A, site) et l'admin WordPress
     (Partie B, plugin) — jamais dans un code source, jamais dans un e-mail.

## Étape 3 — Configurer la passerelle dans WooCommerce

1. **WooCommerce → Réglages → Paiements**
2. Ligne « **Stripe** » → **Gérer**
3. Onglet **Réglages** :
   - ✅ Activer le paiement Stripe
   - Nom affiché : `Carte bancaire` — Description : `Paiement sécurisé par carte (Visa, Mastercard).`
   - Laisser « Liens de paiement » actif (utile pour envoyer un lien de paiement au client — recommandé ici).
4. Onglet **API** (ou « Connect » selon la version) :
   - Coller la **clé publiable** et la **clé secrète** (mode test d'abord)
   - Enregistrer. Si le plugin propose une connexion OAuth directe (« Connect to Stripe »), l'utiliser : elle crée les webhooks automatiquement.
5. **Webhooks** (Dashboard Stripe → Développeurs → Webhooks) :
   - Endpoint : `https://wp.electromaniak.com/?wc-api=wc_stripe`
   - Événements : `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.succeeded`, `charge.refunded`, `source.canceled`
   - Copier le **secret de signature** (`whsec_…`) dans le réglage « Webhook secret » du plugin, puis Enregistrer.

## Étape 4 — Virement bancaire (RIB)

1. **WooCommerce → Réglages → Paiements** → ligne « **Virement bancaire direct** » → **Gérer**
2. ✅ Activer
3. Titre : `Virement bancaire` — Description : `Virement sur notre compte bancaire. La commande est préparée à réception des fonds.`
4. Section **Détails du compte** : Titulaire du compte, Banque, **IBAN**, **BIC/Swift**
5. **Instructions pour le client** : rappeler de mettre le numéro de commande (EM-XXXXXX) en référence du virement.
6. Enregistrer.

## Étape 5 — Désactiver tout le reste

Dans **WooCommerce → Réglages → Paiements**, basculer **hors** (toggle à droite) :
- ❌ Paiement à la livraison
- ❌ Paiement par chèque
- ❌ Toute autre passerelle installée

Résultat final : **Stripe (Carte bancaire)** + **Virement bancaire direct** — rien d'autre.

## Étape 6 — Tester

1. En **mode Test** :
   - Passer une commande depuis electromaniak.com (mode « Carte »)
   - Elle arrive dans **WooCommerce → Commandes** avec le meta `em_order_number` (EM-XXXXXX)
   - Ouvrir la commande → copier le **lien « Payer cette commande »** (page de paiement client) → la payer avec la carte de test : `4242 4242 4242 4242` — CVC `123` — expiration future
   - La commande passe en **En traitement** automatiquement (webhook)
2. Virement : la commande reste **En attente** — marquer « En traitement » à réception des fonds.
3. Quand tout fonctionne : dans le plugin Stripe, remplacer les clés `pk_test/sk_test` par `pk_live/sk_live` (+ secret webhook live).

## Flux opérationnel (côté marchand)

```
Client commande sur electromaniak.com
        │  (POST /api/orders)
        ├──► Base SQLite locale — n° EM-XXXXXX (source de vérité)
        └──► WooCommerce : commande « En attente » (meta em_order_number)
                │
Carte (clé configurée) ──► redirection Stripe Checkout immédiate
                │           → paiement → retour site → statut « payée »
                │           → webhook Stripe → WooCommerce « En traitement »
Carte (mode dégradé) ──► marchand envoie le lien « Payer cette commande »
                │           (WhatsApp / e-mail) → Stripe encaisse → statut OK
Virement ──► client déjà informé du RIB → confirmation à réception
```

**Diagnostic rapide** : `https://electromaniak.com/api/health` —
- `stripe.configured: false` → ajouter `STRIPE_SECRET_KEY` dans hPanel + Redeploy
- `stripe.apiCheck: "échec"` → lire `detail` (clé invalide / compte non activé)
- `stripe.apiCheck: "ok", mode: "live"` → paiements carte réels opérationnels

## Sécurité — règles d'or

- Clés Stripe **live** : uniquement dans les variables d'environnement Hostinger (site), l'admin WordPress (plugin) et le dashboard Stripe.
- Clés WooCommerce REST (`ck_…`/`cs_…`) : uniquement en **variables d'environnement Hostinger** (jamais dans le code ni dans un commit).
- Aucune donnée de carte ne transite jamais par electromaniak.com : Stripe encaisse directement.
