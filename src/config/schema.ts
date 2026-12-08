// Creates the database tables on first use if they don't exist yet.
// Runs inside the deployed app with its own DATABASE_URL, so a fresh
// database (e.g. a new Vercel/Neon instance) works without a manual step.
// Disable with AUTO_MIGRATE=false.
import fs from "fs";
import path from "path";
import pool from "./database";

let schemaPromise: Promise<void> | null = null;

const findSchemaFile = (): string => {
  const candidates = [
    path.join(process.cwd(), "database-schema.sql"),
    path.join(__dirname, "../../database-schema.sql"),
    path.join(__dirname, "../../../database-schema.sql"),
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error("database-schema.sql not found");
  }
  return found;
};

const applySchema = async (): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Serialize concurrent cold starts so the schema is applied once
    await client.query("SELECT pg_advisory_xact_lock(727274001)");
    const { rows } = await client.query(
      "SELECT to_regclass('public.users') IS NOT NULL AS exists"
    );
    if (!rows[0].exists) {
      console.log("🛠️ Database is empty, applying schema...");
      await client.query(fs.readFileSync(findSchemaFile(), "utf8"));
      console.log("✅ Database schema applied");
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};

export const ensureSchema = (): Promise<void> => {
  if (process.env.AUTO_MIGRATE === "false" || !process.env.DATABASE_URL) {
    return Promise.resolve();
  }
  if (!schemaPromise) {
    schemaPromise = applySchema().catch((error) => {
      schemaPromise = null; // retry on the next request
      throw error;
    });
  }
  return schemaPromise;
};
