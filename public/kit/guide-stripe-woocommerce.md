# Guide Stripe — Passerelle de paiement WooCommerce

ElectroManiak — wp.electromaniak.com

> Deux moyens de paiement, et uniquement deux :
> 1. **Carte bancaire via Stripe** (extension officielle « WooCommerce Stripe Payment Gateway »)
> 2. **Virement bancaire (RIB)** — méthode « Virement bancaire direct » incluse dans WooCommerce
>
> Tous les autres moyens de paiement (chèque, paiement à la livraison, PayPal, etc.) restent désactivés.

---

## Étape 1 — Installer l'extension Stripe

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
   - La clé secrète ne quitte JAMAIS l'admin WordPress ni Stripe — jamais dans un code source, jamais dans un e-mail, jamais ici.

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
Marchand → WooCommerce → Commandes → ouvre EM-XXXXXX
                    │
        Carte    ──► lien « Payer cette commande » envoyé au client
                     (WhatsApp / e-mail) → Stripe encaisse → statut OK
        Virement ──► client déjà informé du RIB → confirmation à réception
```

## Sécurité — règles d'or

- Clés Stripe **live** : uniquement dans l'admin WordPress et le dashboard Stripe.
- Clés WooCommerce REST (`ck_…`/`cs_…`) : uniquement en **variables d'environnement Hostinger** (jamais dans le code ni dans un commit).
- Aucune donnée de carte ne transite jamais par electromaniak.com : Stripe encaisse directement.
