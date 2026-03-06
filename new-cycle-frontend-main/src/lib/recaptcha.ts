import { envServer } from "@/lib/env.server";

const RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";
const RECAPTCHA_MIN_SCORE = 0.5;

interface RecaptchaVerifyResponse {
  success: boolean;
  score?: number;
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  "error-codes"?: string[];
}

export function isRecaptchaConfigured() {
  return Boolean(envServer.RECAPTCHA_SECRET_KEY);
}

export async function verifyRecaptchaToken(
  token: string | undefined,
  expectedAction?: string,
) {
  if (!isRecaptchaConfigured()) {
    return;
  }

  if (!token) {
    throw new Error("Token do reCAPTCHA ausente");
  }

  const params = new URLSearchParams({
    secret: envServer.RECAPTCHA_SECRET_KEY!,
    response: token,
  });

  const response = await fetch(RECAPTCHA_VERIFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Não foi possível validar o reCAPTCHA");
  }

  const payload = (await response.json()) as RecaptchaVerifyResponse;

  if (!payload.success) {
    console.error("Erro no reCAPTCHA:", payload["error-codes"]);
    throw new Error("Validação do reCAPTCHA falhou");
  }

  if (expectedAction && payload.action && payload.action !== expectedAction) {
    throw new Error("Ação do reCAPTCHA não corresponde ao esperado");
  }

  if (
    typeof payload.score === "number" &&
    payload.score < RECAPTCHA_MIN_SCORE
  ) {
    throw new Error("Pontuação do reCAPTCHA abaixo do mínimo");
  }

  return payload;
}
