"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Globe, Menu, Search, ShoppingCart } from "lucide-react";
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
  const mounted = useMounted();
  const lines = useCart((s) => s.lines);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const [mobileOpen, setMobileOpen] = useState(false);

  const count = mounted ? cartCount(lines) : 0;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Nav — entête incrusté : voile dégradé permanent, JAMAIS de barre blanche.
          Voile renforcé : l'entête reste lisible même sur l'enseigne claire
          de la vitrine (contrasté, il « ressort » comme demandé). */}
      <nav
        aria-label="Navigation principale"
        className="bg-[linear-gradient(180deg,rgba(4,5,8,0.88)_0%,rgba(4,5,8,0.62)_46%,rgba(4,5,8,0)_100%)]"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[72px]">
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
