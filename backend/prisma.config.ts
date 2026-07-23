import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Untuk migrate, Prisma CLI butuh direct connection (bukan pooler)
    url: env("DIRECT_URL"),
  },
});