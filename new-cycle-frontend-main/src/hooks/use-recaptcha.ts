"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { envClient } from "@/lib/env.client";
import type { RecaptchaAction } from "@/lib/recaptcha-actions";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string },
      ) => Promise<string>;
    };
  }
}

const SCRIPT_ID = "recaptcha-v3-script";

function loadRecaptchaScript(siteKey: string) {
  if (typeof document === "undefined") {
    return;
  }

  const existingScript = document.getElementById(SCRIPT_ID);
  if (existingScript) {
    return;
  }

  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
}

export function useRecaptcha(action: RecaptchaAction) {
  const siteKey = envClient.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const isRecaptchaEnabled = useMemo(() => Boolean(siteKey), [siteKey]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isRecaptchaEnabled) {
      return;
    }

    loadRecaptchaScript(siteKey!);

    const readyInterval = window.setInterval(() => {
      if (window.grecaptcha) {
        window.grecaptcha.ready(() => {
          setIsReady(true);
        });
        window.clearInterval(readyInterval);
      }
    }, 100);

    return () => {
      window.clearInterval(readyInterval);
    };
  }, [isRecaptchaEnabled, siteKey]);

  const executeRecaptcha = useCallback(async () => {
    if (!isRecaptchaEnabled || !siteKey) {
      throw new Error("reCAPTCHA não configurado");
    }

    await new Promise<void>((resolve, reject) => {
      if (!window.grecaptcha) {
        reject(new Error("Biblioteca do reCAPTCHA indisponível"));
        return;
      }

      window.grecaptcha.ready(() => resolve());
    });

    return window.grecaptcha!.execute(siteKey, { action });
  }, [action, isRecaptchaEnabled, siteKey]);

  return {
    executeRecaptcha,
    isRecaptchaReady: isReady,
    isRecaptchaEnabled,
  };
}
