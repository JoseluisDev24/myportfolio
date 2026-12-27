import type { Metadata } from "next";
import { getDictionary } from "@/lib/dictionaries";
import { createMetadata, siteName, siteUrl } from "@/lib/seo";
import ClientHome from "./ClientHome";

type LocaleParams = { params: Promise<{ locale: "es" | "en" }> };

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { locale } = await params;

  return createMetadata({
    locale,
    path: "",
    title: locale === "es" ? "José Rosano | Desarrollador Full-Stack" : "José Rosano | Full-Stack Developer",
    description:
      locale === "es"
        ? "Desarrollador full-stack de Uruguay. Sistemas web con Next.js, React y TypeScript: turnos para barberías, trazabilidad ganadera, tiendas online y reservas."
        : "Full-stack developer from Uruguay. Web systems built with Next.js, React and TypeScript: barbershop bookings, cattle traceability, online stores and reservations.",
  });
}

export default async function Home({ params }: LocaleParams) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  const person = {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: "José Luis Rosano",
    alternateName: "José Rosano",
    url: siteUrl,
    image: `${siteUrl}/perfil-arms2.png`,
    jobTitle: locale === "es" ? "Desarrollador Full-Stack" : "Full-Stack Developer",
    description: dict.about.description,
    email: `mailto:${dict.about.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Sarandí Grande",
      addressRegion: "Florida",
      addressCountry: "UY",
    },
    alumniOf: { "@type": "EducationalOrganization", name: "Instituto BIOS" },
    knowsAbout: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Express",
      "MongoDB",
      "PostgreSQL",
      "Supabase",
      "Tailwind CSS",
    ],
    sameAs: [
      "https://github.com/JoseluisDev24",
      "https://www.linkedin.com/in/joseluisdev24",
    ],
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: siteName,
        url: siteUrl,
        inLanguage: ["es", "en"],
        author: { "@id": person["@id"] },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ClientHome dict={dict} locale={locale} />
    </>
  );
}
