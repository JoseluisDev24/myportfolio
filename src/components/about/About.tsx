interface AboutProps {
  dict: Dictionary;
}

/** El margen de arriba es el camino desde la canchita hasta el fogón. */
export default function About({ dict }: AboutProps) {
  const { title, description, stack, workIntro, work, github } = dict.about;

  return (
    <section
      id="about"
      data-scene-section
      aria-labelledby="about-title"
      className="mt-[20svh] lg:min-h-[115svh]"
    >
      <div className="site-grid grid pt-[66svh] pb-24 lg:sticky lg:top-0 lg:min-h-svh lg:grid-cols-12 lg:content-center lg:gap-x-8 lg:pt-20 lg:pb-8">
        <div className="max-w-[34rem] lg:col-span-5">
          <h2
            id="about-title"
            className="text-[clamp(2.75rem,5vw,4.5rem)] leading-none font-extrabold tracking-[-0.03em]"
          >
            {title}
          </h2>
          <p className="mt-6 text-lg leading-relaxed">{description}</p>
          <p className="mt-4 text-lg leading-relaxed">
            {workIntro}{" "}
            <a
              href="https://tcgmarket.uy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              TCG Market
            </a>
            , {work}
          </p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-soft lg:text-[#c2c5c8]">{stack}</p>
          <ul className="mt-4 flex flex-wrap gap-x-7">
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
              <a
                href="https://github.com/JoseluisDev24"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link inline-flex min-h-11 items-center"
              >
                {github}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
