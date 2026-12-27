import type { Metadata } from "next";
import { getDictionary } from "@/lib/dictionaries";
import { createMetadata } from "@/lib/seo";
import Header from "@/components/layout/header/Header";
import Footer from "@/components/layout/Footer";
import AllProjects from "@/components/projects/AllProjects";

type LocaleParams = { params: Promise<{ locale: "es" | "en" }> };

export async function generateMetadata({
  params,
}: LocaleParams): Promise<Metadata> {
  const { locale } = await params;

  return createMetadata({
    locale,
    path: "/projects",
    title: locale === "es" ? "Proyectos | José Rosano" : "Projects | José Rosano",
    description:
      locale === "es"
        ? "Proyectos de José Rosano: Turnafy, RuralData, Reservá5, tiendas online y otros trabajos con Next.js, React y TypeScript."
        : "Projects by José Rosano: Turnafy, RuralData, Reservá5, online stores and other work built with Next.js, React and TypeScript.",
  });
}

export default async function ProjectsPage({ params }: LocaleParams) {
  const { locale } = await params;
  const dict = await getDictionary(locale);

  return (
    <>
      <Header dict={dict} locale={locale} />
      <AllProjects dict={dict} locale={locale} />
      <Footer dict={dict} locale={locale} />
    </>
  );
}
