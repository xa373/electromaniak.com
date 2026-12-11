"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { carouselCards } from "@/data/products";
import { formatChf } from "@/lib/format";
import { useUi } from "@/store/ui";
import { ProductImage } from "./ProductImage";

const N = carouselCards.length; // 8 cartes
const STEP = 360 / N; // 45°
const AUTO_SPEED = 3; // °/s
const IDLE_MS = 4000;
const DRAG_SENS = 0.35; // °/px
const CLICK_GUARD_PX = 6;

/**
 * S10 — Carrousel 3D « La collection en rotation » (arena, #boutique).
 * Anneau CSS 3D pur (perspective 1300px) : rotateY(i×45°) translateZ(rayon),
 * rayon = largeurCarte / 2 / tan(π/8) + 56px, carte = clamp(168px, 60vw, 260px).
 * Rotation auto ~3°/s après 4 s d'inactivité (rAF, zéro setState par frame),
 * pause au survol / hors écran / onglet caché / prefers-reduced-motion.
 * Drag pointer → vélocité amortie → inertie → aimantation au pas de 45°.
 */
export function Carousel3D() {
  const openProduct = useUi((s) => s.openProduct);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const firstCardRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  /* Boost scroll — la progression de la SECTION dans le viewport
     (offset « start end → end start ») ajoute une rotation Y externe
     de ±35° au ring, lissée au spring. Le déplacement dans la page
     « embarque » le carrousel : il tourne en approchant, se remet
     d'aplomb au centre, repart en s'éloignant.

     Pourquoi un WRAPPER : le ring interne garde SON transform inline
     (angle de drag/inertie écrit par la boucle rAF) — poser un second
     rotateY sur le même nœud écraserait la rotation utilisateur à
     chaque frame. La rotation scroll vit donc sur un nœud parent
     dédié (preserve-3d : l'espace 3D de l'anneau — translateZ des
     cartes — reste intact à travers le wrapper). Reduced-motion :
     boost figé à 0 (le drag reste le seul moteur). */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const boostRaw = useTransform(scrollYProgress, [0, 0.5, 1], [-35, 0, 35]);
  const boost = useSpring(boostRaw, { stiffness: 60, damping: 22 });


  const angleRef = useRef(0);
  const inertiaRef = useRef(0); // °/s
  const draggingRef = useRef(false);
  const snapTargetRef = useRef<number | null>(null);
  const lastXRef = useRef(0);
  const lastTRef = useRef(0);
  const movedRef = useRef(0);
  const lastInteractRef = useRef(0);
  const hoverRef = useRef(false);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const activeIdxRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const applyTransform = useCallback(() => {
    if (ringRef.current) {
      ringRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
    }
  }, []);

  const updateActive = useCallback(() => {
    const idx =
      ((Math.round(-angleRef.current / STEP) % N) + N) % N;
    if (idx !== activeIdxRef.current) {
      activeIdxRef.current = idx;
      setActiveIndex(idx);
    }
  }, []);

  // Boucle rAF unique — aucune écriture React par frame
  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const idle = now - lastInteractRef.current > IDLE_MS;
      const paused =
        hoverRef.current || !visibleRef.current || document.hidden;

      if (!draggingRef.current) {
        if (snapTargetRef.current !== null) {
          const target = snapTargetRef.current;
          const diff = target - angleRef.current;
          const stepCut = reducedRef.current ? 1 : Math.min(1, dt * 9);
          if (Math.abs(diff) < 0.15) {
            angleRef.current = target;
            snapTargetRef.current = null;
            inertiaRef.current = 0;
          } else {
            angleRef.current += diff * stepCut;
          }
        } else if (Math.abs(inertiaRef.current) > 0.5) {
          angleRef.current += inertiaRef.current * dt;
          inertiaRef.current *= Math.exp(-dt * 3.2);
          if (Math.abs(inertiaRef.current) <= 0.5) {
            inertiaRef.current = 0;
            // Fin d'inertie → aimantation au pas de 45°
            snapTargetRef.current =
              Math.round(angleRef.current / STEP) * STEP;
          }
        } else if (!paused && !reducedRef.current && idle) {
          angleRef.current += AUTO_SPEED * dt;
        }
        applyTransform();
        updateActive();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [applyTransform, updateActive]);

  // Rayon + pause hors écran
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const computeRadius = () => {
      const card = firstCardRef.current;
      if (!card) return;
      const w = card.offsetWidth;
      if (w > 0) {
        const r = w / 2 / Math.tan(Math.PI / N) + 56;
        stage.style.setProperty("--ring-r", `${r}px`);
      }
    };
    computeRadius();
    const ro = new ResizeObserver(computeRadius);
    ro.observe(stage);

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(stage);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const interact = () => {
    lastInteractRef.current = performance.now();
  };

  const snapTo = (target: number) => {
    interact();
    inertiaRef.current = 0;
    snapTargetRef.current = target;
  };

  const snapBy = (deltaSteps: number) => {
    snapTo(Math.round(angleRef.current / STEP) * STEP + deltaSteps * STEP);
  };

  // Drag pointer
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = 0;
    lastXRef.current = e.clientX;
    lastTRef.current = performance.now();
    inertiaRef.current = 0;
    snapTargetRef.current = null;
    interact();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const dx = e.clientX - lastXRef.current;
    const dt = Math.max(1, now - lastTRef.current);
    lastXRef.current = e.clientX;
    lastTRef.current = now;
    movedRef.current += Math.abs(dx);
    const dAngle = dx * DRAG_SENS;
    angleRef.current += dAngle;
    // Vélocité lissée (°/s)
    const instant = (dAngle / dt) * 1000;
    inertiaRef.current = inertiaRef.current * 0.7 + instant * 0.3;
    applyTransform();
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    interact();
    const maxInertia = 240; // °/s
    inertiaRef.current = Math.max(
      -maxInertia,
      Math.min(maxInertia, inertiaRef.current)
    );
    // Pas d'inertie significative → aimantation immédiate au pas de 45°
    if (Math.abs(inertiaRef.current) <= 0.5) {
      inertiaRef.current = 0;
      snapTargetRef.current = Math.round(angleRef.current / STEP) * STEP;
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* pointer déjà relâché */
    }
  };

  // Pause au survol
  const onHover = (hover: boolean) => {
    hoverRef.current = hover;
  };

  const handleCardClick = (
    slug: string,
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    if (movedRef.current > CLICK_GUARD_PX) return; // c'était un drag
    void event;
    openProduct(slug);
  };

  const active = carouselCards[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="boutique"
      aria-label="La collection en rotation — carrousel 3D"
      className="relative overflow-hidden border-y border-white/[0.06] bg-white/[0.02] py-20 lg:py-24"
    >
      {/* Halo radial néon derrière l'anneau */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[52%] h-[min(84vw,720px)] w-[min(84vw,720px)] -translate-x-1/2 -translate-y-1/2"
        style={{
          background:
            "radial-gradient(circle, rgba(232,50,60,0.12) 0%, rgba(232,50,60,0.04) 40%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-neon">
          Carrousel 3D
        </p>
        <h2 className="mt-3 text-center text-3xl font-bold text-foreground md:text-4xl">
          La collection en rotation
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-foreground/60 md:text-base">
          Faites glisser pour faire tourner la collection, touchez un produit
          pour ouvrir sa fiche.
        </p>

        {/* Scène 3D */}
        <div
          ref={stageRef}
          role="group"
          tabIndex={0}
          aria-label="Carrousel de la collection — utilisez les flèches gauche et droite pour tourner"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              snapBy(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              snapBy(1);
            }
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerEnter={() => onHover(true)}
          onPointerLeave={() => onHover(false)}
          className="carousel-scene relative mx-auto mt-10 h-[calc(clamp(168px,60vw,260px)+56px)] w-full cursor-grab touch-pan-y select-none focus-visible:outline-neon active:cursor-grabbing"
          style={{ "--card-w": "clamp(168px, 60vw, 260px)" } as React.CSSProperties}
        >
          {/* Wrapper « boost scroll » — voir le docblock au-dessus de
              scrollYProgress : rotation Y externe ±35° pilotée par la
              progression de la section, sans jamais toucher au transform
              du ring interne (drag/auto-rotation). preserve-3d maintient
              l'espace 3D des cartes. */}
          <motion.div
            className="absolute left-1/2 top-1/2 h-0 w-0"
            style={{
              transformStyle: "preserve-3d",
              rotateY: reduced ? 0 : boost,
            }}
          >
          {/* Anneau */}
          <div
            ref={ringRef}
            className="carousel-ring absolute left-1/2 top-1/2 h-0 w-0"
            style={{ transform: "rotateY(0deg)" }}
          >
            {carouselCards.map((card, i) => (
              <div
                key={card.id}
                ref={i === 0 ? firstCardRef : undefined}
                className="carousel-card absolute left-0 top-0 aspect-square w-[var(--card-w)]"
                style={{
                  transform: `rotateY(${i * STEP}deg) translateZ(var(--ring-r, 280px))`,
                  marginLeft: "calc(var(--card-w) / -2)",
                  marginTop: "calc(var(--card-w) / -2)",
                }}
                onClick={() => handleCardClick(card.productSlug)}
              >
                {/* Face avant */}
                <div
                  className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#15171C] shadow-[0_14px_34px_rgba(0,0,0,0.45)] transition-colors hover:border-neon/40"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <ProductImage
                    src={card.image}
                    hex={card.hex}
                    label={card.productName}
                    alt={`${card.productName} — ${card.variantName}`}
                    size="md"
                    className="aspect-square w-full"
                  />
                  <div className="flex flex-1 flex-col justify-center gap-1.5 px-3 pb-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full border border-white/25"
                        style={{ background: card.hex }}
                      />
                      <span className="truncate text-xs font-medium text-foreground/85">
                        {card.variantName}
                      </span>
                    </div>
                    <p className="truncate text-[11px] leading-tight text-foreground/55">
                      {card.productName}
                    </p>
                    <p className="text-sm font-semibold text-neon">
                      {formatChf(card.priceCents)}
                    </p>
                  </div>
                </div>
                {/* Dos */}
                <div
                  className="absolute inset-0 flex items-center justify-center rounded-2xl border border-arena bg-arena"
                  style={{
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                  }}
                >
                  <span className="text-6xl font-light text-neon/70">E.</span>
                </div>
              </div>
            ))}
          </div>
          </motion.div>
        </div>

        {/* Contrôles : flèches + points */}
        <div className="mt-8 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => snapBy(-1)}
            aria-label="Produit précédent"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-foreground/70 transition-colors hover:border-neon/60 hover:text-neon"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Position du carrousel">
            {carouselCards.map((card, i) => (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={i === activeIndex}
                aria-label={`Voir ${card.productName} — ${card.variantName}`}
                onClick={() => snapTo(-i * STEP)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === activeIndex
                    ? "w-6 bg-neon"
                    : "w-2 bg-white/15 hover:bg-white/35"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => snapBy(1)}
            aria-label="Produit suivant"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-foreground/70 transition-colors hover:border-neon/60 hover:text-neon"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Panneau info du produit actif */}
        <div
          key={active.id}
          className="mt-8 flex flex-col items-center gap-3 text-center"
        >
          <p className="text-sm font-semibold text-foreground md:text-base">
            {active.productName}{" "}
            <span className="text-foreground/55">— {active.variantName}</span>
          </p>
          <p className="text-lg font-semibold text-neon">
            {formatChf(active.priceCents)}
          </p>
          <button
            type="button"
            onClick={() => openProduct(active.productSlug)}
            className="min-h-[44px] rounded-xl bg-neon px-6 py-3 text-sm font-semibold text-arena transition-colors hover:bg-neon-soft"
          >
            Voir la fiche
          </button>
        </div>
      </div>
    </section>
  );
}
