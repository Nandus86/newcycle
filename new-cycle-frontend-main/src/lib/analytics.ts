"use client";

type DataLayerEvent = {
  event: string;
  [key: string]: unknown;
};

declare global {
  interface Window {
    dataLayer?: DataLayerEvent[];
    fbq?: (
      action: "track" | "trackCustom" | string,
      eventName: string,
      parameters?: Record<string, unknown>,
    ) => void;
  }
}

export function pushGtmEvent(payload: DataLayerEvent) {
  if (typeof window === "undefined") {
    return;
  }
  if (!window.dataLayer) {
    window.dataLayer = [];
  }

  window.dataLayer.push(payload);
}

export function trackFacebookEvent(
  eventName: string,
  parameters?: Record<string, unknown>,
  options?: { action?: "track" | "trackCustom" },
) {
  if (typeof window === "undefined") {
    return;
  }

  if (typeof window.fbq !== "function") {
    return;
  }

  const action = options?.action ?? "track";
  window.fbq(action, eventName, parameters);
}
