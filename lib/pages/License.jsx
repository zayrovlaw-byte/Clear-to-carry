import Link from "next/link";
import { Nav, Footer, Eyebrow } from "@/lib/ui";
import HtmlLang from "@/lib/htmllang";
import { LICENSES, BOROUGHS } from "@/lib/licenses";
import { SITE } from "@/lib/meta";
import { getDict } from "@/lib/i18n";
import { PACKAGE_META, PRICE_NOTE, fmtPrice } from "@/lib/schema";

export default function License({ l }) {
  const t = getDict("en");
  const url = `${SITE}/licenses/${l.slug}`;
  const price = PACKAGE_META.find((p) => p.page === l.slug)?.price;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: l.h1,
      serviceType: l.nav,
      description: l.metaDescription,
      url,
      provider: { "@type": "LegalService", name: "Clear to Carry", url: SITE, parentOrganization: { "@type": "LegalService", name: "Zayrov Law, P.C.", url: "https://zayrovlaw.com" } },
      ...(price && { offers: { "@type": "Offer", price, priceCurrency: "USD", description: PRICE_NOTE, url: `${SITE}/pricing` } }),
      areaServed: [{ "@type": "City", name: "New York" }, ...BOROUGHS.map((b) => ({ "@type": "AdministrativeArea", name: b.replace(/^the /, "") }))],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "Licenses", item: `${SITE}/licenses` },
        { "@type": "ListItem", position: 3, name: l.nav, item: url },
      ],
    },
    l.faqs?.length && {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: l.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ].filter(Boolean);
  const others = LICENSES.filter((o) => o.slug !== l.slug);
  return (
    <div>
      <HtmlLang lang="en" />
      <Nav lang="en" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="v-page v-mid">
        <p className="v-crumbs"><Link href="/">Home</Link> / <Link href="/licenses">Licenses</Link> / <span>{l.nav}</span></p>
        <Eyebrow>{l.eyebrow}</Eyebrow>
        <h1 className="v-h1 v-h1sm">{l.h1}</h1>
        <p className="v-lede v-ledesm">{l.lede}</p>
        <p className="v-licpricebar">
          <span className="v-licenseprice" style={{ marginTop: 0 }}>{price ? `${fmtPrice(price)} flat attorney fee` : "Fee quoted at your consultation"}</span>
          <span className="v-mutetext">{PRICE_NOTE} <Link href="/pricing">All pricing →</Link></span>
        </p>
        <div className="v-artctabtns" style={{ marginBottom: 40 }}>
          <Link className="v-gold" href="/apply">{t.common.freeScreening}</Link>
          <Link className="v-quiet" href="/apply?view=packages">{t.common.getStarted99}</Link>
        </div>

        <div className="v-article">
          {l.sections.map((s, i) => (
            <section key={i} style={{ marginTop: 40 }} data-reveal>
              <h2 className="v-h2">{s.h}</h2>
              {s.p?.map((p, k) => <p className="v-artp" key={k}>{p}</p>)}
              {s.list && <ul className="v-list">{s.list.map((li, k) => <li key={k}>{li}</li>)}</ul>}
            </section>
          ))}
          <section style={{ marginTop: 40 }} data-reveal>
            <h2 className="v-h2">Serving all five boroughs</h2>
            <p className="v-artp">
              Applicants in {BOROUGHS.slice(0, -1).join(", ")} and {BOROUGHS.at(-1)}, before the NYPD License Division at One Police Plaza. Consultations by phone or video, and in person by appointment.
            </p>
          </section>
          {l.faqs?.length > 0 && (
            <section style={{ marginTop: 40 }} data-reveal>
              <h2 className="v-h2">Common questions</h2>
              {l.faqs.map((f, i) => (
                <div key={i} style={{ marginBottom: 22 }}>
                  <h3 className="v-protecttitle">{f.q}</h3>
                  <p className="v-artp">{f.a}</p>
                </div>
              ))}
            </section>
          )}
        </div>

        <div className="v-artcta" data-reveal>
          <div className="v-artctatext">Find out where you stand in 60 seconds, then speak with the attorney.</div>
          <div className="v-artctabtns">
            <Link className="v-gold" href="/apply">{t.common.freeScreening}</Link>
            <Link className="v-quiet" href="/apply?view=packages">{t.common.getStarted99}</Link>
          </div>
        </div>

        <div data-reveal>
        <h2 className="v-h2" style={{ marginTop: 54 }}>Other licenses and matters</h2>
        <ul className="v-list">
          {others.map((o) => <li key={o.slug}><Link href={`/licenses/${o.slug}`}>{o.h1}</Link></li>)}
        </ul>
        </div>
        <p className="v-legal v-mt">Attorney Advertising. Licensing decisions are made solely by the issuing authority; no outcome is promised. This page is general information, not legal advice.</p>
      </div>
      <Footer lang="en" />
    </div>
  );
}
