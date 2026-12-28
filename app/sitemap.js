import { ACTIVE_LOCALES as LOCALES, DEFAULT_LOCALE, lp } from "@/lib/i18n";
import { SITE } from "@/lib/meta";
import { BLOG_META } from "@/lib/schema";
import { LICENSES } from "@/lib/licenses";

const PATHS = [
  "/", "/apply", "/why-us", "/your-rights", "/blog", "/attorney", "/faq", "/privacy",
  ...BLOG_META.map((p) => "/blog/" + p.slug),
  "/licenses",
  "/pricing",
  ...LICENSES.map((l) => "/licenses/" + l.slug),
];

export default function sitemap() {
  const now = new Date();
  const out = [];
  for (const path of PATHS) {
    const languages = {};
    for (const code of LOCALES) languages[code] = SITE + lp(code, path);
    for (const code of LOCALES) {
      out.push({
        url: SITE + lp(code, path),
        lastModified: now,
        changeFrequency: path === "/" ? "weekly" : "monthly",
        priority: path === "/" ? 1 : path === "/apply" ? 0.9 : path.startsWith("/licenses") ? 0.8 : 0.6,
        alternates: { languages: { ...languages, "x-default": SITE + lp(DEFAULT_LOCALE, path) } },
      });
    }
  }
  return out;
}
