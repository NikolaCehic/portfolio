"use client";

declare global {
  interface Window {
    gtag?: (
      command: "event" | "config" | "set",
      targetOrName: string,
      params?: Record<string, string | number | boolean | undefined>
    ) => void;
  }
}

type EventParams = Record<string, string | number | boolean | undefined>;

/**
 * Lightweight, safe GA4 event dispatcher.
 * Fires standard custom events for funnel drop-off and Key Event conversion tracking.
 */
export function trackEvent(eventName: string, params?: EventParams) {
  if (typeof window === "undefined") return;
  try {
    window.gtag?.("event", eventName, {
      transport_type: "beacon",
      ...params,
    });
  } catch {
    // Analytics should never interrupt user interactions.
  }
}

export function trackSectionView(sectionId: string, sectionLabel: string) {
  trackEvent("section_view", {
    section_id: sectionId,
    section_label: sectionLabel,
  });
}

export function trackProjectView(projectId: string, projectName: string) {
  trackEvent("project_view", {
    project_id: projectId,
    project_name: projectName,
  });
}

export function trackCaseStudyOpen(projectId: string, projectName: string) {
  trackEvent("case_study_open", {
    project_id: projectId,
    project_name: projectName,
  });
}

export function trackCtaClick(location: string, action: string) {
  trackEvent("cta_click", {
    cta_location: location,
    cta_action: action,
  });
}

export function trackCvDownload(location: string) {
  trackEvent("cv_download", {
    cta_location: location,
    file_name: "Nikola_Cehic_CV.pdf",
  });
}

export function trackEmailCopy(location: string) {
  trackEvent("email_copy", {
    cta_location: location,
  });
}

export function trackOutboundClick(platform: string, location: string) {
  trackEvent("outbound_social_click", {
    platform,
    cta_location: location,
  });
}

export function trackContactSubmit(intent: string, channel: "message" | "booking") {
  trackEvent("contact_form_submit", {
    intent,
    channel,
  });
}

export function trackBookCallStarted(provider: "cal_com" | "fallback") {
  trackEvent("book_call_started", { provider });
}

export function trackBookCallCompleted(params: {
  booking_uid?: string;
  event_title?: string;
  provider: "cal_com" | "google_calendar_hold" | "ics_download" | "fallback";
}) {
  trackEvent("book_call_completed", params);
}

export function trackScrollDepth(percent: 25 | 50 | 75 | 90) {
  trackEvent("scroll_depth", {
    percent_scrolled: percent,
  });
}

export function trackBriefOpen(location: string) {
  trackEvent("executive_brief_open", {
    cta_location: location,
  });
}
