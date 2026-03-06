import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["dev", "test", "production"]).default("production"),
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  SERVER_TOKEN: z.string(),
  ADMIN_EMAIL: z.email().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  SPACES_BUCKET: z.string(),
  SPACES_CDN_ENDPOINT: z.string(),
  SPACES_ENDPOINT: z.string(),
  SPACES_REGION: z.string().optional().default("us-east-1"),
  SPACES_URL_TTL: z.coerce.number().optional().default(900),
  SPACES_KEY: z.string(),
  SPACES_SECRET: z.string(),
});

const _env = envSchema.safeParse(process.env);

if (_env.success === false) {
  console.error("❌ Invalid environment variables", _env.error.message);

  throw new Error("Invalid environment variables.");
}

export const env = _env.data;
