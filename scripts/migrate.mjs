import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  console.error("Missing DATABASE_URL environment variable.");
  process.exit(1);
}

const migrationsDir = path.resolve(process.cwd(), "db", "migrations");
const files = fs
  .readdirSync(migrationsDir)
  .filter((name) => name.endsWith(".sql"))
  .sort();

if (files.length === 0) {
  console.log("No SQL migration files found.");
  process.exit(0);
}

const sql = neon(databaseUrl);

for (const file of files) {
  const filePath = path.join(migrationsDir, file);
  const content = fs.readFileSync(filePath, "utf8");
  const statements = content
    .split(";")
    .map((chunk) =>
      chunk
        .split(/\r?\n/)
        .filter((line) => !line.trim().startsWith("--"))
        .join("\n")
        .trim()
    )
    .filter((stmt) => stmt.length > 0);

  console.log(`Applying migration: ${file} (${statements.length} statements)`);
  for (const statement of statements) {
    await sql.query(statement);
  }
}

console.log("All migrations applied successfully.");
