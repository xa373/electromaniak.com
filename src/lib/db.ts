import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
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
 * chaque enregistrement échoue (Error code 14) alors que le site
 * s'affiche normalement.
 *
 * Correctif : chaîne de repli automatique —
 *   1. DATABASE_URL telle que configurée,
 *   2. data/em.db du répertoire de démarrage (dossier de l'application),
 *   3. /tmp/electromaniak/em.db (dernier recours, p. ex. fs runtime readOnly).
 * Chaque candidat est SONDé réellement : dossier inscriptible (mkdir +
 * fichier témoin écrit/supprimé) ET, si le fichier de base existe déjà,
 * ouvrable en lecture/écriture (cas « fichier créé par un autre
 * utilisateur lors du build »). Le premier candidat utilisable gagne ;
 * /api/health et les messages de commande affichent le repli + la cause.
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

/** Le chemin de base est-il utilisable ? Dossier inscriptible + fichier ouvrable. */
function isUsableDbPath(dbPath: string): { ok: boolean; reason: string | null } {
  const dir = dirname(dbPath);
  if (!isWritableDir(dir)) {
    return {
      ok: false,
      reason: `dossier ${dir} inexistant ou non accessible en écriture`,
    };
  }
  if (existsSync(dbPath)) {
    try {
      // Ouvre en lecture/écriture SANS écrire : détecte un fichier de base
      // créé par un autre utilisateur (build root) ou en lecture seule.
      const fd = openSync(dbPath, "r+");
      closeSync(fd);
    } catch {
      return {
        ok: false,
        reason: `fichier ${dbPath} existant mais non ouvrable en lecture/écriture (droits ?)`,
      };
    }
  }
  return { ok: true, reason: null };
}

function defaultDbUrl(): string {
  return `file:${process.cwd()}/data/em.db`;
}

function lastResortDbUrl(): string {
  return `file:${join(tmpdir(), "electromaniak/em.db")}`;
}

export interface DbPathInfo {
  /** DATABASE_URL telle que configurée dans l'environnement (null si absente). */
  requested: string | null;
  /** URL réellement utilisée par le client Prisma (après repli éventuel). */
  effective: string;
  /** Raison du repli automatique (null si la configuration est utilisée telle quelle). */
  fallbackReason: string | null;
}

/** Résout DATABASE_URL une seule fois : sondes d'écriture + repli si besoin. */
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

  // Chaîne de repli (déduupliquée, ordre de priorité conservé)
  const candidates = Array.from(
    new Set([info.effective, defaultDbUrl(), lastResortDbUrl()])
  );
  const failures: string[] = [];

  for (const url of candidates) {
    const path = sqliteFilePath(url);
    if (!path) break; // URL non-fichier : laissons Prisma la gérer telle quelle
    const probe = isUsableDbPath(path);
    if (probe.ok) {
      if (url !== info.effective) {
        info.fallbackReason = `DATABASE_URL (${info.effective}) inutilisable — ${
          failures[0] ?? "dossier non accessible en écriture"
        } — repli automatique sur ${path}`;
        console.error("[db]", info.fallbackReason);
        process.env.DATABASE_URL = url;
        info.effective = url;
      }
      return info;
    }
    failures.push(probe.reason ?? "raison inconnue");
  }

  // Aucun candidat utilisable : on garde la configuration d'origine,
  // l'erreur sera rapportée par /api/health et le toast de commande.
  console.error(
    "[db] AUCUN emplacement utilisable pour la base SQLite :",
    failures.join(" ; ")
  );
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
