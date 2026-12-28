import { notFound } from "next/navigation";
import License from "@/lib/pages/License";
import { LICENSES, licenseBySlug } from "@/lib/licenses";
import { SITE } from "@/lib/meta";

export const dynamicParams = false;
export function generateStaticParams() {
  return LICENSES.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }) {
  const l = licenseBySlug((await params).slug);
  if (!l) return {};
  const url = `${SITE}/licenses/${l.slug}`;
  return {
    title: l.metaTitle,
    description: l.metaDescription,
    alternates: { canonical: url },
    openGraph: { title: l.metaTitle, description: l.metaDescription, url, type: "website", siteName: "Clear to Carry", images: [{ url: "/og.png", width: 1200, height: 630 }] },
  };
}

export default async function Route({ params }) {
  const l = licenseBySlug((await params).slug);
  if (!l) notFound();
  return <License l={l} />;
}
