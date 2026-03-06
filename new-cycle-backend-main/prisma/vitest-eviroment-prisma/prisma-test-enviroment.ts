import "dotenv/config";
import type { Environment } from "vitest";
import { randomUUID } from "node:crypto";
import { execSync } from "node:child_process";
import { prisma } from "@/config/prisma.ts";

function generateTestDatabaseUrl(schema: string) {
  if (!process.env.DATABASE_URL) {
    throw new Error("Please provide a DATABASE_URL environment variable");
  }

  const url = new URL(process.env.DATABASE_URL);

  url.searchParams.set("schema", schema);
  return url.toString();
}

export default <Environment>{
  name: "prisma",
  transformMode: "ssr",
  async setup() {
    const schema = randomUUID();
    const databaseUrl = generateTestDatabaseUrl(schema);

    const originalDatabaseUrl = process.env.DATABASE_URL;
    process.env.DATABASE_URL = databaseUrl;

    try {
      await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);

      execSync(`npx prisma generate`, { stdio: "inherit" });
      execSync(`npx prisma db push --force-reset`, { stdio: "inherit" });
      execSync(`tsx prisma/seed.ts`, { stdio: "inherit" });
    } catch (error) {
      console.error("Erro ao configurar banco de dados de teste:", error);
      throw error;
    }

    return {
      async teardown() {
        try {
          await prisma.$executeRawUnsafe(
            `DROP SCHEMA IF EXISTS "${schema}" CASCADE`,
          );
        } catch (error) {
          console.warn("Erro ao limpar schema de teste:", error);
        } finally {
          await prisma.$disconnect();

          if (originalDatabaseUrl) {
            process.env.DATABASE_URL = originalDatabaseUrl;
          }
        }
      },
    };
  },
};
