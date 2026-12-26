import Image from "next/image";

interface TurnafyProps {
  dict: Dictionary;
}

/** El campo 3D sigue detrás: el poste queda a la derecha, fuera del texto. */
export default function Turnafy({ dict }: TurnafyProps) {
  const { title, summary, role, stack, open, demo, imageAlt } = dict.turnafy;

  return (
    <section
      id="projects"
      data-scene-section
      aria-labelledby="turnafy-title"
      className="lg:min-h-[150svh]"
    >
      <div className="site-grid grid gap-10 pt-[66svh] pb-24 lg:sticky lg:top-0 lg:min-h-svh lg:grid-cols-12 lg:items-center lg:gap-8 lg:pt-24 lg:pb-10">
        <div className="max-w-[34rem] lg:col-span-4">
          <h2
            id="turnafy-title"
            className="text-[clamp(2.75rem,5vw,4.5rem)] leading-none font-extrabold tracking-[-0.03em]"
          >
            {title}
          </h2>
          <p className="mt-6 text-lg leading-relaxed">{summary}</p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-soft">{role}</p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-soft">{stack}</p>
          <ul className="mt-4 flex flex-wrap gap-x-7">
            <li>
              <a
                href="https://www.turnafy.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link inline-flex min-h-11 items-center"
              >
                {open}
              </a>
            </li>
            <li>
              <a
                href="https://www.turnafy.com/old-school"
                target="_blank"
                rel="noopener noreferrer"
                className="text-link inline-flex min-h-11 items-center"
              >
                {demo}
              </a>
            </li>
          </ul>
        </div>

        <Image
          src="/projects/turnafy-reserva.webp"
          alt={imageAlt}
          width={700}
          height={1396}
          sizes="(min-width: 1024px) 25vw, 320px"
          className="h-auto w-full max-w-80 rounded-md lg:col-span-3 lg:col-start-6 lg:max-h-[76svh] lg:w-auto lg:max-w-full"
        />
      </div>
    </section>
  );
}
