import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  SealCheckIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react/dist/ssr";
import { buttonClasses } from "@/components/ui/button";
import { BeforeAfter } from "@/components/marketing/before-after";
import { GoogleReviewsSection } from "@/components/marketing/google-reviews";
import { getGoogleReviews } from "@/lib/google-reviews";
import { business } from "@/lib/site";
import { getServices } from "@/lib/services";
import { getBusiness } from "@/lib/business";
import { createPublicClient } from "@/lib/supabase/public";
import { portfolioImageUrl } from "@/lib/portfolio";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "Plumbers, heating and building repairs across Nottingham",
  description:
    "Gas Safe registered plumbers covering Nottingham and Nottinghamshire. Leaks and repairs, boiler servicing, heating, bathrooms and building work. Send photos of the problem and get a written quote.",
};

/** Matches /work: owner-editable, so revalidated rather than baked in. */
export const revalidate = 3600;

/** The problems people actually search for, in the words they use. */
const commonProblems = [
  { label: "No hot water", service: "gas-and-boilers" },
  { label: "Boiler not firing", service: "gas-and-boilers" },
  { label: "Leak under the sink", service: "leaks-and-repairs" },
  { label: "Radiators staying cold", service: "heating" },
  { label: "Blocked drain", service: "leaks-and-repairs" },
  { label: "Toilet keeps running", service: "leaks-and-repairs" },
  { label: "Annual gas certificate", service: "gas-and-boilers" },
  { label: "New bathroom", service: "bathrooms-and-kitchens" },
];

const steps = [
  {
    title: "Tell us what has happened",
    body: "Two minutes, and you can attach photos straight from your phone. No account needed.",
  },
  {
    title: "We come back with a price",
    body: "A written quote broken down by line, so you can see what you are paying for.",
  },
  {
    title: "We book a time that suits",
    body: "You get a date and an arrival window, not a nine-to-five wait.",
  },
  {
    title: "You see the whole record",
    body: "Photos, notes and invoices stay in your account for whenever you need them.",
  },
];

export default async function HomePage() {
  const [contact, googleReviews, services] = await Promise.all([
    getBusiness(),
    getGoogleReviews(),
    getServices(),
  ]);

  const [lead] = services;

  // Anonymous client on purpose — see src/lib/supabase/public.ts.
  const supabase = createPublicClient();

  // Five, not four: one of them is pulled out below as the before/after
  // feature, and the grid is built for four. Taking them in the owner's own
  // order means the piece they are proudest of leads, without a "featured"
  // flag to maintain.
  const { data: recentWorkData } = await supabase
    .from("portfolio_items")
    .select("id, before_path, after_path, caption, location")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(5);

  const allWork = recentWorkData ?? [];

  // The first job that has a before photo leads the section as a slider.
  //
  // Dragging one of these is the only thing on this site a visitor might
  // actually enjoy doing, and it was buried on /work where most people never
  // went. A finished bathroom shown on its own is a nice photograph; the same
  // bathroom shown against what it replaced is the argument for hiring us.
  //
  // Deliberately one, not four. These need room to be draggable, and a grid of
  // them turns a set of photographs into a wall of widgets.
  const featured = allWork.find((item) => item.before_path) ?? null;

  const recentWork = allWork.filter((item) => item.id !== featured?.id).slice(0, 4);

  return (
    <>
      {/* ---------------------------------------------------------------
          Hero. The words on white, then the number painted on a red band,
          then a real job shown at full brightness. It used to be the
          photograph darkened under a gradient with the words on top: the
          stock hero of every trade template, and it hid the work.
          --------------------------------------------------------------- */}
      <section className="bg-surface">
        <div className="container-page">
          <div className="hero-in grid grid-cols-[minmax(0,1fr)] gap-8 pb-10 pt-12 md:pb-14 md:pt-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <div>
              <p className="flex items-center gap-2.5 font-display text-lg font-semibold text-ink">
                <SealCheckIcon size={19} weight="fill" className="text-accent" aria-hidden="true" />
                Est. {business.established} · Gas Safe registered
              </p>

              <h1 className="mt-4 font-display text-[clamp(2.6rem,7.5vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.015em] text-ink [overflow-wrap:break-word] hyphens-auto">
                Plumbing, heating and building repairs in Nottingham
              </h1>
            </div>

            <div>
              <p className="text-[1.0625rem] leading-relaxed text-ink-muted sm:text-lg">
                From a leaking pipe to the wall it damaged, we can handle both repairs.
                Send a photo for a written quote or call for urgent help.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link href="/request" className={cn(buttonClasses({ size: "lg" }), "whitespace-normal text-center")}>
                  Get a written quote
                  <ArrowRightIcon size={19} weight="bold" aria-hidden="true" />
                </Link>
                <a
                  className="inline-flex min-h-11 items-center justify-center font-semibold text-ink underline underline-offset-4"
                  href={googleReviews?.mapsUrl || "https://www.google.com/maps/search/?api=1&query=Carrdenzy+Heating+%26+Gas+Nottingham"}
                >
                  Read our Google reviews
                </a>
              </div>

              <ul className="mt-7 flex flex-col gap-2">
                {[
                  "Same-day emergency call-outs",
                  "Written quotes, no verbal guesses",
                  "Worcester & Bosch accredited",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[0.9375rem] font-medium text-ink">
                    <CheckIcon size={16} weight="bold" className="shrink-0 text-accent" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          The number, painted on like a van door. It is what most visitors
          came for, so it is the biggest thing on the page.
          --------------------------------------------------------------- */}
      <section aria-label="Phone" className="overflow-hidden bg-accent text-white">
        <div className="container-page flex flex-col gap-1.5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:py-6">
          <p className="text-[1.0625rem] font-semibold text-white">
            Plumbing, heating and building, since {business.established}
          </p>
          <a
            href={contact.phoneHref}
            className="sign animate-pull-up tabular whitespace-nowrap text-[clamp(1.4rem,8.2vw,3.25rem)] leading-none text-white [animation-delay:300ms] hover:underline hover:decoration-2 hover:underline-offset-8"
          >
            {contact.phone}
          </a>
        </div>
      </section>

      <div className="relative h-[clamp(16rem,52vw,34rem)] overflow-hidden border-b border-line">
        <Image
          src="/images/work-33.webp"
          alt="A recent Carrdenzy job"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>

      {/* ---------------------------------------------------------------
          Straight into the enquiry. Someone whose boiler died an hour ago
          should not have to read a mission statement to find the form.
          --------------------------------------------------------------- */}
      <section className="border-b border-line bg-surface-raised">
        <div className="container-page py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-heading text-ink">What has happened?</h2>
              <p className="mt-1.5 text-ink-muted">
                Pick the closest one and we will take it from there.
              </p>
            </div>

            <ul className="flex flex-wrap gap-2">
              {commonProblems.map((problem) => (
                <li key={problem.label}>
                  <Link
                    href={`/request?service=${problem.service}&problem=${encodeURIComponent(problem.label)}`}
                    className={cn(
                      "flex min-h-11 items-center rounded-md border border-line bg-surface px-3.5",
                      "text-[0.9375rem] font-medium text-ink",
                      "transition-[border-color,background-color,color] duration-200",
                      "[transition-timing-function:var(--ease-standard)]",
                      "hover:border-accent hover:bg-accent-soft hover:text-accent-ink",
                    )}
                  >
                    {problem.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          Services: one real job beside the full list, ruled like a price
          board, so every service is one tap and nothing is a card.
          --------------------------------------------------------------- */}
      <section className="section-y" id="services">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-title text-ink">What we do</h2>
              <p className="mt-3 text-ink-muted">
                Plumbing, heating and building work, so the same firm that fixes the pipe
                can make good the wall behind it.
              </p>
            </div>

            <Link
              href="/services"
              className={cn(buttonClasses({ variant: "link" }), "shrink-0 self-start md:self-end")}
            >
              All services
              <ArrowRightIcon size={17} weight="bold" aria-hidden="true" />
            </Link>
          </div>

          {/* A real job beside a plain ruled list. Was a bento of rounded cards
              with tinted icon tiles, the most common shape of a generated
              services section. */}
          <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
            <figure className="m-0">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-line lg:aspect-[4/5]">
                <Image
                  src="/images/work-feature.webp"
                  alt="A recent Carrdenzy job"
                  fill
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                />
              </div>
              {lead ? (
                <figcaption className="mt-3 text-sm text-ink-subtle">
                  {lead.name}: {lead.blurb}
                </figcaption>
              ) : null}
            </figure>

            <ul className="border-t-2 border-ink">
              {services.map((service) => (
                <li key={service.slug} className="border-b border-line">
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex items-start justify-between gap-4 py-5"
                  >
                    <span className="min-w-0">
                      <span className="block font-display text-subheading text-ink group-hover:text-accent">
                        {service.name}
                      </span>
                      <span className="mt-1 block text-[0.9375rem] leading-relaxed text-ink-muted">
                        {service.blurb}
                      </span>
                    </span>
                    <ArrowRightIcon
                      size={20}
                      weight="bold"
                      aria-hidden="true"
                      className="mt-1.5 shrink-0 text-accent transition-transform duration-200 [transition-timing-function:var(--ease-standard)] group-hover:translate-x-1"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          Credibility. Split, offset, with the image bleeding past the
          text block rather than sitting neatly beside it.
          --------------------------------------------------------------- */}
      <section className="bg-surface-sunken">
        <div className="container-page section-y">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
            <div className="relative">
              <div className="overflow-hidden rounded-md border border-line">
                <Image
                  src="/images/work-05.webp"
                  alt="A Carrdenzy engineer working on a domestic heating system"
                  width={900}
                  height={700}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>

            </div>

            <div>
              <h2 className="font-display text-title text-ink">
                You are told what it needs, not what is easiest to sell you.
              </h2>

              <p className="mt-4 font-semibold text-accent">
                Working on Nottingham&apos;s pipework, boilers and buildings since {business.established}.
              </p>

              <p className="container-prose mt-4 leading-relaxed text-ink-muted">
                A locked-out boiler is not automatically a new boiler. We find the fault
                first and quote second, in writing, with the parts and the labour listed
                separately. If a repair will hold for another five years, we will say so.
                If it will not, we will say that too.
              </p>

              <ul className="mt-8 border-t border-line-strong">
                {business.credentials.map((credential) => (
                  <li key={credential} className="flex items-center gap-3 border-b border-line py-3">
                    <CheckIcon size={18} weight="bold" className="shrink-0 text-accent" aria-hidden="true" />
                    <span className="font-medium text-ink">{credential}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/about"
                className={cn(buttonClasses({ variant: "secondary" }), "mt-9")}
              >
                More about how we work
                <ArrowRightIcon size={17} weight="bold" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          How it works
          --------------------------------------------------------------- */}
      <section className="section-y">
        <div className="container-page">
          <div className="max-w-2xl">
            <h2 className="font-display text-title text-ink">How it works</h2>
            <p className="mt-3 text-ink-muted">Every step shows up in your account, on your phone.</p>
          </div>

          <ol className="reveal mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="relative">
                <span aria-hidden="true" className="sign text-2xl leading-none text-accent">
                  {index + 1}
                </span>

                <span
                  aria-hidden="true"
                  className="mt-3 block h-px w-full bg-line"
                />

                <h3 className="mt-5 font-display text-subheading text-ink">{step.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          Recent work. Variable heights rather than a uniform grid, so it
          reads as a set of photographs and not a template.
          --------------------------------------------------------------- */}
      <section className="border-y border-line bg-surface-raised">
        <div className="container-page section-y">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-title text-ink">Recent jobs</h2>
            </div>

            <Link
              href="/work"
              className={cn(buttonClasses({ variant: "link" }), "shrink-0 self-start md:self-end")}
            >
              See more
              <ArrowRightIcon size={17} weight="bold" aria-hidden="true" />
            </Link>
          </div>

          {featured?.before_path ? (
            <div className="reveal mx-auto mt-11 max-w-3xl">
              <BeforeAfter
                beforeSrc={portfolioImageUrl(featured.before_path)}
                afterSrc={portfolioImageUrl(featured.after_path)}
                caption={featured.caption}
              />

              {featured.location ? (
                <p className="mt-1 text-sm text-ink-subtle">{featured.location}</p>
              ) : null}
            </div>
          ) : null}

          <ul
            className={cn(
              "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
              featured?.before_path ? "mt-12" : "mt-11",
            )}
          >
            {recentWork.map((item, index) => (
              <li
                key={item.id}
                className={cn(
                  "reveal group overflow-hidden rounded-lg",
                  // Two of the four are taller. The break in rhythm is what
                  // stops this reading as a stock four-up grid.
                  // Only where the grid has room to balance it: on a wide screen a
                  // tall photo beside short ones left empty space below them.
                  index % 3 === 0 ? "sm:row-span-2 lg:row-span-1" : "",
                )}
              >
                <figure className="flex h-full flex-col">
                  <div className="relative overflow-hidden rounded-lg">
                    <Image
                      src={portfolioImageUrl(item.after_path)}
                      alt={item.location ? `${item.caption}, ${item.location}` : item.caption}
                      width={600}
                      height={index % 3 === 0 ? 760 : 480}
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className={cn(
                        "w-full object-cover transition-transform duration-700",
                        "[transition-timing-function:var(--ease-out-soft)] group-hover:scale-105",
                        "motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                        index % 3 === 0 ? "aspect-[3/4] lg:aspect-[4/3]" : "aspect-[4/3]",
                      )}
                    />
                  </div>

                  <figcaption className="mt-3">
                    <span className="block font-medium text-ink">{item.caption}</span>
                    {item.location ? (
                      <span className="mt-0.5 block text-sm text-ink-subtle">
                        {item.location}
                      </span>
                    ) : null}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <GoogleReviewsSection summary={googleReviews} />

      {/* ---------------------------------------------------------------
          Closing call to action: the van door again, full width. Replaced a
          dark box with a blurred glowing circle, which is one of the most
          recognisable marks of an AI-built page.
          --------------------------------------------------------------- */}
      {/* -mb-24 cancels the footer's top margin here, so the brick band runs
          straight into the footer instead of leaving a strip of page between. */}
      <section className="-mb-24 bg-accent text-white">
        <div className="container-page section-y">
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div className="reveal">
              <h2 className="font-display text-title text-white">Tell us what has gone wrong.</h2>

              <a
                href={contact.phoneHref}
                className="sign tabular mt-5 block whitespace-nowrap text-[clamp(1.4rem,8.2vw,3.5rem)] leading-none text-white hover:underline hover:decoration-2 hover:underline-offset-8"
              >
                {contact.phone}
              </a>

              <p className="container-prose mt-5 leading-relaxed text-white">
                Or send the details and a photo. It takes about two minutes, you do not
                need an account, and we usually reply the same working day.
              </p>

              <Link
                href="/request"
                className={cn(
                  buttonClasses({ variant: "secondary", size: "lg" }),
                  "mt-8 border-white bg-white text-accent-ink hover:border-white hover:bg-white/90",
                )}
              >
                Request a job
                <ArrowRightIcon size={19} weight="bold" aria-hidden="true" />
              </Link>
            </div>

            <dl className="reveal flex flex-col gap-5 border-t border-white/30 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div className="flex items-start gap-3">
                <ClockIcon size={20} className="mt-0.5 shrink-0 text-white" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-white">Opening hours</dt>
                  <dd className="mt-0.5 text-sm text-white">
                    Mon–Sat {business.hours.weekdays}
                    <br />
                    Sun · {business.hours.sunday}
                    <br />
                    Emergency call-outs Mon–Sat, outside these hours
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheckIcon size={20} className="mt-0.5 shrink-0 text-white" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-white">Where we work</dt>
                  <dd className="mt-0.5 text-sm text-white"><Link href="/areas" className="underline underline-offset-4">Nottingham and nearby areas</Link></dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
