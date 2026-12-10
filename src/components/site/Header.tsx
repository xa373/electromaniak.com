"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Globe, Menu, Search, ShoppingCart, Snowflake } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCart, cartCount } from "@/store/cart";
import { useUi } from "@/store/ui";
import { useMounted } from "@/hooks/use-mounted";
import { products } from "@/data/products";
import { languages, site } from "@/data/site";
import { formatChf } from "@/lib/format";
import { ProductImage } from "./ProductImage";

const NAV_LINKS = [
  { label: "Vedette", href: "#vedette" },
  { label: "Boutique", href: "#boutique" },
  { label: "Accessoires", href: "#accessoires" },
  { label: "Avis", href: "#avis" },
  { label: "Magazine", href: "#magazine" },
  { label: "FAQ", href: "#faq" },
] as const;

const PROMO_DEADLINE_KEY = "electromaniak-promo-deadline";
const PROMO_WINDOW_MS = 48 * 60 * 60 * 1000;

/**
 * Édition Noël — compte à rebours jusqu'au 25 décembre (fuseau local).
 * « J-15 avant Noël » · « Joyeuses fêtes ! » du 25 au 26 décembre.
 */
function useChristmasCountdown(): string {
  const [label, setLabel] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const year = now.getFullYear();
      const christmas = new Date(year, 11, 25); // 25 décembre 00:00 local
      const holidaysEnd = new Date(year, 11, 27);
      if (now >= christmas && now < holidaysEnd) {
        setLabel("Joyeuses fêtes !");
        return;
      }
      const target = now > christmas ? new Date(year + 1, 11, 25) : christmas;
      const days = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86_400_000));
      setLabel(`J-${days} avant Noël`);
    };
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return label;
}

/** Compte à rebours 48 h, persisté en localStorage (reprise au rechargement). */
function useCountdown48h(): string {
  const [label, setLabel] = useState("");

  useEffect(() => {
    let deadline = Number(window.localStorage.getItem(PROMO_DEADLINE_KEY) || 0);
    if (!deadline || deadline <= Date.now()) {
      deadline = Date.now() + PROMO_WINDOW_MS;
      window.localStorage.setItem(PROMO_DEADLINE_KEY, String(deadline));
    }
    const update = () => {
      const left = Math.max(0, deadline - Date.now());
      const d = Math.floor(left / 86_400_000);
      const h = Math.floor((left % 86_400_000) / 3_600_000);
      const m = Math.floor((left % 3_600_000) / 60_000);
      const s = Math.floor((left % 60_000) / 1000);
      setLabel(`${d}j ${h}h ${m}min ${s}s`);
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return label;
}

function SearchDialog() {
  const setSearchOpen = useUi((s) => s.setSearchOpen);
  const openProduct = useUi((s) => s.openProduct);
  const [query, setQuery] = useState("");

  const results = query.trim().length > 1
    ? products.filter((p) => {
        const hay = [p.name, p.shortDescription, ...p.keywords]
          .join(" ")
          .toLowerCase();
        return hay.includes(query.trim().toLowerCase());
      })
    : [];

  return (
    <Dialog onOpenChange={setSearchOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Rechercher un produit"
          className="text-white/70 hover:bg-white/10 hover:text-white"
        >
          <Search className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="bg-popover sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="text-foreground">Rechercher un produit</DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cockpit, bureau, meuble gaming…"
          aria-label="Votre recherche"
          className="focus-visible:ring-neon"
        />
        <div className="max-h-80 min-w-0 space-y-1 overflow-y-auto" role="listbox" aria-label="Résultats">
          {results.length === 0 && query.trim().length > 1 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Aucun produit ne correspond à « {query} ».
            </p>
          )}
          {results.map((p) => (
            <button
              key={p.slug}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => {
                openProduct(p.slug);
                setSearchOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl border border-transparent p-2 text-left transition-colors hover:border-neon/40 hover:bg-white/10"
            >
              <ProductImage
                src={p.variants[0]?.image}
                hex={p.variants[0]?.hex}
                label={p.name}
                alt={p.name}
                size="sm"
                className="h-14 w-14 shrink-0 rounded-lg bg-white/10"
              />
              <span className="min-w-0 flex-1">
                <span className="block line-clamp-1 text-sm font-medium text-foreground">
                  {p.name}
                </span>
                <span className="block line-clamp-1 text-xs text-muted-foreground">
                  {p.variants.map((v) => v.name).join(" · ")}
                </span>
              </span>
              <span className="text-sm font-semibold text-neon">
                {formatChf(p.priceCents)}
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LanguageMenu({ compact = false }: { compact?: boolean }) {
  const [current, setCurrent] = useState<string>(languages[0].cc);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size={compact ? "sm" : "sm"}
          aria-label="Choisir la langue de l'interface"
          className="gap-1.5 px-2 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <Globe className="h-4 w-4" />
          <span className="text-xs font-semibold tracking-wide">{current}</span>
          <ChevronDown className="h-3 w-3 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="border-neon/30">
        {languages.map((l) => (
          <DropdownMenuItem
            key={l.code}
            onClick={() => {
              setCurrent(l.cc);
              document.documentElement.lang = l.code;
              toast.success(`Langue : ${l.label}`, {
                description: "La traduction complète arrive prochainement.",
              });
            }}
            className="gap-2"
          >
            <span className="w-7 text-xs font-bold text-neon-dark">{l.cc}</span>
            <span>{l.label}</span>
            {current === l.cc && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-neon" aria-hidden="true" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  const scrolled = useScrolled(24);
  const countdown = useCountdown48h();
  const christmas = useChristmasCountdown();
  const mounted = useMounted();
  const lines = useCart((s) => s.lines);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const count = mounted ? cartCount(lines) : 0;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Bandeau promo TRANSPARENTE — verre foncé, liserés sucre d'orge conservés */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          scrolled ? "max-h-0" : "max-h-9"
        }`}
        aria-hidden={scrolled}
      >
        <div className="relative flex h-9 items-center justify-center gap-2 bg-[#050507]/40 px-4 text-white backdrop-blur-md">
          {/* Édition Noël — ronds blancs + lisières sucre d'orge (barres blanches) */}
          <span
            aria-hidden="true"
            className="xmas-dots pointer-events-none absolute inset-0 opacity-40 xmas:block"
          />
          <span
            aria-hidden="true"
            className="xmas-stripes absolute inset-x-0 top-0 h-[3px] bg-[#C02833] opacity-80 xmas:block"
          />
          <span
            aria-hidden="true"
            className="xmas-stripes absolute inset-x-0 bottom-0 h-[3px] bg-[#C02833] opacity-80 xmas:block"
          />
          <Snowflake
            className="relative h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          <p className="relative truncate text-[11px] font-medium tracking-wide md:text-xs">
            <span className="font-semibold">{christmas || "Édition Noël"}</span>
            <span className="mx-2 opacity-60" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold">
              <span className="hidden xmas:inline">
                Chèque Noël de 200 CHF offert — bureaux &amp; cockpits, par
                e-mail
              </span>
              <span className="xmas:hidden">
                IMPERATOR : -16&nbsp;% aujourd&apos;hui — 6&apos;990 CHF au lieu de
                8&apos;290 CHF
              </span>
            </span>
            <span className="mx-2 opacity-60" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold">
              Fin de l&apos;offre dans {countdown || "…"}
            </span>
          </p>
        </div>
      </div>

      {/* Nav — entête incrusté : voile dégradé permanent, JAMAIS de barre blanche */}
      <nav
        aria-label="Navigation principale"
        className="bg-gradient-to-b from-[#050507]/70 via-[#050507]/30 to-transparent"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:pl-[72px] lg:pr-[60px]">
          <Link
            href="#accueil"
            aria-label="ElectroManiak — retour en haut de page"
            className="shrink-0 drop-shadow-[0_2px_12px_rgba(0,0,0,0.55)]"
          >
            <Logo tone="light" />
          </Link>

          {/* Liens centre */}
          <ul className="mx-auto hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <a
                  href={l.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-white/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)] transition-colors hover:bg-white/10 hover:text-white"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Actions droite */}
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <SearchDialog />

            <div className="hidden sm:block">
              <LanguageMenu />
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCartOpen(true)}
              aria-label={`Ouvrir le panier (${count} article${count > 1 ? "s" : ""})`}
              className="relative text-white/70 hover:bg-white/10 hover:text-white"
            >
              <ShoppingCart className="h-5 w-5" />
              {mounted && count > 0 && (
                <span
                  className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-neon px-1 text-[11px] font-bold text-white shadow-[0_0_12px_rgba(232,50,60,0.5)]"
                  aria-hidden="true"
                >
                  {count}
                </span>
              )}
            </Button>

            <a
              href="#boutique"
              className="hidden min-h-[44px] items-center rounded-xl bg-neon px-5 py-2.5 text-sm font-semibold text-arena shadow-[0_8px_24px_-10px_rgba(232,50,60,0.7)] transition-colors hover:bg-neon-soft md:inline-flex"
            >
              Boutique
            </a>

            {/* Hamburger mobile */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Ouvrir le menu"
                  className="text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="flex h-full w-[86vw] max-w-sm flex-col border-l border-white/10 bg-[#101114]"
              >
                <SheetHeader className="border-b border-white/10 pb-4 text-left">
                  <SheetTitle asChild>
                    <div>
                      <Logo tone="light" />
                    </div>
                  </SheetTitle>
                </SheetHeader>
                <nav aria-label="Menu mobile" className="mt-2 flex-1 overflow-y-auto">
                  <ul className="space-y-1 p-2">
                    {NAV_LINKS.map((l) => (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex min-h-[44px] items-center rounded-xl px-4 text-base font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="space-y-3 border-t border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <LanguageMenu compact />
                  <a
                    href="#boutique"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl bg-neon px-5 py-2.5 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
                  >
                    Boutique
                  </a>
                  <a
                    href={site.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-whatsapp/50 px-5 py-2.5 text-sm font-semibold text-whatsapp-light transition-colors hover:bg-whatsapp/10"
                  >
                    Nous écrire sur WhatsApp
                  </a>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  );
}

/** Hook scroll partagé (>24px). */
function useScrolled(threshold: number): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}
