"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, CreditCard, Gift, Landmark, Loader2, Lock, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { computeLines, cartTotalCents, useCart } from "@/store/cart";
import { useUi } from "@/store/ui";
import { formatChf } from "@/lib/format";
import { cartHasVoucherEligibleItem } from "@/lib/voucher";
import { site } from "@/data/site";
import { WhatsAppGlyph } from "./Footer";

const COUNTRIES = ["Suisse", "France", "Belgique", "Luxembourg"];

type PaymentMethod = "rib" | "carte";
type CardFlow = "stripe" | "lien-manuel";

interface OrderResponse {
  ok: boolean;
  orderNumber?: string;
  checkoutUrl?: string | null;
  cardFlow?: CardFlow;
  stripeError?: string | null;
  error?: string;
  /** Message technique réel (Prisma/Stripe) renvoyé par l'API en cas d'échec. */
  detail?: string;
}

/**
 * Checkout — Dialog « Finaliser la commande » avec choix du paiement :
 *  1. Virement bancaire (RIB communiqué à la confirmation)
 *  2. Carte bancaire — redirection vers la page de paiement Stripe
 *     Checkout (hébergée par Stripe : aucune donnée de carte ne touche
 *     ce site, le formulaire de saisie carte est volontairement absent).
 * POST /api/orders → numéro EM-XXXXXX + URL Stripe → retour ?order=…
 * &session_id=… vérifié par /api/orders/verify.
 * Événement GA4 « purchase » (dataLayer GTM) uniquement sur transaction
 * réelle : virement confirmé à la création, carte au paiement vérifié.
 */
export function CheckoutDialog() {
  const open = useUi((s) => s.checkoutOpen);
  const setOpen = useUi((s) => s.setCheckoutOpen);
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);

  const [sending, setSending] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [sentMethod, setSentMethod] = useState<PaymentMethod>("carte");
  const [sentFlow, setSentFlow] = useState<CardFlow>("lien-manuel");
  const [sentStripeError, setSentStripeError] = useState<string | null>(null);
  const [sentVoucher, setSentVoucher] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("carte");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    zip: "",
    city: "",
    country: "Suisse",
    notes: "",
  });

  const computed = computeLines(lines);
  const total = cartTotalCents(computed);
  // Chèque Noël 200 CHF — bureaux & cockpits, récupérable par e-mail
  const voucherEligible = cartHasVoucherEligibleItem(computed.map((l) => l.slug));

  // Réinitialise l'état de succès à la fermeture
  useEffect(() => {
    if (!open) {
      const t = window.setTimeout(() => setOrderNumber(null), 300);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  /** Événement GA4 purchase — uniquement données réelles de la commande. */
  const pushPurchase = (num: string, cents: number, method: PaymentMethod) => {
    try {
      const w = window as unknown as { dataLayer?: unknown[] };
      w.dataLayer = w.dataLayer ?? [];
      w.dataLayer.push({
        event: "purchase",
        ecommerce: {
          transaction_id: num,
          currency: "CHF",
          value: Number((cents / 100).toFixed(2)),
          payment_method: method === "carte" ? "Carte bancaire" : "Virement bancaire",
          items: computed.map((l) => ({
            item_id: l.slug,
            item_name: l.product.name,
            item_variant: l.variantName,
            quantity: l.qty,
            price: Number((l.unitPriceCents / 100).toFixed(2)),
          })),
        },
      });
    } catch {
      /* analytics jamais bloquant */
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (computed.length === 0) {
      toast.error("Votre panier est vide.");
      return;
    }
    if (!form.name || !form.email || !form.address || !form.zip || !form.city) {
      toast.error("Merci de remplir tous les champs obligatoires.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: form.name,
            email: form.email,
            phone: form.phone,
            address: form.address,
            zip: form.zip,
            city: form.city,
            country: form.country,
            notes: form.notes,
          },
          items: computed.map((l) => ({
            slug: l.slug,
            name: l.product.name,
            variantName: l.variantName,
            qty: l.qty,
            unitPriceCents: l.unitPriceCents,
            lineTotalCents: l.lineTotalCents,
          })),
          totalCents: total,
          paymentMethod,
        }),
      });
      const data = await res
        .json()
        .then((d) => d as OrderResponse)
        .catch(() => null); // réponse non-JSON (app en cours de redémarrage…)
      if (!res.ok || !data?.ok || !data.orderNumber) {
        // Message complet : cause métier + raison technique réelle —
        // indispensable pour diagnostiquer à distance.
        const parts: string[] = [];
        if (data?.error) parts.push(data.error);
        if (data?.detail) parts.push(data.detail);
        if (parts.length === 0) {
          parts.push(`Le serveur a répondu HTTP ${res.status || "indéterminé"}`);
        }
        throw new Error(parts.join(" — "));
      }

      // Carte + Stripe configuré → redirection vers la page de paiement hébergée
      if (data.cardFlow === "stripe" && data.checkoutUrl) {
        setRedirecting(true);
        window.location.assign(data.checkoutUrl);
        return; // navigation en cours — l'état succès est géré au retour
      }

      // Sinon : commande enregistrée, encaissement différé explicite
      setSentMethod(paymentMethod);
      setSentFlow(data.cardFlow ?? "lien-manuel");
      setSentStripeError(data.stripeError ?? null);
      setSentVoucher(voucherEligible);
      setOrderNumber(data.orderNumber);
      clear();
      if (paymentMethod === "rib") {
        pushPurchase(data.orderNumber, total, "rib");
      }
      toast.success("Commande enregistrée !");
    } catch (err) {
      toast.error("Impossible d'enregistrer la commande", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSending(false);
    }
  };

  const whatsappMsg = orderNumber
    ? `https://wa.me/${site.whatsappHref.replace("https://wa.me/", "")}?text=${encodeURIComponent(
        `Bonjour ElectroManiak ! Je viens de passer la commande ${orderNumber}.`
      )}`
    : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[92vh] overflow-y-auto rounded-2xl border-neon/25 bg-card sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="text-arena">Finaliser la commande</DialogTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Payez par carte bancaire (Stripe) ou par virement — confirmation
            par e-mail sous 24 h.
          </p>
        </DialogHeader>

        {redirecting ? (
          /* ——— Redirection Stripe en cours ——— */
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-neon-dark" aria-hidden="true" />
            <h3 className="text-lg font-bold text-arena">
              Redirection vers le paiement sécurisé Stripe…
            </h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Ne fermez pas cette fenêtre — vous reviendrez automatiquement
              sur electromaniak.com après le paiement.
            </p>
          </div>
        ) : orderNumber ? (
          /* ——— État succès ——— */
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-neon/15">
              <BadgeCheck className="h-8 w-8 text-neon-dark" aria-hidden="true" />
            </span>
            <h3 className="text-xl font-bold text-arena">Commande confirmée !</h3>
            <p className="text-sm text-muted-foreground">
              Votre numéro de commande :
            </p>
            <p className="rounded-lg border border-neon/40 bg-neon/10 px-4 py-2 font-mono text-lg font-semibold tracking-wider text-neon-dark">
              {orderNumber}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              {sentMethod === "carte" && sentFlow === "stripe" ? (
                "Paiement par carte confirmé — merci !"
              ) : sentMethod === "carte" ? (
                "Un lien de paiement sécurisé vous sera envoyé sous 24 h par e-mail et WhatsApp — il vous suffira de cliquer pour payer par carte."
              ) : (
                "Notre RIB (virement bancaire) vous est envoyé sous 24 h par e-mail et sur WhatsApp — la préparation démarre dès réception du virement."
              )}
            </p>
            {sentMethod === "carte" && sentFlow === "lien-manuel" && (
              <div
                role="status"
                className="flex max-w-sm items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-left"
              >
                <TriangleAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs leading-relaxed text-amber-800">
                    Le paiement immédiat par carte est momentanément indisponible.
                    Votre commande est bien enregistrée — payez via le lien qui
                    vous sera envoyé, ou contactez-nous sur WhatsApp pour payer
                    dès maintenant.
                  </p>
                  {sentStripeError && (
                    <p className="mt-1.5 border-t border-amber-200 pt-1.5 text-[10px] leading-relaxed text-amber-700/80">
                      Raison technique : {sentStripeError}
                    </p>
                  )}
                </div>
              </div>
            )}
            {sentVoucher && (
              <div
                role="status"
                className="flex max-w-sm items-start gap-2.5 rounded-xl border border-sapin/45 bg-sapin-soft/70 p-3 text-left"
              >
                <Gift
                  className="mt-0.5 h-4 w-4 shrink-0 text-sapin"
                  aria-hidden="true"
                />
                <p className="text-xs leading-relaxed text-arena/80">
                  Chèque Noël de 200&nbsp;CHF — bureaux &amp; cockpits : il vous
                  sera envoyé par e-mail avec la confirmation de votre commande.
                </p>
              </div>
            )}
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Pour aller plus vite, écrivez-nous directement sur WhatsApp :
            </p>
            {whatsappMsg && (
              <a
                href={whatsappMsg}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-whatsapp px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-whatsapp-text"
              >
                <WhatsAppGlyph className="h-4 w-4" />
                Envoyer sur WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-[44px] rounded-xl border border-arena/20 px-6 py-2.5 text-sm font-semibold text-arena transition-colors hover:border-neon/60"
            >
              Retour à la boutique
            </button>
          </div>
        ) : (
          /* ——— Formulaire ——— */
          <form onSubmit={submit} className="min-w-0 space-y-4" noValidate={false}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="co-name">Nom complet *</Label>
                <Input
                  id="co-name"
                  required
                  value={form.name}
                  onChange={(e) => set("name")(e.target.value)}
                  placeholder="Claire Martin"
                  className="border-arena/20 focus-visible:ring-neon"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="co-email">E-mail *</Label>
                <Input
                  id="co-email"
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email")(e.target.value)}
                  placeholder="claire@exemple.ch"
                  className="border-arena/20 focus-visible:ring-neon"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-phone">Téléphone</Label>
              <Input
                id="co-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone")(e.target.value)}
                placeholder="+41 79 000 00 00"
                className="border-arena/20 focus-visible:ring-neon"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-address">Adresse *</Label>
              <Input
                id="co-address"
                required
                value={form.address}
                onChange={(e) => set("address")(e.target.value)}
                placeholder="Rue du Lac 5"
                className="border-arena/20 focus-visible:ring-neon"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="co-zip">Code postal *</Label>
                <Input
                  id="co-zip"
                  required
                  value={form.zip}
                  onChange={(e) => set("zip")(e.target.value)}
                  placeholder="1003"
                  className="border-arena/20 focus-visible:ring-neon"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="co-city">Ville *</Label>
                <Input
                  id="co-city"
                  required
                  value={form.city}
                  onChange={(e) => set("city")(e.target.value)}
                  placeholder="Lausanne"
                  className="border-arena/20 focus-visible:ring-neon"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-country">Pays *</Label>
              <Select
                value={form.country}
                onValueChange={(v) => set("country")(v)}
              >
                <SelectTrigger
                  id="co-country"
                  aria-label="Choisir le pays de livraison"
                  className="border-arena/20 focus-visible:ring-neon"
                >
                  <SelectValue placeholder="Choisir un pays" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-notes">Notes (immeuble, horaires…)</Label>
              <Textarea
                id="co-notes"
                value={form.notes}
                onChange={(e) => set("notes")(e.target.value)}
                placeholder="Code d'immeuble, instructions pour le livreur, horaires préférés…"
                rows={3}
                className="border-arena/20 focus-visible:ring-neon"
              />
            </div>

            {/* ——— Paiement : RIB ou Carte Stripe ——— */}
            <fieldset className="rounded-xl border border-arena/15 p-4">
              <legend className="px-1 text-sm font-semibold text-arena">
                Mode de paiement
              </legend>
              <div className="mt-2 space-y-2">
                {/* 1 — Virement bancaire (RIB) */}
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                    paymentMethod === "rib"
                      ? "border-neon bg-neon/5"
                      : "border-arena/15 bg-white hover:border-neon/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value="rib"
                    checked={paymentMethod === "rib"}
                    onChange={() => setPaymentMethod("rib")}
                    className="mt-1 h-4 w-4 accent-neon-dark"
                  />
                  <span className="flex-1">
                    <span className="flex items-center gap-2 text-sm font-semibold text-arena">
                      <Landmark className="h-4 w-4 text-neon-dark" aria-hidden="true" />
                      1 — Virement bancaire
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      Le RIB (IBAN au nom d&apos;ElectroManiak Gaming) vous est
                      envoyé avec la confirmation de commande, par e-mail et
                      WhatsApp.
                    </span>
                  </span>
                </label>

                {/* 2 — Carte bancaire via Stripe Checkout */}
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                    paymentMethod === "carte"
                      ? "border-neon bg-neon/5"
                      : "border-arena/15 bg-white hover:border-neon/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment-method"
                    value="carte"
                    checked={paymentMethod === "carte"}
                    onChange={() => setPaymentMethod("carte")}
                    className="mt-1 h-4 w-4 accent-neon-dark"
                  />
                  <span className="flex-1">
                    <span className="flex items-center gap-2 text-sm font-semibold text-arena">
                      <CreditCard className="h-4 w-4 text-neon-dark" aria-hidden="true" />
                      2 — Carte bancaire (Stripe)
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                      Après validation, redirection vers la page de paiement
                      sécurisée Stripe — aucune donnée bancaire ne transite par
                      ce site.
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {["Visa", "Mastercard", "Amex"].map((b) => (
                        <span
                          key={b}
                          className="rounded-md border border-arena/15 bg-steel/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-arena/70"
                        >
                          {b}
                        </span>
                      ))}
                      <span className="rounded-md bg-[#635BFF]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#635BFF]">
                        Stripe
                      </span>
                    </span>
                  </span>
                </label>
              </div>
            </fieldset>

            {/* Récapitulatif — encadré festif sous l'édition Noël */}
            <div className="xmas-glow-card rounded-xl border border-arena/10 bg-steel/60 p-4">
              <ul className="space-y-1.5 text-sm">
                {computed.map((l) => (
                  <li
                    key={l.key}
                    className="flex items-center justify-between gap-3 text-muted-foreground"
                  >
                    <span className="line-clamp-1">
                      {l.qty} × {l.product.name}{" "}
                      <span className="text-foreground/50">({l.variantName})</span>
                    </span>
                    <span className="shrink-0 font-medium text-arena">
                      {formatChf(l.lineTotalCents)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-arena/10 pt-3">
                <span className="text-sm font-semibold text-arena">Total</span>
                <span className="gift-price text-lg font-bold text-neon-dark">
                  {formatChf(total)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Livraison offerte incluse
              </p>
              {voucherEligible && (
                <p className="mt-2.5 flex items-start gap-2 rounded-lg border border-sapin/40 bg-sapin-soft/60 px-3 py-2 text-[11px] font-medium leading-relaxed text-sapin-dark">
                  <Gift className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Chèque Noël de 200&nbsp;CHF offert — envoyé par e-mail avec la
                  confirmation.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={sending || computed.length === 0}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-neon px-6 py-3 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sending && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {sending
                ? "Envoi en cours…"
                : paymentMethod === "carte"
                  ? `Payer ${formatChf(total)} par carte`
                  : "Confirmer la commande (virement)"}
            </button>
            <p className="flex items-center justify-center gap-1.5 pb-2 text-center text-xs text-muted-foreground">
              <Lock className="h-3.5 w-4 text-neon-dark" aria-hidden="true" />
              Paiement sécurisé · electromaniak.com — aucune donnée bancaire
              n&apos;est stockée · {site.email}
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
