import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

function sqliteFilePath(): string {
  const url = process.env.DATABASE_URL ?? "file:./data/em.db";

  if (!url.startsWith("file:")) {
    throw new Error("DATABASE_URL must use the SQLite file: format");
  }

  const raw = url.slice("file:".length);
  const decoded = decodeURIComponent(raw);
  return decoded.startsWith("/") ? decoded : resolve(process.cwd(), decoded);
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

  // Import Prisma only after the SQLite directory exists.
  const { db } = await import("@/lib/db");
  await db.order.findFirst({ select: { id: true } });

  if (!path) throw new Error("SQLite database path is empty");
}
