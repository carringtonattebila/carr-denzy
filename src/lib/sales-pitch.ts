/**
 * Spotting people selling to the firm through its own quote form (SEO, web
 * design, leads, loans), so they don't buzz the phone like a burst pipe.
 *
 * Deliberately cautious: a real customer must never be lost. So a pitch is
 * never deleted, only set aside (saved as declined, with a note) and the owner
 * can move it back in one tap. Anything that mentions actual plumbing work
 * needs far stronger evidence before it is set aside.
 */

/** Prefix on decline_reason for enquiries set aside here. The UI keys off it. */
export const PITCH_MARK = "Set aside automatically: looks like someone selling a service, not a job.";

const STRONG: [RegExp, string][] = [
  [/\bseo\b|search engine optimi[sz]/i, "SEO"],
  [/first page of google|page one of google|rank(ing)? (higher )?on google|google rankings?/i, "Google rankings"],
  [/back ?links?\b/i, "backlinks"],
  [/(web ?site|web) (design|redesign|development|developer)|redesign (of )?your (web)?site|new website for you/i, "website design"],
  [/digital marketing|marketing (agency|services|campaign)|social media (management|marketing|manager)/i, "marketing"],
  [/lead generation|generate (more )?leads|more leads|qualified leads|appointment setting/i, "selling leads"],
  [/virtual assistant|outsourc/i, "outsourcing"],
  [/business (loan|funding|finance)|merchant (services|cash)|card (machine|terminal)s?\b|cash advance/i, "finance"],
  [/\bcrypto|bitcoin|forex|investment opportunity/i, "investment"],
  [/google (my business|business profile|maps) (optimi|listing|ranking|verification)/i, "Google listing services"],
  [/(our|my) (agency|company|team) (can|will|specialis|help)/i, "agency"],
  [/(reply|text) stop\b|unsubscribe|opt[- ]out/i, "mailing-list wording"],
];

const WEAK: RegExp[] = [
  /i (came across|found|was (looking at|on)|visited) your (web)?site/i,
  /your (web)?site/i,
  /\b(grow|boost|scale) your business\b/i,
  /\b(partnership|collaborat\w*|proposal|offer you|free (audit|consultation|trial))\b/i,
  /\bwould you be interested\b/i,
  /https?:\/\/|www\.[a-z0-9-]+\./i,
];

/** Words a real customer uses about a real job. */
const JOB =
  /\b(leak\w*|drip\w*|boilers?|showers?|toilets?|loo|taps?|radiators?|pipes?|pipework|drains?|blocked|bath|baths|bathrooms?|basins?|sinks?|cisterns?|heating|hot water|water|valves?|tanks?|flush\w*|kitchens?|cylinders?|pressure|burst|install\w*|fit|fitted|fitting|replac\w*|repair\w*|quote|quotes|gas|extensions?|build\w*|roof\w*|plaster\w*|brick\w*|walls?|floor\w*|tiles?|tiling|loft|conversion|renovat\w*|damp|electrics?|wiring)\b/i;

/** Returns a short reason when the enquiry looks like a sales pitch, or null. */
export function salesPitchReason(text: { description: string; fullName?: string; email?: string }): string | null {
  const body = `${text.description}\n${text.fullName ?? ""}`;
  const hits = STRONG.filter(([re]) => re.test(body)).map(([, why]) => why);
  const weak = WEAK.filter((re) => re.test(body)).length;
  const jobWords = (body.match(new RegExp(JOB.source, "gi")) ?? []).length;

  const score = hits.length * 2 + weak;
  // Talks about plumbing work: only set aside with overwhelming evidence.
  const needed = jobWords >= 2 ? 6 : jobWords === 1 ? 4 : 2;
  if (score < needed) return null;
  return hits.length ? `Mentions ${[...new Set(hits)].slice(0, 3).join(", ")}.` : "Reads like a sales message.";
}
