import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

function sqliteFilePath(): string {
  const url = process.env.DATABASE_URL ?? "file:./data/em.db";
  if (!url.startsWith("file:")) throw new Error("DATABASE_URL must use the SQLite file: format");
  const raw = decodeURIComponent(url.slice("file:".length));
  return raw.startsWith("/") ? raw : resolve(process.cwd(), raw);
}

export function dbPathInfo() {
  const path = sqliteFilePath();
  return { path, directory: dirname(path) };
}

export function explainDbError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Résultat du démarrage base — contrat attendu par GET /api/health. */
export interface DatabaseBootResult {
  /** true si dossier + tables + lecture de contrôle sont opérationnels. */
  ok: boolean;
  /** Détail lisible (français) affiché dans database.detail — sans secret. */
  detail: string;
}

/**
 * Prépare la base SQLite : dossier présent, tables « Order » et
 * « VoucherRequest » créées si absentes, lecture de contrôle.
 * NE LÈVE JAMAIS : renvoie toujours { ok, detail } afin que
 * /api/health (et le hook register d'instrumentation) puissent
 * dégrader proprement au lieu de planter en 500.
 */
export async function ensureDatabaseReady(): Promise<DatabaseBootResult> {
  try {
    const { path, directory } = dbPathInfo();
    mkdirSync(directory, { recursive: true });

    const { db } = await import("@/lib/db");

    await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "Order" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "number" TEXT NOT NULL UNIQUE,
      "customerName" TEXT NOT NULL,
      "customerEmail" TEXT NOT NULL,
      "customerPhone" TEXT NOT NULL DEFAULT '',
      "address" TEXT NOT NULL,
      "zip" TEXT NOT NULL,
      "city" TEXT NOT NULL,
      "country" TEXT NOT NULL,
      "notes" TEXT NOT NULL DEFAULT '',
      "paymentMethod" TEXT NOT NULL DEFAULT 'rib',
      "itemsJson" TEXT NOT NULL,
      "totalCents" INTEGER NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'nouvelle',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" DATETIME NOT NULL
    )`);

    await db.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "VoucherRequest" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "email" TEXT NOT NULL,
      "source" TEXT NOT NULL DEFAULT 'section-cheque-noel',
      "status" TEXT NOT NULL DEFAULT 'a-envoyer',
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    await db.order.findFirst({ select: { id: true } });
    if (!path) throw new Error("SQLite database path is empty");

    return {
      ok: true,
      detail: "Base SQLite prête — tables « Order » et « VoucherRequest » vérifiées.",
    };
  } catch (error) {
    return { ok: false, detail: explainDbError(error) };
  }
}
