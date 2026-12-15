import { PhoneIcon } from "@phosphor-icons/react/dist/ssr";
import type { BusinessContact } from "@/lib/business";
import { cn } from "@/lib/cn";
import type { ClosureNotice as Notice } from "@/lib/closures";

/**
 * "Closed 25 and 26 December", the same sentence everywhere it appears.
 *
 * A trade business that goes quiet for a fortnight without saying so loses the
 * customer permanently: they ring twice, assume the business has folded, and
 * call somebody else. Saying it plainly costs one banner and keeps the job.
 *
 * A near-black band between the white header and the page, with a calendar page
 * showing the date, so it stands apart from the red phone strip further down.
 * Once the closure has started the calendar turns gold and a call button appears.
 */
export function ClosureNotice({
  notice,
  className,
  contact,
}: {
  notice: Notice | null;
  className?: string;
  /** From Settings, so the owner can change the number without a redeploy. */
  contact: BusinessContact;
}) {
  if (!notice) return null;

  // Noon, so the date never slips to the day before in another timezone.
  const tile = new Date(`${notice.tileDate}T12:00:00Z`);

  return (
    <aside
      aria-label="Time off"
      className={cn(
        "bg-surface-inverse text-ink-inverse print:hidden",
        className,
      )}
    >
      <div className="container-page flex flex-wrap items-center gap-x-4 gap-y-3 py-3">
        <span
          aria-hidden="true"
          className="flex w-12 shrink-0 flex-col overflow-hidden rounded-sm bg-white text-center"
        >
          <span
            className={cn(
              "py-0.5 text-xs leading-tight font-bold",
              notice.active ? "bg-[#f5b400] text-ink" : "bg-accent text-white",
            )}
          >
            {tile.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}
          </span>
          <span className="tabular py-1 font-display text-xl leading-none font-bold text-ink">
            {tile.getUTCDate()}
          </span>
        </span>

        <div className="min-w-0 flex-[1_1_12rem]">
          <p className="font-display text-lg leading-snug font-bold text-balance">{notice.headline}</p>
          <p className="mt-0.5 text-[0.9375rem] leading-snug text-ink-inverse-muted text-pretty">
            {notice.detail}
          </p>
        </div>

        {notice.active && notice.emergenciesOnly ? (
          <a
            href={contact.phoneHref}
            className={cn(
              "inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-sm sm:w-auto",
              "bg-white px-5 font-bold text-ink",
              "transition-[background-color,transform] duration-150 hover:bg-accent-soft active:scale-[0.98]",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
            )}
          >
            <PhoneIcon size={17} weight="fill" className="text-accent" aria-hidden="true" />
            <span className="tabular">{contact.phone}</span>
          </a>
        ) : null}
      </div>
    </aside>
  );
}
