import Link from "next/link";

interface ContactProps {
  dict: Dictionary;
  locale: "es" | "en";
}

/** Va pegado a Sobre mí: la cámara se aleja del fogón mientras sube el texto. */
export default function Contact({ dict, locale }: ContactProps) {
  const { title, description, email, services } = dict.contact;

  return (
    <section
      id="contact"
      data-scene-section
      aria-labelledby="contact-title"
    >
      <div className="site-grid flex min-h-svh flex-col items-center justify-center pt-[22svh] pb-[24svh] text-center">
        <h2
          id="contact-title"
          className="max-w-[18ch] text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance"
        >
          {title}
        </h2>
        <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-pretty">{description}</p>
        <a
          href={`mailto:${dict.about.email}`}
          className="mt-8 inline-flex min-h-12 items-center rounded-[3px] bg-ink px-6 text-[1.0625rem] font-semibold text-ground transition-colors duration-150 hover:bg-white"
        >
          {email}
        </a>
        {/* A la vista, para copiarlo si el botón no abre ningún programa. */}
        <p className="mt-3 text-soft">{dict.about.email}</p>
        <ul className="mt-3 flex flex-wrap justify-center gap-x-7">
          <li>
            <a
              href="https://wa.me/59892171503"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link inline-flex min-h-11 items-center"
            >
              WhatsApp
            </a>
          </li>
          <li>
            <a
              href="/JoseluisRosanoCV.pdf"
              download
              className="text-link inline-flex min-h-11 items-center"
            >
              {dict.hero.resume}
            </a>
          </li>
          <li>
            <Link href={`/${locale}/services`} className="text-link inline-flex min-h-11 items-center">
              {services}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
