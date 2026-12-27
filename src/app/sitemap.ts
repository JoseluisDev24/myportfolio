import type { MetadataRoute } from "next";
import { getLanguages, siteUrl } from "@/lib/seo";

const locales = ["es", "en"] as const;
const paths = ["", "/projects", "/services"];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${siteUrl}/${locale}${path}`,
      alternates: { languages: getLanguages(path) },
    }))
  );
}
