import "./globals.css";
import Reveal from "./reveal";

/* metadataBase presumes the production domain. If launch lands on a different
   domain, change it here and in app/sitemap.js + app/robots.js. */
export const metadata = {
  metadataBase: new URL("https://cleartocarrynyc.com"),
  title: "NYC Pistol License & Concealed Carry Lawyer | Clear to Carry",
  description:
    "New York City pistol licensing, handled entirely by counsel. Carry, premise, business, special carry, long gun, and security guard licenses. Attorney-handled, start to license. Free eligibility screening in 60 seconds; $159 consultation credited toward your retainer.",
  keywords:
    "NYC pistol license lawyer, NYC concealed carry license, NYPD License Division attorney, NYC gun permit, premises license NYC, pistol license denied NYC, Second Amendment lawyer NYC",
  openGraph: {
    title: "Clear to Carry | Protect your home. Protect your business.",
    description:
      "NYC pistol licensing, handled entirely by counsel. Filed complete the first time, 180-day clock enforced. See if you qualify in 60 seconds.",
    type: "website",
    siteName: "Clear to Carry",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Clear to Carry · Pistol Licensing Service" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Clear to Carry | NYC Pistol Licensing Service",
    description: "Handled entirely by counsel. Filed complete the first time. See if you qualify in 60 seconds.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Inter:wght@400;500&display=swap"
          rel="stylesheet"
        />
        {/* Local-business structured data: how Google connects this site to
            "pistol license attorney NYC" queries and shows address and phone. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LegalService",
              name: "Clear to Carry",
              alternateName: "Zayrov Law, P.C.",
              description:
                "New York City pistol licensing service. Carry, premise, business, special carry, long gun, and security guard licenses, plus denials and appeals, handled by an attorney.",
              url: "https://cleartocarrynyc.com",
              telephone: "+1-347-335-5723",
              priceRange: "$$",
              address: {
                "@type": "PostalAddress",
                streetAddress: "3400 Lawson Blvd.",
                addressLocality: "Oceanside",
                addressRegion: "NY",
                postalCode: "11572",
                addressCountry: "US",
              },
              areaServed: [
                { "@type": "City", name: "New York" },
                ...["Manhattan", "Brooklyn", "Queens", "Bronx", "Staten Island"].map((name) => ({ "@type": "AdministrativeArea", name })),
              ],
              parentOrganization: { "@type": "LegalService", name: "Zayrov Law, P.C.", url: "https://zayrovlaw.com" },
              sameAs: ["https://zayrovlaw.com/practice/pistol-permits"],
              knowsAbout: ["NYC pistol licenses", "Concealed carry licenses", "NYPD License Division", "Premises licenses", "Special carry licenses", "Rifle and shotgun permits", "Pistol license denials and appeals", "Article 78 proceedings", "Second Amendment"],
              knowsLanguage: ["en", "es", "ru", "he"],
            }),
          }}
        />
      </head>
      <body>
        {children}
        <Reveal />
      </body>
    </html>
  );
}
