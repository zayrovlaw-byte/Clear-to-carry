import { LICENSES } from "@/lib/licenses";
import { SITE } from "@/lib/meta";

export const dynamic = "force-static";

export function GET() {
  const body = `# Clear to Carry NYC

> New York City pistol and firearm licensing, handled by an attorney: Zayrov Law, P.C. Concealed carry, premises, business, special carry, rifle and shotgun, and security guard licenses before the NYPD License Division, plus denials, suspensions, revocations and Article 78 appeals. Serving Manhattan, Brooklyn, Queens, the Bronx and Staten Island. Phone (347) 335-5723.

## Licenses and matters
${LICENSES.map((l) => `- [${l.nav}](${SITE}/licenses/${l.slug}): ${l.metaDescription}`).join("\n")}

## Start
- [Free 60-second eligibility screening](${SITE}/apply)
- [Your right to carry in NYC](${SITE}/your-rights)
- [FAQ](${SITE}/faq)
- [The attorney](${SITE}/attorney)
- [Zayrov Law, P.C.](https://zayrovlaw.com)

## Fees
Flat attorney fees: rifle & shotgun $999; premises $1,726; concealed, special or business carry $2,650; security guard $3,000; VIP 3-in-1 (premises, carry, rifle & shotgun) $4,000. Prices do not include State, City or training fees, and may change depending on the applicant's record. Payment plans are accepted. Consultation $159 (15 to 30 minutes), earned at the consultation and credited in full toward the fee; a missed appointment or a cancellation with less than 24 hours' notice forfeits it. Full pricing: ${SITE}/pricing

Attorney Advertising. Licensing decisions are made solely by the issuing authority; no outcome is promised.
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
