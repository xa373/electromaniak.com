import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { PrismaClient } from '@prisma/client'

// Déploiement serveur : DATABASE_URL=file:/chemin/em.db — SQLite ne crée pas
// les dossiers parents, on s'en charge ici (idempotent, silencieux).
// Si la variable est absente (démarrage sans les variables hPanel), repli
// sur ./data/em.db relatif au répertoire de démarrage (absolu obligatoire :
// Prisma résout les chemins relatifs par rapport au schéma généré).
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = `file:${process.cwd()}/data/em.db`
  console.warn('[db] DATABASE_URL absente — repli sur', process.env.DATABASE_URL)
}
const dbUrl = process.env.DATABASE_URL
if (dbUrl?.startsWith('file:')) {
  const raw = dbUrl.slice('file:'.length)
  if (raw && !raw.startsWith(':memory:') && !raw.includes('?')) {
    try {
      mkdirSync(dirname(raw), { recursive: true })
    } catch {
      /* ignoré : le dossier existe déjà ou n'est pas accessible en build */
    }
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? [] : ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db