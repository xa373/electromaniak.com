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

export async function ensureDatabaseReady(): Promise<void> {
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
}
