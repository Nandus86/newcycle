"use client";

import { useEffect, useRef } from "react";
import { pushGtmEvent, trackFacebookEvent } from "@/lib/analytics";

interface ObrigadoTrackingProps {
  quoteId: string;
}

export function ObrigadoTracking({ quoteId }: ObrigadoTrackingProps) {
  const hasTrackedRef = useRef(false);

  useEffect(() => {
    if (!quoteId || hasTrackedRef.current) {
      return;
    }

    hasTrackedRef.current = true;

    pushGtmEvent({
      event: "conversion",
      leadType: "quote",
      quoteId,
    });
    trackFacebookEvent("Lead", {
      content_ids: [quoteId],
      content_type: "quote",
    });
  }, [quoteId]);

  return null;
}
