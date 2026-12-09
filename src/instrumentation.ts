/**
 * Hook de démarrage Next.js — exécuté une fois par process serveur,
 * AVANT la première requête (y compris en build standalone Hostinger).
 *
 * Garantit que la base SQLite est utilisable : dossier présent, table
 * Order créée si absente. C'est le filet de sécurité qui rend l'erreur
 * « Erreur serveur lors de l'enregistrement » impossible quand le
 * serveur démarre sans que `prisma db push` ait été exécuté.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { ensureDatabaseReady } = await import("@/lib/db-bootstrap");
  await ensureDatabaseReady();
}
