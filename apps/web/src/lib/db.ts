import postgres from "postgres";

type Database = ReturnType<typeof postgres>;

const globalForDatabase = globalThis as typeof globalThis & {
  sentinelDatabase?: Database;
};

export function getDatabase(): Database {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to access SentinelX data.");
  }

  if (!globalForDatabase.sentinelDatabase) {
    globalForDatabase.sentinelDatabase = postgres(connectionString, {
      max: process.env.NODE_ENV === "development" ? 5 : 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  }

  return globalForDatabase.sentinelDatabase;
}
