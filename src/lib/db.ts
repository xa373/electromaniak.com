import { mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { PrismaClient } from "@prisma/client";

/**
 * Résolution robuste du chemin de la base SQLite — calculée UNE SEULE
 * FOIS par process (garde globalThis, même principe que le singleton
 * Prisma) pour rester exacte quel que soit le mode de compilation.
 *
 * Cause racine du bug « Impossible d'enregistrer la commande » observé sur
 * Hostinger : DATABASE_URL mal recopiée (ex. file:///data/em.db) — le
 * dossier /data à la racine du serveur n'est pas accessible en écriture
 * pour l'application. SQLite ne peut alors ni créer ni ouvrir la base :
 * chaque enregistrement échoue (500) alors que le site s'affiche normalement.
 *
 * Correctif : avant d'instancier Prisma, on sonde le dossier cible
 * (création + écriture/suppression d'un fichier témoin). S'il n'est pas
 * inscriptible, repli AUTOMATIQUE sur <répertoire de démarrage>/data/em.db
 * (dossier de l'application, toujours inscriptible) — le site fonctionne
 * immédiatement, et /api/health affiche le repli + la cause.
 *
 * Si la variable est absente (démarrage sans les variables hPanel), repli
 * sur ./data/em.db relatif au répertoire de démarrage (absolu obligatoire :
 * Prisma résout les chemins relatifs par rapport au schéma généré).
 */

/** Extrait le chemin POSIX d'une URL Prisma SQLite (file:/… ou file:///…). */
function sqliteFilePath(dbUrl: string): string | null {
  if (!dbUrl.startsWith("file:")) return null;
  const raw = dbUrl.slice("file:".length).split("?")[0] ?? "";
  if (!raw || raw === ":memory:") return null;
  // file:///data/em.db → /data/em.db (les doubles slashes initiaux sont
  // normalisés ; les chemins relatifs sont conservés tels quels).
  return raw.startsWith("/") ? raw.replace(/^\/{2,}/, "/") : raw;
}

/** Le dossier peut-il réellement accueillir la base ? (mkdir + témoin écrit/supprimé) */
function isWritableDir(dir: string): boolean {
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    /* existe peut-être déjà — le témoin tranchera */
  }
  try {
    const probe = join(dir, `.write-probe-${process.pid}`);
    writeFileSync(probe, "x");
    unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

function defaultDbUrl(): string {
  return `file:${process.cwd()}/data/em.db`;
}

export interface DbPathInfo {
  /** DATABASE_URL telle que configurée dans l'environnement (null si absente). */
  requested: string | null;
  /** URL réellement utilisée par le client Prisma (après repli éventuel). */
  effective: string;
  /** Raison du repli automatique (null si la configuration est utilisée telle quelle). */
  fallbackReason: string | null;
}

/** Résout DATABASE_URL une seule fois : sonde d'écriture + repli si besoin. */
function resolveDbPath(): DbPathInfo {
  const requestedUrl = process.env.DATABASE_URL ?? null;
  if (!requestedUrl) {
    process.env.DATABASE_URL = defaultDbUrl();
    console.warn("[db] DATABASE_URL absente — repli sur", process.env.DATABASE_URL);
  }

  const info: DbPathInfo = {
    requested: requestedUrl,
    effective: process.env.DATABASE_URL as string,
    fallbackReason: null,
  };

  const configuredPath = sqliteFilePath(info.effective);
  if (configuredPath) {
    const dir = dirname(configuredPath);
    if (!isWritableDir(dir)) {
      const fallback = defaultDbUrl();
      if (fallback !== info.effective) {
        info.fallbackReason = `DATABASE_URL (${info.effective}) pointe vers un dossier non accessible en écriture (${dir}) — repli automatique sur ${sqliteFilePath(fallback)}`;
        console.error("[db]", info.fallbackReason);
        process.env.DATABASE_URL = fallback;
        info.effective = fallback;
        isWritableDir(dirname(sqliteFilePath(fallback) ?? ""));
      }
    }
  }
  return info;
}

const globalForDbPath = globalThis as unknown as {
  __emDbPathInfo?: DbPathInfo;
};

export const dbPathInfo: DbPathInfo =
  globalForDbPath.__emDbPathInfo ??
  (globalForDbPath.__emDbPathInfo = resolveDbPath());

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "production" ? [] : ["query"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
