"use client";

import { useEffect, useSyncExternalStore } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

const INTERNAL_FLAG_KEY = "nc_internal_user";
const INTERNAL_CHANGE_EVENT = "nc:analytics-gate-change";
const PROD_HOSTS = new Set(["www.nikolacehic.xyz", "nikolacehic.xyz"]);

function subscribeAnalyticsGate(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(INTERNAL_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(INTERNAL_CHANGE_EVENT, onStoreChange);
  };
}

function getAnalyticsEnabledSnapshot(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("internal") === "1") return false;
    const isInternal =
      params.get("internal") !== "0" &&
      window.localStorage.getItem(INTERNAL_FLAG_KEY) === "1";
    const isProdHost = PROD_HOSTS.has(window.location.hostname);
    return !isInternal && isProdHost;
  } catch {
    return false;
  }
}

/**
 * Only loads GA4 on production domains and respects a `?internal=1` self-exclusion toggle
 * so localhost, preview deployments, and owner visits never distort conversion metrics.
 */
export function AnalyticsGate({ gaId }: { gaId: string }) {
  const enabled = useSyncExternalStore(
    subscribeAnalyticsGate,
    getAnalyticsEnabledSnapshot,
    () => false
  );

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const internalParam = params.get("internal");
      if (internalParam === "1") {
        window.localStorage.setItem(INTERNAL_FLAG_KEY, "1");
        params.delete("internal");
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ""}${window.location.hash}`;
        window.history.replaceState({}, "", nextUrl);
        window.dispatchEvent(new Event(INTERNAL_CHANGE_EVENT));
      } else if (internalParam === "0") {
        window.localStorage.removeItem(INTERNAL_FLAG_KEY);
        window.dispatchEvent(new Event(INTERNAL_CHANGE_EVENT));
      }
    } catch {
      // Ignore storage access restrictions in private browsing.
    }
  }, []);

  if (!enabled || !gaId) return null;
  return <GoogleAnalytics gaId={gaId} />;
}
