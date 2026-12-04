import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";
import postgres from "postgres";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(fileURLToPath(new URL("../", import.meta.url)));

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run database migrations.");
}

const sql = postgres(connectionString, { max: 1 });
const migrationsDirectory = fileURLToPath(new URL("../db/migrations/", import.meta.url));

try {
  await sql`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  const migrationNames = (await readdir(migrationsDirectory))
    .filter((name) => name.endsWith(".sql"))
    .sort();

  for (const name of migrationNames) {
    const [existing] = await sql`SELECT name FROM schema_migrations WHERE name = ${name}`;
    if (existing) {
      console.log(`Already applied: ${name}`);
      continue;
    }

    const migration = await readFile(new URL(`../db/migrations/${name}`, import.meta.url), "utf8");
    await sql.begin(async (transaction) => {
      await transaction.unsafe(migration);
      await transaction`INSERT INTO schema_migrations (name) VALUES (${name})`;
    });
    console.log(`Applied: ${name}`);
  }
} finally {
  await sql.end();
}
