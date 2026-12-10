"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Cookie-free visitor counts (Vercel Web Analytics). No cookies and nothing
 * stored on the visitor's device, so no consent banner is needed.
 *
 * Only the public website is counted. The owner's app, the customer portal and
 * quote/invoice links are dropped before anything is sent: they are private,
 * and their addresses contain ids and tokens that have no business leaving
 * the site.
 */
const PRIVATE = /^\/(app|portal|invoices|quotes|auth|sign-in|api)(\/|$)/;

function keepPublicOnly(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (PRIVATE.test(url.pathname)) return null;
  // Query strings can carry tokens or a typed search; the page is enough.
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}

export function SiteAnalytics() {
  return <Analytics beforeSend={keepPublicOnly} />;
}
