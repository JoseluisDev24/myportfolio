import Link from "next/link";
import ProjectsTitle from "@/components/projects/ProjectsTitle";
import Turnafy from "@/components/projects/Turnafy";
import Reserva5 from "@/components/projects/Reserva5";
import RuralData from "@/components/projects/RuralData";
import Store from "@/components/projects/Store";
import Contact from "@/components/contact/Contact";
import About from "@/components/about/About";
import Header from "@/components/layout/header/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/hero/Hero";

interface ClientHomeProps {
  dict: Dictionary;
  locale: "es" | "en";
}

export default function ClientHome({ dict, locale }: ClientHomeProps) {
  return (
    <>
      <Header dict={dict} locale={locale} />

      <main id="main" tabIndex={-1}>
        <Hero dict={dict} />
        <section id="projects" aria-labelledby="projects-title" className="relative">
          <ProjectsTitle dict={dict} />
          <Turnafy dict={dict} />
          <RuralData dict={dict} />
          <Store dict={dict} />
          <Reserva5 dict={dict} />
          <div className="site-grid pb-16 lg:grid lg:grid-cols-12 lg:gap-x-8">
            <Link
              href={`/${locale}/projects`}
              className="text-link inline-flex min-h-11 items-center text-lg lg:col-span-6 lg:col-start-7"
            >
              {dict.projects.viewAll}
            </Link>
          </div>
        </section>

        <About dict={dict} />
        <Contact dict={dict} locale={locale} />
      </main>

      <Footer dict={dict} locale={locale} />
    </>
  );
}
