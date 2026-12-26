import Projects from "@/components/projects/Projects";
import Turnafy from "@/components/projects/Turnafy";
import Reserva5 from "@/components/projects/Reserva5";
import RuralData from "@/components/projects/RuralData";
import Store from "@/components/projects/Store";
import About from "@/components/about/About";
import Skills from "@/components/skills/Skills";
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

      <main>
        <Hero dict={dict} />
        <Turnafy dict={dict} />
        <RuralData dict={dict} />
        <Reserva5 dict={dict} />
        <Store dict={dict} />

        {/* Secciones anteriores: se reemplazan una por una en los próximos pasos. */}
        <div className="mx-auto w-full max-w-5xl overflow-x-clip px-4 md:px-0">
          <section>
            <Projects dict={dict} locale={locale} />
          </section>
          <section id="about" className="scroll-mt-20">
            <About dict={dict} />
          </section>
          <section>
            <Skills dict={dict} />
          </section>
        </div>
      </main>

      <Footer dict={dict} locale={locale} />
    </>
  );
}
