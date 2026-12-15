import "server-only";

import { createPublicClient } from "@/lib/supabase/public";
import { addDays, formatDayHeading, todayInLondon } from "@/lib/dates";

/**
 * Whether the business is currently shut, or about to be.
 *
 * Read through the anonymous client so the marketing pages that call it stay
 * statically renderable — see src/lib/supabase/public.ts. Closures are public
 * information by definition: the whole point is that a stranger sees it.
 */
export interface ClosureNotice {
  /** True when today falls inside the closure, false when it is still ahead. */
  active: boolean;
  startsOn: string;
  endsOn: string;
  /** The date on the calendar tile: the first day off, or once away, the first day back. */
  tileDate: string;
  reason: string | null;
  emergenciesOnly: boolean;
  /** Ready-to-render sentence. Keeps every surface saying the same thing. */
  headline: string;
  detail: string;
}

export async function getClosureNotice(): Promise<ClosureNotice | null> {
  const supabase = createPublicClient();

  const { data, error } = await supabase.rpc("current_closure");

  if (error) {
    // A missing table or a bad afternoon must not take the home page down.
    console.error("[closures] could not read", error.message);
    return null;
  }

  const row = data?.[0];
  if (!row) return null;

  // `ends_on` is the last day away, so the first day back is the one after it.
  const backDate = addDays(row.ends_on, 1);
  const backOn = formatDayHeading(backDate).replace(",", "");

  const headline = row.is_active
    ? `Closed today, back ${backOn}`
    : `Closed ${closedRange(row.starts_on, row.ends_on)}`;

  const detail = [
    row.reason ? sentence(row.reason) : null,
    row.is_active ? null : `Back ${backOn}.`,
    row.emergencies_only
      ? "Still here for emergencies, just ring."
      : "Send a request and we will reply when we are back.",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    active: row.is_active,
    startsOn: row.starts_on,
    endsOn: row.ends_on,
    tileDate: row.is_active ? backDate : row.starts_on,
    reason: row.reason,
    emergenciesOnly: row.emergencies_only,
    headline,
    detail,
  };
}

/** "25 December", "25 and 26 December", "25 December to 2 January". */
function closedRange(startsOn: string, endsOn: string): string {
  if (startsOn === endsOn) return longDay(startsOn);
  const sameMonth = startsOn.slice(0, 7) === endsOn.slice(0, 7);
  const first = sameMonth ? String(Number(startsOn.slice(8))) : longDay(startsOn);
  const joiner = addDays(startsOn, 1) === endsOn ? "and" : "to";
  return `${first} ${joiner} ${longDay(endsOn)}`;
}

/** "25 December", without the weekday or the year. */
function longDay(dateOnly: string): string {
  return formatDayHeading(dateOnly).replace(/^\D+/, "");
}

/** The owner's own words, ended with a full stop if they left it off. */
function sentence(text: string): string {
  const trimmed = text.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** Every date in a closure, for marking the diary. */
export function closureDays(startsOn: string, endsOn: string): Set<string> {
  const days = new Set<string>();
  let cursor = startsOn;

  // Bounded so a bad range cannot spin — a year of time off is not a thing.
  for (let guard = 0; cursor <= endsOn && guard < 400; guard += 1) {
    days.add(cursor);
    const next = new Date(`${cursor}T12:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    cursor = next.toISOString().slice(0, 10);
  }

  return days;
}

export { todayInLondon };
