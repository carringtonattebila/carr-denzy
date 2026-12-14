import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { getBusiness } from "@/lib/business";

export const metadata: Metadata = {
  title: "Plumbing and heating in Nottingham and nearby areas",
  description: "Check local call-out coverage for leaks, boiler repairs and heating in Nottingham. Ask about travel for larger building projects.",
  alternates: { canonical: "/areas" },
};

export default async function AreasPage() {
  const contact = await getBusiness();
  return (
    <section className="section-y">
      <div className="container-page">
        <div className="max-w-2xl space-y-6">
          <h1 className="font-display text-title text-ink">Plumbing and heating in Nottingham and nearby areas</h1>
          <p className="text-lg leading-relaxed text-ink-muted">
            We work across Nottingham and nearby areas, including Gedling.
            Call with your postcode and a brief description of the problem so we can confirm availability.
          </p>
          <a className={buttonClasses()} href={contact.phoneHref}>Call {contact.phone}</a>
          <h2 className="font-display text-subheading text-ink">Need a local repair?</h2>
          <p className="leading-relaxed text-ink-muted">
            For an urgent leak or loss of heating, ring us first. For planned work, choose a service
            below to start a written quote request. Add your postcode and a photo if you can.
          </p>
          <ul className="divide-y divide-line border-y border-line">
            {[
              ["Leaks and plumbing repairs", "leaks-and-repairs"],
              ["Boiler servicing and repairs", "gas-and-boilers"],
              ["Radiators and heating", "heating"],
            ].map(([name, slug]) => (
              <li key={slug}>
                <Link className="block py-4 font-semibold text-ink underline underline-offset-4" href={`/request?service=${slug}`}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
          <h2 className="font-display text-subheading text-ink">Planning a larger project?</h2>
          <p className="leading-relaxed text-ink-muted">
            We can travel further for larger jobs, including projects in London, by arrangement.
            Send the location, the work you have in mind and your preferred dates.
            We’ll confirm whether we can travel before arranging a visit.
          </p>
          <p className="leading-relaxed text-ink-muted">
            For an example of our building work, see the outbuilding we rebuilt in Gedling
            with a new timber roof in <Link className="underline" href="/work">our recent projects</Link>.
          </p>
          <Link className={buttonClasses()} href="/request">Discuss a larger project</Link>
        </div>
      </div>
    </section>
  );
}
