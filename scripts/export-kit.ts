/**
 * Export du kit WooCommerce ElectroManiak.
 * Génère dans public/kit/ :
 *   csv/electromaniak-produits.csv   — import produits WooCommerce
 *   legal/*.txt                      — CGV, mentions, confidentialité
 *   images/{slug}/*.jpg              — photos à uploader dans wp-content/uploads/em-import/
 *   logo/electromaniak-logo.svg
 *
 * Run : bun scripts/export-kit.ts
 * Les images de référence proviennent de /public/images/gaming/ (source du site).
 */

import { mkdirSync, writeFileSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import { products, type Product } from "../src/data/products";
import { legalDocs } from "../src/data/legal";

/* ————————————————— Constantes ————————————————— */

const IMG_BASE = "https://wp.electromaniak.com/wp-content/uploads/em-import";
const KIT = join(process.cwd(), "public", "kit");
const SRC_IMAGES = join(process.cwd(), "public", "images", "gaming");

const CATEGORY_LABELS: Record<Product["category"], string> = {
  cockpits: "Cockpits gaming",
  bureaux: "Bureaux PC intégrés",
  meubles: "Meubles gaming",
  accessoires: "Accessoires gaming",
};

/* ————————————————— Utilitaires CSV ————————————————— */

function esc(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function chf(cents: number): string {
  return (cents / 100).toFixed(2);
}

function productDescription(p: Product): string {
  const features = p.features.length
    ? `\n\nPoints clés :\n${p.features.map((f) => `• ${f}`).join("\n")}`
    : "";
  const specs = p.specs.length
    ? `\n\nCaractéristiques :\n${p.specs.map((s) => `• ${s.label} : ${s.value}`).join("\n")}`
    : "";
  const variants = p.variants.length
    ? `\n\nColoris disponibles : ${p.variants.map((v) => v.name).join(", ")}.`
    : "";
  return `${p.description}${features}${specs}${variants}\n\n${p.shortDescription}`;
}

/* ————————————————— Images disponibles ————————————————— */

function productImages(slug: string): string[] {
  const dir = join(SRC_IMAGES, slug);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort();
}

/* ————————————————— CSV produits ————————————————— */

const HEADER = [
  "Type",
  "SKU",
  "Name",
  "Published",
  "Is featured?",
  "Visibility in catalog",
  "Short description",
  "Description",
  "Regular price",
  "Sale price",
  "Categories",
  "Tags",
  "In stock?",
  "Stock",
  "Attribute 1 name",
  "Attribute 1 value(s)",
  "Attribute 1 visible",
  "Images",
];

function productRow(p: Product): string[] {
  const imgs = productImages(p.slug);
  const imageUrls = imgs.map((f) => `${IMG_BASE}/${p.slug}/${f}`).join(", ");
  const variantValues = p.variants.map((v) => v.name).join(", ");
  const tags = p.keywords.join(", ");
  const hasPromo = typeof p.compareAtCents === "number" && p.compareAtCents > p.priceCents;

  return [
    "simple",
    p.slug, // SKU = slug (utilisé par la synchronisation des commandes)
    p.name,
    "1",
    p.featured ? "1" : "0",
    "visible",
    p.shortDescription,
    productDescription(p),
    hasPromo ? chf(p.compareAtCents!) : chf(p.priceCents),
    hasPromo ? chf(p.priceCents) : "",
    CATEGORY_LABELS[p.category],
    tags,
    "1",
    String(p.stock),
    p.variants.length ? "Couleur" : "",
    variantValues,
    p.variants.length ? "1" : "",
    imageUrls,
  ];
}

function buildCsv(): string {
  const lines = [HEADER.map(esc).join(",")];
  for (const p of products) lines.push(productRow(p).map(esc).join(","));
  return lines.join("\n") + "\n";
}

/* ————————————————— Textes légaux ————————————————— */

function legalFilename(key: string): string {
  return {
    cgv: "cgv",
    mentions: "mentions-legales",
    confidentialite: "politique-confidentialite",
  }[key] ?? key;
}

function legalTxt(doc: (typeof legalDocs)[number]): string {
  const body = doc.sections
    .map((s) => `${s.heading.toUpperCase()}\n\n${s.paragraphs.join("\n\n")}`)
    .join("\n\n\n");
  return `${doc.title.toUpperCase()}\nelectromaniak.com — ${doc.label} — version ${doc.updated}\n\n${doc.intro}\n\n${body}\n\nElectroManiak Gaming — pro@electromaniak.com — +41 75 341 43 20\n`;
}

/* ————————————————— Assemblage ————————————————— */

function main(): void {
  mkdirSync(join(KIT, "csv"), { recursive: true });
  mkdirSync(join(KIT, "legal"), { recursive: true });
  mkdirSync(join(KIT, "logo"), { recursive: true });

  // CSV
  writeFileSync(join(KIT, "csv", "electromaniak-produits.csv"), buildCsv(), "utf8");

  // Légaux
  for (const doc of legalDocs) {
    writeFileSync(join(KIT, "legal", `${legalFilename(doc.key)}.txt`), legalTxt(doc), "utf8");
  }

  // Images (structure miroir : images/{slug}/{fichier})
  let copied = 0;
  for (const p of products) {
    const files = productImages(p.slug);
    if (!files.length) continue;
    const dest = join(KIT, "images", p.slug);
    mkdirSync(dest, { recursive: true });
    for (const f of files) {
      copyFileSync(join(SRC_IMAGES, p.slug, f), join(dest, basename(f)));
      copied++;
    }
  }

  // Logo
  const logoSrc = join(process.cwd(), "public", "logo.svg");
  if (existsSync(logoSrc)) copyFileSync(logoSrc, join(KIT, "logo", "electromaniak-logo.svg"));

  // Rapport
  console.log(`CSV   : ${products.length} produits`);
  for (const p of products) {
    console.log(
      `  - ${p.slug.padEnd(28)} ${chf(p.priceCents).padStart(9)} CHF  ${productImages(p.slug).length} img`
    );
  }
  console.log(`Images copiées : ${copied}`);
  console.log(`Légaux : ${legalDocs.map((d) => legalFilename(d.key)).join(", ")}`);
}

main();
