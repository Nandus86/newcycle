"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "lgpd-consent";

type ConsentStatus = "accepted" | "rejected" | "dismissed";

interface UseLgpdConsentReturn {
  status: ConsentStatus | null;
  isChecked: boolean;
  accept: () => void;
  reject: () => void;
  dismiss: () => void;
}

export function useLgpdConsent(): UseLgpdConsentReturn {
  const [status, setStatus] = useState<ConsentStatus | null>(null);
  const [isChecked, setIsChecked] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (
      storedValue === "accepted" ||
      storedValue === "rejected" ||
      storedValue === "dismissed"
    ) {
      setStatus(storedValue);
      setIsChecked(true);
      return;
    }

    if (storedValue === "true") {
      setStatus("accepted");
      setIsChecked(true);
      return;
    }

    if (storedValue === "false") {
      setStatus("rejected");
      setIsChecked(true);
      return;
    }

    // Se não encontrou nenhum valor, também marca como verificado
    setIsChecked(true);
  }, []);

  const accept = () => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, "accepted");
    setStatus("accepted");
  };

  const reject = () => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, "rejected");
    setStatus("rejected");
  };

  const dismiss = () => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, "dismissed");
    setStatus("dismissed");
  };

  return { status, isChecked, accept, reject, dismiss };
}
