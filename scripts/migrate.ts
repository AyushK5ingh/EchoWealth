// Applies database-schema.sql to the database in DATABASE_URL.
// Usage: npm run build && DATABASE_URL=postgres://... npm run migrate
import fs from "fs";
import path from "path";
import { Client } from "pg";
import dotenv from "dotenv";

dotenv.config();

const main = async (): Promise<void> => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  const isLocal = /localhost|127\.0\.0\.1/.test(connectionString);
  const client = new Client({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });
  await client.connect();

  try {
    const { rows } = await client.query(
      "SELECT to_regclass('public.users') IS NOT NULL AS exists"
    );
    if (rows[0].exists) {
      console.log("Schema already applied (users table exists). Nothing to do.");
      return;
    }

    const schemaPath = path.resolve(__dirname, "../../database-schema.sql");
    const sql = fs.readFileSync(schemaPath, "utf8");

    await client.query("BEGIN");
    await client.query(sql);
    await client.query("COMMIT");
    console.log("Schema applied successfully.");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }
};

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
