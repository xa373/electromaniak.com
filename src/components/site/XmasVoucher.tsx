"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, BadgeCheck, Gift, Loader2, Mail, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { useTilt3D } from "@/hooks/use-tilt-3d";
import { Reveal } from "./Reveal";

/**
 * S8b — Chèque Noël (#cheque-noel) : 200 CHF offerts pour l'achat
 * d'un bureau ou d'un cockpit gaming. Le chèque se récupère par e-mail.
 *
 * Le visuel du chèque est une carte 3D (tilt pointeur + flottement +
 * reflet balayant), habillée de l'alliance rouge-vert à ronds blancs et
 * lisières sucre d'orge — le code couleur complet de l'édition.
 *
 * Le formulaire POST /api/voucher enregistre la demande (table
 * VoucherRequest) — l'envoi réel du chèque est traité côté ElectroManiak.
 */
/** Vignettes « guide cadeaux » — bannières décoratives du pack Noël 2026. */
const GIFT_GUIDE = [
  {
    src: "/images/banners/cadeaux-gaming.webp",
    alt: "Fauteuil gaming, clavier RVB et cadeaux sur fond rouge festif",
    label: "Fauteuils & périphériques",
    href: "#boutique",
  },
  {
    src: "/images/banners/pc-ecrans-audio.webp",
    alt: "PC gamer, écran incurvé et casque audio au pied du sapin de Noël",
    label: "PC, écrans & audio",
    href: "#accessoires",
  },
  {
    src: "/images/banners/cadeaux-argent.webp",
    alt: "Cadeau argenté posé dans la neige devant des guirlandes lumineuses",
    label: "Offrir du haut de gamme",
    href: "#boutique",
  },
] as const;

export function XmasVoucher() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const tiltRef = useTilt3D<HTMLDivElement>(7);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== "idle") return;
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      toast.error("Adresse e-mail invalide", {
        description: "Vérifiez votre adresse — le chèque y sera envoyé.",
      });
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/voucher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          source: "section-cheque-noel",
          website: honeypot, // anti-spam : doit rester vide
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok?: boolean; error?: string; detail?: string }
        | null;
      if (!res.ok || !data?.ok) {
        const parts: string[] = [];
        if (data?.error) parts.push(data.error);
        if (data?.detail) parts.push(data.detail);
        throw new Error(
          parts.join(" — ") || `Le serveur a répondu HTTP ${res.status || "indéterminé"}`
        );
      }
      setStatus("sent");
      toast.success("Chèque Noël réservé !", {
        description: "Il arrive dans votre boîte mail sous 24 h.",
      });
    } catch (err) {
      setStatus("idle");
      toast.error("Impossible d'enregistrer votre demande", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  return (
    <section
      id="cheque-noel"
      aria-label="Chèque Noël de 200 CHF — bureaux et cockpits"
      className="relative hidden overflow-hidden py-20 xmas:block lg:py-24"
    >
      {/* Plan 0 — scène « piliers rouges » fournie (profondeur, coupée aux bords) */}
      <div aria-hidden="true" className="absolute inset-0">
        <Image
          src="/images/hero/scene-piliers.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-45"
        />
      </div>
      {/* Voile obsidienne — lisibilité du contenu au-dessus de la scène
          (alpha ≥ 0.6 partout où du texte de corps est posé) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0B0C0F]/84 via-[#0B0C0F]/62 to-[#0B0C0F]/90"
      />
      <div aria-hidden="true" className="xmas-alliance-bar absolute inset-x-0 top-0 h-2.5" />
      <div aria-hidden="true" className="xmas-alliance-bar absolute inset-x-0 bottom-0 h-2.5" />
      {/* Halo festif très discret */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(52% 60% at 26% 46%, rgba(29,107,60,0.05) 0%, rgba(29,107,60,0) 70%), radial-gradient(52% 60% at 78% 40%, rgba(232,50,60,0.05) 0%, rgba(232,50,60,0) 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          {/* ——— Le chèque (visuel 3D) ——— */}
          <div className="relative mx-auto w-full max-w-md lg:mx-0">
            {/* Révélation au défilement (une fois) — Reveal ENVELOPPE le
                bloc flottant : ni l'animation voucher-float ni le tilt 3D
                ne partagent d'élément avec la transform de révélation. */}
            <Reveal>
            <div className="voucher-float" style={{ transformStyle: "preserve-3d" }}>
              <div
                ref={tiltRef}
                className="tilt-host relative overflow-hidden rounded-2xl border border-arena/12 bg-white shadow-[0_30px_70px_-20px_rgba(0,0,0,0.6),0_10px_30px_-10px_rgba(192,40,51,0.4)] transition-transform duration-300 ease-out"
              >
                {/* Barre d'alliance + lisière sucre d'orge */}
                <div aria-hidden="true" className="xmas-alliance-bar h-4 w-full" />
                <div aria-hidden="true" className="relative h-1.5 w-full bg-[#C02833]">
                  <span className="xmas-stripes absolute inset-0 opacity-90" />
                </div>

                <div className="px-7 pb-7 pt-6 sm:px-9">
                  {/* En-tête marque */}
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-arena/60">
                      ElectroManiak Gaming
                    </p>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-sapin/40 bg-sapin-soft/70">
                      <Snowflake className="h-5 w-5 text-sapin" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Titre du chèque */}
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-neon-dark">
                    Chèque Noël
                  </p>
                  <p className="mt-2 flex items-baseline gap-2 text-5xl font-bold tracking-tight text-arena md:text-6xl">
                    <span className="price-pill">200&nbsp;CHF</span>
                  </p>
                  <p className="mt-3 text-sm font-medium text-arena/70">
                    Offert pour l&apos;achat d&apos;un bureau ou d&apos;un cockpit gaming
                  </p>

                  {/* Détails façon bordereau */}
                  <div className="mt-6 space-y-2.5 border-t border-dashed border-arena/20 pt-5">
                    <p className="flex items-center justify-between text-xs text-arena/60">
                      <span>Récupération</span>
                      <span className="flex items-center gap-1.5 font-semibold text-arena/80">
                        <Mail className="h-3.5 w-3.5 text-sapin" aria-hidden="true" />
                        Par e-mail
                      </span>
                    </p>
                    <p className="flex items-center justify-between text-xs text-arena/60">
                      <span>Valable sur</span>
                      <span className="font-semibold text-arena/80">Bureaux &amp; Cockpits</span>
                    </p>
                    <p className="flex items-center justify-between text-xs text-arena/60">
                      <span>Édition</span>
                      <span className="font-semibold text-arena/80">Noël — durée limitée</span>
                    </p>
                  </div>

                  {/* Signature + sceau */}
                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <p className="border-b border-arena/25 pb-1 pr-8 font-serif text-lg italic text-arena/75">
                        ElectroManiak
                      </p>
                      <p className="mt-1.5 text-[10px] uppercase tracking-widest text-arena/45">
                        Bon pour 200 CHF
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="flex h-16 w-16 rotate-[-9deg] flex-col items-center justify-center rounded-full border-2 border-dashed border-[#C02833]/70 bg-[#C02833]/[0.06] text-center"
                    >
                      <span className="text-[8px] font-bold uppercase tracking-[0.18em] text-[#C02833]">
                        Édition
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C02833]">
                        Noël
                      </span>
                    </span>
                  </div>
                </div>

                {/* Lisière sucre d'orge basse */}
                <div aria-hidden="true" className="relative h-1.5 w-full bg-[#C02833]">
                  <span className="xmas-stripes absolute inset-0 opacity-90" />
                </div>
                <div aria-hidden="true" className="xmas-alliance-bar h-3 w-full" />

                {/* Reflet balayant + glare du tilt */}
                <span
                  aria-hidden="true"
                  className="voucher-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="tilt-glare pointer-events-none absolute inset-0 rounded-2xl"
                />
              </div>
            </div>
            </Reveal>
          </div>

          {/* ——— Contenu + formulaire e-mail ——— */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neon">
              Offre de Noël — durée limitée
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight text-foreground md:text-4xl">
              Un chèque de{" "}
              <span className="text-neon">200&nbsp;CHF</span>{" "}
              pour vos bureaux et cockpits
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-foreground/70 md:text-base">
              Pour toute commande de bureau ou de cockpit gaming, nous vous
              offrons un chèque Noël de 200&nbsp;CHF. Laissez votre e-mail :
              votre chèque arrive directement dans votre boîte de réception,
              prêt à être présenté avec votre commande — par e-mail ou sur
              WhatsApp.
            </p>

            {/* Formulaire : le chèque se récupère par e-mail */}
            {status === "sent" ? (
              <div
                role="status"
                className="mt-7 flex max-w-xl items-start gap-3 rounded-2xl border border-sapin/50 bg-sapin/20 p-5"
              >
                <BadgeCheck className="mt-0.5 h-6 w-6 shrink-0 text-sapin" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Votre chèque est réservé !
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">
                    Il arrive à l&apos;adresse <strong>{email.trim()}</strong> sous
                    24&nbsp;h — pensez à vérifier vos indésirables. Une question ?
                    Écrivez-nous sur WhatsApp.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-7 max-w-xl" noValidate>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="flex-1">
                    <label htmlFor="voucher-email" className="sr-only">
                      Votre adresse e-mail pour recevoir le chèque
                    </label>
                    <Input
                      id="voucher-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.ch"
                      autoComplete="email"
                      className="min-h-[44px] focus-visible:ring-neon"
                    />
                    {/* Honeypot anti-spam — champ invisible pour les humains */}
                    <input
                      type="text"
                      name="website"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="pointer-events-none absolute h-0 w-0 opacity-0"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-neon px-6 py-3 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Gift className="h-4 w-4" aria-hidden="true" />
                    )}
                    {status === "sending" ? "Envoi…" : "Recevoir mon chèque"}
                  </button>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-foreground/50">
                  Un chèque par commande · Bureaux &amp; cockpits uniquement ·
                  Envoi par e-mail sous 24&nbsp;h · Vos données ne servent qu&apos;à
                  l&apos;envoi du chèque.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* ——— Guide cadeaux : trois vignettes festives du pack ——— */}
        <div
          aria-label="Guide cadeaux ElectroManiak"
          className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {GIFT_GUIDE.map((g) => (
            <a
              key={g.label}
              href={g.href}
              className="group relative block overflow-hidden rounded-2xl border border-white/10 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              <Image
                src={g.src}
                alt={g.alt}
                width={595}
                height={133}
                sizes="(min-width: 640px) 33vw, 100vw"
                className="h-28 w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] sm:h-24"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0C0F]/85 via-transparent to-transparent"
              />
              <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                {g.label}
                <ArrowRight
                  className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
