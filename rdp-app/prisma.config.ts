import { defineConfig, env } from "prisma/config";

// Prisma 7 : la configuration (chemin du schéma, URL de migration, seed) vit ici.
// On charge .env manuellement (Prisma 7 ne le fait plus automatiquement).
try {
  process.loadEnvFile();
} catch {
  // Pas de fichier .env (ex. en production, variables déjà présentes) : on ignore.
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: env("DATABASE_URL"),
  },
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});
