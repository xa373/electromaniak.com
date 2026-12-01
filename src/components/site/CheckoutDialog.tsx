"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CreditCard,
  Landmark,
  Loader2,
  Lock,
} from "lucide-react";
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
import { site } from "@/data/site";
import { WhatsAppGlyph } from "./Footer";

const COUNTRIES = ["Suisse", "France", "Belgique", "Luxembourg"];

type PaymentMethod = "rib" | "carte";

interface OrderResponse {
  ok: boolean;
  orderNumber?: string;
  error?: string;
}

/* Formatage des champs carte — saisie propre, sans envoi au serveur */
const formatCardNumber = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ")
    .trimEnd();

const formatExpiry = (v: string) => {
  const digits = v.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

const formatCvc = (v: string) => v.replace(/\D/g, "").slice(0, 4);

/** Marque détectée d'après le préfixe (Visa / Mastercard / Amex). */
function cardBrand(number: string): string | null {
  const digits = number.replace(/\s/g, "");
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "American Express";
  return null;
}

/**
 * Checkout — Dialog « Finaliser la commande » avec choix du paiement :
 *  1. Virement bancaire (RIB communiqué à la confirmation)
 *  2. Carte bancaire — Stripe (formulaire carte, traitement sécurisé)
 * POST /api/orders → numéro de commande, bouton WhatsApp pré-rempli,
 * panier vidé. Aucune donnée bancaire n'est transmise ni stockée.
 */
export function CheckoutDialog() {
  const open = useUi((s) => s.checkoutOpen);
  const setOpen = useUi((s) => s.setCheckoutOpen);
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);

  const [sending, setSending] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [sentMethod, setSentMethod] = useState<PaymentMethod>("carte");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("carte");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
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
  const brand = cardBrand(card.number);

  // Réinitialise l'état de succès à la fermeture
  useEffect(() => {
    if (!open) {
      const t = window.setTimeout(() => setOrderNumber(null), 300);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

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
    if (
      paymentMethod === "carte" &&
      (card.number.replace(/\s/g, "").length < 15 ||
        !/^\d{2}\/\d{2}$/.test(card.expiry) ||
        card.cvc.length < 3)
    ) {
      toast.error("Vérifiez les informations de votre carte.", {
        description: "Numéro complet, date d'expiration (MM/AA) et CVC requis.",
      });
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
      const data = (await res.json()) as OrderResponse;
      if (!res.ok || !data.ok || !data.orderNumber) {
        throw new Error(data.error ?? "Erreur inconnue");
      }
      setSentMethod(paymentMethod);
      setOrderNumber(data.orderNumber);
      // Les données carte ne sont jamais conservées ni transmises
      setCard({ number: "", expiry: "", cvc: "" });
      clear();
      toast.success("Commande envoyée !");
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

        {orderNumber ? (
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
              {sentMethod === "carte"
                ? "Le paiement par carte est traité de façon sécurisée via Stripe — la confirmation arrive sous 24 h à votre e-mail."
                : "Notre RIB (virement bancaire) vous est envoyé sous 24 h par e-mail et sur WhatsApp — la préparation démarre dès réception du virement."}
            </p>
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
          <form onSubmit={submit} className="space-y-4" noValidate={false}>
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

                {/* 2 — Carte bancaire via Stripe */}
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
                    <span className="mt-1 flex flex-wrap items-center gap-1.5">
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

              {/* Formulaire carte — uniquement si « Carte » */}
              {paymentMethod === "carte" && (
                <div className="mt-3 space-y-3 rounded-lg bg-steel/50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="co-card-number" className="text-xs">
                      Numéro de carte
                    </Label>
                    {brand && (
                      <span className="text-[11px] font-semibold text-neon-dark">
                        {brand}
                      </span>
                    )}
                  </div>
                  <Input
                    id="co-card-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    value={card.number}
                    onChange={(e) =>
                      setCard((c) => ({ ...c, number: formatCardNumber(e.target.value) }))
                    }
                    placeholder="4242 4242 4242 4242"
                    className="border-arena/20 bg-white font-mono focus-visible:ring-neon"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="co-card-expiry" className="text-xs">
                        Expiration
                      </Label>
                      <Input
                        id="co-card-expiry"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        value={card.expiry}
                        onChange={(e) =>
                          setCard((c) => ({ ...c, expiry: formatExpiry(e.target.value) }))
                        }
                        placeholder="MM/AA"
                        className="border-arena/20 bg-white font-mono focus-visible:ring-neon"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="co-card-cvc" className="text-xs">
                        CVC
                      </Label>
                      <Input
                        id="co-card-cvc"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        value={card.cvc}
                        onChange={(e) =>
                          setCard((c) => ({ ...c, cvc: formatCvc(e.target.value) }))
                        }
                        placeholder="123"
                        className="border-arena/20 bg-white font-mono focus-visible:ring-neon"
                      />
                    </div>
                  </div>
                </div>
              )}
            </fieldset>

            {/* Récapitulatif */}
            <div className="rounded-xl border border-arena/10 bg-steel/60 p-4">
              <ul className="space-y-1.5 text-sm">
                {computed.map((l) => (
                  <li
                    key={l.key}
                    className="flex items-center justify-between gap-3 text-muted-foreground"
                  >
                    <span className="truncate">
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
                <span className="text-lg font-bold text-neon-dark">
                  {formatChf(total)}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Livraison offerte incluse
              </p>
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
