import pg from "pg";
import { config } from "../config.js";

export const pool = new pg.Pool({ connectionString: config.database.url });

export async function closeDatabase() {
  await pool.end();
}
