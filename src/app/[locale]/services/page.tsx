import type { Metadata } from "next";
import { getDictionary } from "@/lib/dictionaries";
import { createMetadata } from "@/lib/seo";
import Header from "@/components/layout/header/Header";
import Footer from "@/components/layout/Footer";
import Services from "@/components/services/Services";

type LocaleParams = { params: Promise<{ locale: "es" | "en" }> };

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { locale } = await params;

  return createMetadata({
    locale,
    path: "/services",
    title: locale === "es" ? "Servicios | José Rosano" : "Services | José Rosano",
    description:
      locale === "es"
        ? "Diseño y desarrollo de sitios web en Uruguay: landing de negocio, sitio corporativo, tienda online y turnos para barberías, con precios y ejemplos."
        : "Website design and development in Uruguay: business landing, corporate website, online store and barbershop bookings, with prices and examples.",
  });
}

export default async function ServicesPage({ params }: LocaleParams) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  return (
    <>
      <Header dict={dict} locale={locale} />
      <Services dict={dict} />
      <Footer dict={dict} locale={locale} />
    </>
  );
}
