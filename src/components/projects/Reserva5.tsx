import Image from "next/image";

interface Reserva5Props {
  dict: Dictionary;
}

/** El margen de arriba es el camino desde la ropa tendida hasta la canchita. */
export default function Reserva5({ dict }: Reserva5Props) {
  const { title, summary, role, stack, open, code, imageAlt } = dict.reserva5;

  return (
    <section
      data-scene-section
      aria-labelledby="reserva5-title"
      className="mt-[70svh] lg:min-h-[150svh]"
    >
      <div className="site-grid grid pt-[66svh] pb-24 lg:sticky lg:top-0 lg:min-h-svh lg:grid-cols-12 lg:content-center lg:gap-x-8 lg:pt-20 lg:pb-8">
        <div className="lg:col-span-6 lg:col-start-7">
          <h3
            id="reserva5-title"
            className="text-[clamp(2.75rem,5vw,4.5rem)] leading-none font-extrabold tracking-[-0.03em]"
          >
            {title}
          </h3>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed">{summary}</p>

          <Image
            src="/projects/reserva5-canchas.webp"
            alt={imageAlt}
            width={1400}
            height={875}
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="mt-8 h-auto w-full rounded-md object-cover object-top lg:mt-6 lg:max-h-[min(42svh,calc(100svh-29rem))]"
          />

          <p className="mt-6 max-w-[38rem] text-[1.0625rem] leading-relaxed text-soft">
            {role} {stack}
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-7">
            <li>
              <a
                href="https://reservation-system-beta-blond.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link inline-flex min-h-11 items-center"
              >
                {open}
              </a>
            </li>
            <li>
              <a
                href="https://github.com/JoseluisDev24/reservation-system"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link inline-flex min-h-11 items-center"
              >
                {code}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
