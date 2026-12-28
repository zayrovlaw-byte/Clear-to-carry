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
A $159 consultation (15 to 30 minutes), credited in full toward any retainer and refundable if cancelled at least 24 hours ahead. Representation is quoted at the consultation.

Attorney Advertising. Licensing decisions are made solely by the issuing authority; no outcome is promised.
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
