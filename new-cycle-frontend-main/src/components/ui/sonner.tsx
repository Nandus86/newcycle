"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          success: "toast-success",
          error: "toast-error",
        },
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          // Success toast (verde)
          "--success-bg": "oklch(0.95 0.05 145)",
          "--success-text": "oklch(0.3 0.15 145)",
          "--success-border": "oklch(0.65 0.18 145)",
          // Error toast (vermelho)
          "--error-bg": "oklch(0.95 0.08 25)",
          "--error-text": "oklch(0.4 0.2 25)",
          "--error-border": "oklch(0.577 0.245 27.325)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
