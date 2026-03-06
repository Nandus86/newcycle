import { z } from "zod";

const clientSchema = z.object({
  NEXT_PUBLIC_SPACE_ENDPOINT: z.string(),
  NEXT_PUBLIC_WHATSAPP: z.string(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  NEXT_PUBLIC_GTM_ID: z.string().optional(),
  NEXT_PUBLIC_FACEBOOK_PIXEL_ID: z.string().optional(),
  NEXT_PUBLIC_RECAPTCHA_SITE_KEY: z.string().optional(),
});

const parsed = clientSchema.safeParse({
  NEXT_PUBLIC_SPACE_ENDPOINT: process.env.NEXT_PUBLIC_SPACE_ENDPOINT,
  NEXT_PUBLIC_WHATSAPP: process.env.NEXT_PUBLIC_WHATSAPP,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_GTM_ID: process.env.NEXT_PUBLIC_GTM_ID,
  NEXT_PUBLIC_FACEBOOK_PIXEL_ID: process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID,
  NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY,
});

if (!parsed.success) {
  console.error("❌ Env (client) inválida:", parsed.error.format());
  throw new Error("Env (client) inválida. Veja os logs acima.");
}

export const envClient = parsed.data;

export type EnvClient = z.infer<typeof clientSchema>;
