import Image from "next/image";

interface StoreProps {
  dict: Dictionary;
}

/** El margen de arriba es el camino desde la tranquera hasta la ropa tendida. */
export default function Store({ dict }: StoreProps) {
  const { title, summary, stack, open, imageAlt } = dict.store;

  return (
    <section
      data-scene-section
      aria-labelledby="store-title"
      className="mt-[70svh] lg:min-h-[150svh]"
    >
      <div className="site-grid grid pt-[66svh] pb-24 lg:sticky lg:top-0 lg:min-h-svh lg:grid-cols-12 lg:content-center lg:gap-x-8 lg:pt-20 lg:pb-8">
        <div className="lg:col-span-5">
          <h3
            id="store-title"
            className="text-[clamp(2.75rem,5vw,4.5rem)] leading-none font-extrabold tracking-[-0.03em]"
          >
            {title}
          </h3>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed">{summary}</p>

          <Image
            src="/projects/tienda-portada.webp"
            alt={imageAlt}
            width={1400}
            height={875}
            sizes="(min-width: 1024px) 38vw, 90vw"
            className="mt-8 h-auto w-full rounded-md object-cover object-top lg:mt-6 lg:max-h-[min(42svh,calc(100svh-29rem))]"
          />

          <p className="mt-6 text-[1.0625rem] leading-relaxed text-soft">{stack}</p>
          <a
            href="https://store-premium-tan.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-link mt-3 inline-flex min-h-11 items-center"
          >
            {open}
          </a>
        </div>
      </div>
    </section>
  );
}
