"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

const INTERNAL_FLAG_KEY = "nc_internal_user";
const PROD_HOSTS = new Set(["www.nikolacehic.xyz", "nikolacehic.xyz"]);

/**
 * Only loads GA4 on production domains and respects a `?internal=1` self-exclusion toggle
 * so localhost, preview deployments, and owner visits never distort conversion metrics.
 */
export function AnalyticsGate({ gaId }: { gaId: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("internal") === "1") {
        window.localStorage.setItem(INTERNAL_FLAG_KEY, "1");
        params.delete("internal");
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ""}${window.location.hash}`;
        window.history.replaceState({}, "", nextUrl);
        return;
      }
      if (params.get("internal") === "0") {
        window.localStorage.removeItem(INTERNAL_FLAG_KEY);
      }

      const isInternal = window.localStorage.getItem(INTERNAL_FLAG_KEY) === "1";
      const isProdHost = PROD_HOSTS.has(window.location.hostname);
      if (!isInternal && isProdHost) {
        setEnabled(true);
      }
    } catch {
      // Ignore storage access restrictions in private browsing.
    }
  }, []);

  if (!enabled || !gaId) return null;
  return <GoogleAnalytics gaId={gaId} />;
}
