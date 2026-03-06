"use client";

import Link from "next/link";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLgpdConsent } from "@/hooks/use-lgpd-consent";

export function LgpdBanner() {
  const { status, isChecked, accept, reject, dismiss } = useLgpdConsent();

  // Só mostra o banner quando já foi verificado E não há resposta
  if (
    isChecked &&
    status !== "accepted" &&
    status !== "rejected" &&
    status !== "dismissed"
  ) {
    return (
      <section
        role="dialog"
        aria-live="polite"
        aria-label="Aviso de consentimento LGPD"
        className="fixed right-6 bottom-6 left-6 z-50 rounded-2xl border border-zinc-200 bg-white/95 px-6 py-4 shadow-lg backdrop-blur sm:right-auto sm:w-full sm:max-w-md sm:px-5"
      >
        <div className="flex flex-col gap-4 text-sm text-zinc-700">
          <div className="flex items-start gap-3">
            <p className="leading-relaxed">
              Utilizamos cookies para oferecer uma experiência personalizada e
              analisar o uso do site. Ao continuar, você concorda com a nossa{" "}
              <Link
                href="/politicas-de-privacidade"
                className="text-teal-700 underline-offset-4 hover:underline"
              >
                Política de Privacidade
              </Link>
              .
            </p>

            <button
              type="button"
              onClick={dismiss}
              aria-label="Fechar aviso de cookies"
              className="ml-auto shrink-0 rounded-md p-1 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              size="sm"
              className="w-full rounded-md px-5 sm:w-auto sm:flex-1"
              onClick={accept}
              aria-label="Aceitar uso de cookies"
            >
              Aceitar
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-full rounded-md px-5 sm:w-auto sm:flex-1"
              onClick={reject}
              aria-label="Negar uso de cookies"
            >
              Negar
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return null;
}
