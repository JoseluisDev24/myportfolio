import Image from "next/image";

interface RuralDataProps {
  dict: Dictionary;
}

/** El margen de arriba es el camino desde el poste hasta la tranquera. */
export default function RuralData({ dict }: RuralDataProps) {
  const { title, status, summary, role, stack, imageAlt } = dict.ruralData;

  return (
    <section
      data-scene-section
      aria-labelledby="rural-data-title"
      className="mt-[70svh] lg:min-h-[150svh]"
    >
      <div className="site-grid grid gap-10 pt-[66svh] pb-24 lg:sticky lg:top-0 lg:min-h-svh lg:grid-cols-12 lg:items-center lg:gap-8 lg:pt-24 lg:pb-10">
        <div className="max-w-[34rem] lg:col-span-4">
          <h3
            id="rural-data-title"
            className="text-[clamp(2.75rem,5vw,4.5rem)] leading-none font-extrabold tracking-[-0.03em]"
          >
            {title}
          </h3>
          <p className="mt-3 text-lg font-semibold">{status}</p>
          <p className="mt-5 text-lg leading-relaxed">{summary}</p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-soft lg:text-[#c2c5c8]">{role}</p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-soft lg:text-[#c2c5c8]">{stack}</p>
        </div>

        <Image
          src="/projects/ruraldata-inicio.webp"
          alt={imageAlt}
          width={780}
          height={1598}
          sizes="(min-width: 1024px) 25vw, 320px"
          className="h-auto w-full max-w-80 rounded-md lg:col-span-3 lg:col-start-10 lg:max-h-[76svh] lg:w-auto lg:max-w-full lg:justify-self-end"
        />
      </div>
    </section>
  );
}
