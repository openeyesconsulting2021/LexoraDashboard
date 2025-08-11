import { defineConfig } from "drizzle-kit";
//export const URL = "postgresql://oec_root:root@localhost:5432/lexoracase_db";
export const URL =
  "postgresql://oec_root:root@localhost:5432/lexoracase_db?options=-c%20search_path=oec_root";

if (!URL) {
  throw new Error("DATABASE_URL, ensure the database is provisioned");
}

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: URL,
  },
});
