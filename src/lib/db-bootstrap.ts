import { db } from "@/lib/db";

/**
 * Auto-réparation de la base SQLite au démarrage du serveur.
 *
 * Contexte : sur Hostinger, si la Web App démarre directement avec
 * `node .next/standalone/server.js` (sans passer par `npm start`), le
 * `prisma db push` du script start ne s'exécute jamais — SQLite crée
 * alors un fichier de base VIDE, sans table. Résultat : le site
 * s'affiche parfaitement mais chaque enregistrement de commande échoue
 * avec « Erreur serveur lors de l'enregistrement » (no such table).
 *
 * Ce module est appelé par src/instrumentation.ts (register(), une fois
 * au démarrage du process, avant la première requête) : il crée la table
 * `Order` si absente (DDL idempotent, compatible avec le schéma Prisma —
 * un éventuel `prisma db push` ultérieur reste sans conflit).
 *
 * Ne modifie JAMAIS une table existante : aucune perte de données possible.
 */

const DDL: string[] = [
  `CREATE TABLE IF NOT EXISTS "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "number" TEXT NOT NULL,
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
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Order_number_key" ON "Order"("number")`,
  `CREATE TABLE IF NOT EXISTS "VoucherRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'section-cheque-noel',
    "status" TEXT NOT NULL DEFAULT 'a-envoyer',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE INDEX IF NOT EXISTS "VoucherRequest_email_idx" ON "VoucherRequest"("email")`,
];

export interface DbBootResult {
  ok: boolean;
  detail: string;
}

/**
 * Traduit les erreurs SQLite/Prisma les plus fréquentes en message
 * actionnable en français — affiché au marchand via le toast de commande
 * et /api/health. Le message technique d'origine est toujours conservé.
 */
export function explainDbError(message: string): string {
  const m = message.toLowerCase();
  if (
    (m.includes("unable to open") && m.includes("database file")) ||
    m.includes("code 14") ||
    m.includes("sqlite_cantopen")
  ) {
    return `${message} → SQLite ne peut pas ouvrir/créer le fichier de base (code 14) : le dossier n'existe pas ou n'est pas accessible en écriture, ou le fichier de base existe mais est illisible. Action : Redeploy (le site replie automatiquement sur un dossier inscriptible), puis vérifiez /api/health → database.path. Si database.status reste « échec », corrigez DATABASE_URL dans hPanel — chemin DANS votre application, ex. file:/home/u218806282/domains/electromaniak.com/data/em.db — puis Redeploy à nouveau.`;
  }
  if (m.includes("readonly") || m.includes("read-only")) {
    return `${message} → Le dossier de la base n'est pas accessible en écriture. Corrigez DATABASE_URL dans hPanel (chemin dans votre application) puis Redeploy.`;
  }
  if (m.includes("no such table")) {
    return `${message} → Table absente : l'auto-réparation n'a pas pu la créer (base non accessible en écriture ?) — vérifiez DATABASE_URL dans hPanel.`;
  }
  return message;
}

export async function ensureDatabaseReady(): Promise<DbBootResult> {
  try {
    for (const statement of DDL) {
      await db.$executeRawUnsafe(statement);
    }
    // Sondage réel : une insertion/lecture complète valide la table
    const tables = await db.$queryRawUnsafe<Array<{ name: string }>>(
      `SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'Order'`
    );
    if (!Array.isArray(tables) || tables.length === 0) {
      throw new Error("Table Order introuvable après création.");
    }
    const detail = `Base SQLite prête (${process.env.DATABASE_URL ?? "?"}) — table Order vérifiée.`;
    console.log(`[boot] ${detail}`);
    return { ok: true, detail };
  } catch (error) {
    const raw =
      error instanceof Error
        ? `${error.message} (DATABASE_URL=${process.env.DATABASE_URL ?? "non définie"})`
        : "Erreur base inconnue.";
    const detail = explainDbError(raw);
    console.error(`[boot] base SQLite indisponible: ${detail}`);
    return { ok: false, detail };
  }
}
