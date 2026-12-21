"use client";

import { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";
import { trackBookCallCompleted } from "@/lib/analytics";

interface CalBookingEmbedProps {
  calLink: string;
}

export function CalBookingEmbed({ calLink }: CalBookingEmbedProps) {
  useEffect(() => {
    let active = true;
    (async () => {
      const cal = await getCalApi({ namespace: "intro-15min" });
      if (!active) return;

      cal("ui", {
        theme: "dark",
        layout: "month_view",
        hideEventTypeDetails: false,
        cssVarsPerTheme: {
          light: { "cal-brand": "#d18452" },
          dark: {
            "cal-bg": "#0b0a09",
            "cal-bg-subtle": "#120f0d",
            "cal-bg-emphasis": "#1a1512",
            "cal-brand": "#d18452",
            "cal-brand-emphasis": "#e8a87c",
            "cal-brand-text": "#0b0a09",
            "cal-text": "#f3efe9",
            "cal-text-emphasis": "#f3efe9",
            "cal-text-subtle": "#9b9186",
            "cal-text-muted": "#6e655c",
            "cal-border": "rgba(209, 132, 82, 0.22)",
            "cal-border-subtle": "rgba(209, 132, 82, 0.14)",
            "cal-border-emphasis": "#e8a87c",
            "cal-radius": "10px",
          },
        },
      });

      cal("on", {
        action: "bookingSuccessfulV2",
        callback: (e) => {
          const data = e.detail?.data as
            | { uid?: string; title?: string }
            | undefined;
          trackBookCallCompleted({
            booking_uid: data?.uid,
            event_title: data?.title || "15-Min Intro",
            provider: "cal_com",
          });
        },
      });
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      data-overlay-scroll="true"
      className="mt-4 overflow-hidden rounded-xl border border-[#d18452]/20 bg-[#0b0a09]"
    >
      <Cal
        namespace="intro-15min"
        calLink={calLink}
        style={{ width: "100%", height: "440px", overflow: "auto" }}
        config={{ layout: "month_view", theme: "dark" }}
      />
    </div>
  );
}
