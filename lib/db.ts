import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export class DatabaseConfigError extends Error {
  constructor(message = "DATABASE_URL is not configured") {
    super(message);
    this.name = "DatabaseConfigError";
  }
}

let cachedClient: NeonQueryFunction<false, false> | null = null;
let cachedUrl: string | null = null;

/**
 * Returns a reusable Neon serverless SQL query function for server-side routes.
 */
export function getDb(): NeonQueryFunction<false, false> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new DatabaseConfigError();
  }

  if (cachedClient && cachedUrl === databaseUrl) {
    return cachedClient;
  }

  cachedClient = neon(databaseUrl);
  cachedUrl = databaseUrl;
  return cachedClient;
}
