import Image from "next/image";

interface ServicesProps {
  dict: Dictionary;
}

const WHATSAPP_NUMBER = "59892171503";

const SERVICES = [
  {
    key: "businessLanding",
    image: "/projects/servicio-landing.webp",
    demo: "https://landing-optica.vercel.app/",
  },
  {
    key: "corporateWebsite",
    image: "/projects/servicio-corporativo.webp",
    demo: "https://barraca-institucional.vercel.app/",
  },
  {
    key: "adminStore",
    image: "/projects/tienda-portada.webp",
    demo: "https://store-premium-tan.vercel.app/",
  },
  {
    key: "barbershopApp",
    image: "/projects/servicio-turnafy.webp",
    demo: "https://www.turnafy.com",
  },
] as const;

export default function Services({ dict }: ServicesProps) {
  const { title, subtitle, cta, whatsappMessage, items } = dict.services;

  return (
    <main id="main" tabIndex={-1} className="site-grid pt-10 pb-24 lg:pt-16">
      <h1 className="text-[clamp(2.75rem,7vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">
        {title}
      </h1>
      <p className="mt-6 max-w-[36rem] text-xl leading-relaxed">{subtitle}</p>

      <ul className="mt-14 grid gap-20 lg:mt-20 lg:gap-28">
        {SERVICES.map(({ key, image, demo }, index) => {
          const { name, price, note, description, features, demoLabel } = items[key];
          const message = encodeURIComponent(`${whatsappMessage} ${name}`);

          return (
            <li key={key} className="grid gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Recorte apaisado: alcanza para ver el estilo del sitio. */}
              <Image
                src={image}
                alt=""
                width={1400}
                height={875}
                priority={index === 0}
                sizes="(min-width: 1024px) 45vw, 90vw"
                className="aspect-15/7 w-full self-start rounded-md object-cover object-top lg:col-span-6"
              />
              <div className="lg:col-span-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                  <h2 className="text-[clamp(1.75rem,2.6vw,2.5rem)] leading-tight font-extrabold tracking-[-0.03em]">
                    {name}
                  </h2>
                  <p className="text-2xl font-semibold">{price}</p>
                </div>
                {note && <p className="mt-1 text-lg font-semibold">{note}</p>}
                <p className="mt-3 max-w-[38rem] text-lg leading-relaxed">{description}</p>
                <ul className="mt-4 grid gap-x-8 gap-y-1 text-[1.0625rem] leading-relaxed text-soft sm:grid-cols-2">
                  {features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <ul className="mt-4 flex flex-wrap gap-x-7">
                  <li>
                    <a
                      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link inline-flex min-h-11 items-center"
                    >
                      {cta}
                    </a>
                  </li>
                  <li>
                    <a
                      href={demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link inline-flex min-h-11 items-center"
                    >
                      {demoLabel}
                    </a>
                  </li>
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
