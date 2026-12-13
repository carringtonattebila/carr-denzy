"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";

const preference = "site-analytics-disabled";
const publicPage = /^\/(?:about|contact|work|reviews|request|services(?:\/[a-z0-9-]+)?|areas(?:\/[a-z0-9-]+)?)?$/;

function allowed() {
  try {
    return window.localStorage.getItem(preference) !== "yes";
  } catch {
    return false;
  }
}

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("pageshow", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("pageshow", refresh);
  };
}

function usePreference() {
  return useSyncExternalStore(subscribe, allowed, () => false);
}

function keepPublicOnly(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (!allowed() || !publicPage.test(url.pathname) || !publicPage.test(location.pathname)) return null;
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}

function countContact(event: MouseEvent) {
  if (!event.isTrusted || !allowed() || !publicPage.test(location.pathname)) return;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link) return;
  if (link.protocol === "tel:") track("Phone link clicked");
  else if (link.hostname === "wa.me") track("WhatsApp link clicked");
  else if (link.protocol === "mailto:") track("Email link clicked");
}

export function SiteAnalytics() {
  const pathname = usePathname();
  const enabled = usePreference() && publicPage.test(pathname);
  useEffect(() => {
    if (!enabled) return;
    document.addEventListener("click", countContact, true);
    return () => document.removeEventListener("click", countContact, true);
  }, [enabled]);
  return enabled ? <Analytics beforeSend={keepPublicOnly} /> : null;
}

export function AnalyticsChoice() {
  const enabled = usePreference();
  function toggle() {
    try {
      if (enabled) localStorage.setItem(preference, "yes");
      else localStorage.removeItem(preference);
      window.dispatchEvent(new Event("storage"));
    } catch {
      window.alert("Browser storage is blocked. Analytics will stay off.");
    }
  }
  return (
    <button type="button" onClick={toggle}
      className="mt-4 min-h-11 rounded-lg border border-line-strong px-4 py-2 font-semibold text-ink">
      {enabled ? "Turn off website analytics" : "Turn on website analytics"}
    </button>
  );
}
