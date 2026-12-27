import type { Metadata } from "next";

export type Locale = "es" | "en";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.jrosano.com";

export const siteName = "José Rosano";

/** Las versiones de una página por idioma. Sin idioma, el sitio abre en español. */
export function getLanguages(path: string) {
  return {
    es: `${siteUrl}/es${path}`,
    en: `${siteUrl}/en${path}`,
    "x-default": `${siteUrl}/es${path}`,
  };
}

interface PageMetadata {
  locale: Locale;
  /** Lo que va después del idioma: "" en la portada, "/projects" en proyectos. */
  path: string;
  title: string;
  description: string;
}

/** Next no combina `openGraph` entre layout y página: cada página lo lleva entero. */
export function createMetadata({ locale, path, title, description }: PageMetadata): Metadata {
  const url = `${siteUrl}/${locale}${path}`;
  const image = {
    url: `/og/${locale}.jpg`,
    width: 1200,
    height: 630,
    alt:
      locale === "es"
        ? "José Luis Rosano, desarrollador fullstack"
        : "José Luis Rosano, fullstack developer",
  };

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages: getLanguages(path) },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type: "website",
      locale: locale === "es" ? "es_UY" : "en_US",
      alternateLocale: locale === "es" ? "en_US" : "es_UY",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
