import Link from "next/link";
import { Nav, Footer, Eyebrow } from "@/lib/ui";
import HtmlLang from "@/lib/htmllang";
import { getDict } from "@/lib/i18n";
import { SITE } from "@/lib/meta";
import { PRICE_NOTE, fmtPrice } from "@/lib/schema";

export const metadata = {
  title: "NYC Pistol License Cost | Flat Attorney Fees | Clear to Carry",
  description:
    "Flat attorney fees for NYC gun licenses: rifle & shotgun $999, premises $1,726, carry $2,650, guard $3,000, VIP 3-in-1 $4,000. Payment plans accepted.",
  alternates: { canonical: `${SITE}/pricing` },
};

export default function Pricing() {
  const t = getDict("en");
  const rows = t.packages;
  const ld = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "Clear to Carry NYC license fees",
    url: `${SITE}/pricing`,
    itemListElement: rows.filter((p) => p.price).map((p) => ({
      "@type": "Offer",
      name: p.name,
      price: p.price,
      priceCurrency: "USD",
      description: PRICE_NOTE,
      areaServed: { "@type": "City", name: "New York" },
    })),
  };
  return (
    <div>
      <HtmlLang lang="en" />
      <Nav lang="en" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="v-page v-mid">
        <Eyebrow>Pricing · New York City</Eyebrow>
        <h1 className="v-h1 v-h1sm">What a NYC pistol license costs with an attorney</h1>
        <p className="v-lede v-ledesm">Flat attorney fees, listed up front. The attorney handles the file from the first call to the license in your hand.</p>

        <div data-reveal><table className="v-pricetable">
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <th>{p.page ? <Link href={`/licenses/${p.page}`} style={{ color: "inherit", textDecoration: "none" }}>{p.name}</Link> : p.name}</th>
                <td className="v-pdesc">{p.line}</td>
                <td><div className="v-licenseprice">{fmtPrice(p.price) || "Quoted"}</div></td>
              </tr>
            ))}
            <tr>
              <th>Consultation</th>
              <td className="v-pdesc">15–30 minutes with the attorney. Earned at the consultation and credited in full toward your fee. Missed appointments or cancellations with less than 24 hours' notice forfeit the fee.</td>
              <td><div className="v-licenseprice">$159</div></td>
            </tr>
          </tbody>
        </table></div>

        <div data-reveal>
        <h2 className="v-h2" style={{ marginTop: 54 }}>What the price covers, and what it does not</h2>
        <ul className="v-list">
          <li>{PRICE_NOTE}</li>
          <li>State and City application fees, fingerprinting and the required 18-hour training course are paid to those providers, never to this firm. We confirm current amounts at your consultation.</li>
          <li>Your record matters: an old arrest, a sealed case or an order of protection can mean more work. If your fee changes, you are told in writing before any work begins.</li>
          <li>Payment plans are accepted. Ask at your consultation.</li>
          <li>The $159 consultation fee is credited in full toward your attorney fee.</li>
        </ul>
        </div>

        <div className="v-artcta" data-reveal>
          <div className="v-artctatext">Find out where you stand in 60 seconds, then speak with the attorney.</div>
          <div className="v-artctabtns">
            <Link className="v-gold" href="/apply">{t.common.freeScreening}</Link>
            <Link className="v-quiet" href="/apply?view=consult">{t.common.getStarted99}</Link>
          </div>
        </div>
        <p className="v-legal v-mt">Attorney Advertising. No attorney-client relationship is formed until a signed engagement letter and payment are received. Licensing decisions are made solely by the issuing authority; no outcome is promised.</p>
      </div>
      <Footer lang="en" />
    </div>
  );
}
