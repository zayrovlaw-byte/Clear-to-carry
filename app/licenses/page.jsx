import Link from "next/link";
import { Nav, Footer, Eyebrow } from "@/lib/ui";
import HtmlLang from "@/lib/htmllang";
import { LICENSES } from "@/lib/licenses";
import { SITE } from "@/lib/meta";

export const metadata = {
  title: "NYC Gun Licenses: Carry, Premises, Rifle | Clear to Carry",
  description:
    "Every NYC firearm license in one place: concealed carry, premises, business, special carry, rifle and shotgun, security guard, plus denials and appeals.",
  alternates: { canonical: `${SITE}/licenses` },
};

export default function Licenses() {
  return (
    <div>
      <HtmlLang lang="en" />
      <Nav lang="en" />
      <div className="v-page">
        <Eyebrow>Licenses · New York City</Eyebrow>
        <h1 className="v-h1 v-h1sm">Every New York City firearm license, handled by an attorney</h1>
        <p className="v-lede v-ledesm">
          Pick the license you need, or the problem you are facing. Not sure which applies? The free 60-second screening will tell you.
        </p>
        <div className="v-protectgrid" style={{ marginTop: 40 }} data-reveal>
          {LICENSES.map((l) => (
            <Link className="v-protectcard" href={`/licenses/${l.slug}`} key={l.slug} style={{ textDecoration: "none", color: "inherit" }}>
              <div className="v-protecttitle">{l.nav}</div>
              <p className="v-protecttext">{l.metaDescription}</p>
            </Link>
          ))}
        </div>
        <div className="v-artctabtns" style={{ marginTop: 40 }}>
          <Link className="v-gold" href="/apply">Do I qualify? · 60 seconds</Link>
        </div>
      </div>
      <Footer lang="en" />
    </div>
  );
}
