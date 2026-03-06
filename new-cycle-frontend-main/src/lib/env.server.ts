import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  SERVER_TOKEN: z.string(),
  BACKEND_ENDPOINT: z.string(),
  GMAIL_CLIENT_ID: z.string(),
  GMAIL_CLIENT_SECRET: z.string(),
  GMAIL_REFRESH_TOKEN: z.string(),
  GMAIL_FROM: z.string().email(),
  ADMIN_EMAIL: z.string().email(),
  RECAPTCHA_SECRET_KEY: z.string().optional(),
  CLOUDFLARE_ZONE_ID: z.string().optional(),
  CLOUDFLARE_API_TOKEN: z.string().optional(),
});

const parsed = serverSchema.safeParse({
  NODE_ENV: process.env.NODE_ENV,
  SERVER_TOKEN: process.env.SERVER_TOKEN,
  BACKEND_ENDPOINT: process.env.BACKEND_ENDPOINT,
  GMAIL_CLIENT_ID: process.env.GMAIL_CLIENT_ID,
  GMAIL_CLIENT_SECRET: process.env.GMAIL_CLIENT_SECRET,
  GMAIL_REFRESH_TOKEN: process.env.GMAIL_REFRESH_TOKEN,
  GMAIL_FROM: process.env.GMAIL_FROM,
  ADMIN_EMAIL: process.env.ADMIN_EMAIL,
  RECAPTCHA_SECRET_KEY: process.env.RECAPTCHA_SECRET_KEY,
  CLOUDFLARE_ZONE_ID: process.env.CLOUDFLARE_ZONE_ID,
  CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
});

if (!parsed.success) {
  console.error("❌ Env (server) inválida:", parsed.error.format());
  throw new Error("Env (server) inválida. Veja os logs acima.");
}

export const envServer = parsed.data;

export type EnvServer = z.infer<typeof serverSchema>;
