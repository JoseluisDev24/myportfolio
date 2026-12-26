import type { Metadata } from "next";
import { Archivo, Rethink_Sans, Schibsted_Grotesk } from "next/font/google";
import Hero from "@/components/hero/Hero";
import Header from "@/components/layout/header/Header";
import { getDictionary } from "@/lib/dictionaries";

// Página temporal para elegir la tipografía. Se borra al terminar el rediseño.
export const metadata: Metadata = {
  title: "Laboratorio",
  robots: { index: false, follow: false },
};

const schibsted = Schibsted_Grotesk({ subsets: ["latin"] });
const archivo = Archivo({ subsets: ["latin"] });
const rethink = Rethink_Sans({ subsets: ["latin"] });

const fonts = {
  schibsted: { name: "Schibsted Grotesk", className: schibsted.className },
  archivo: { name: "Archivo", className: archivo.className },
  rethink: { name: "Rethink Sans", className: rethink.className },
};

interface LaboratorioProps {
  params: Promise<{ locale: "es" | "en" }>;
  searchParams: Promise<{ fuente?: string }>;
}

export default async function LaboratorioPage({ params, searchParams }: LaboratorioProps) {
  const { locale } = await params;
  const { fuente } = await searchParams;
  const dict = await getDictionary(locale);
  const selected = fuente === "archivo" || fuente === "rethink" ? fuente : "schibsted";

  return (
    <div className={fonts[selected].className}>
      <Header dict={dict} locale={locale} />
      <main>
        <Hero dict={dict} />
      </main>
      <nav
        aria-label="Tipografía"
        className="site-grid fixed inset-x-0 top-20 z-20 flex flex-wrap gap-x-6"
      >
        {Object.entries(fonts).map(([key, font]) => (
          <a
            key={key}
            href={`?fuente=${key}`}
            aria-current={key === selected ? "page" : undefined}
            className={`nav-link ${font.className} aria-[current=page]:underline`}
          >
            {font.name}
          </a>
        ))}
      </nav>
    </div>
  );
}
