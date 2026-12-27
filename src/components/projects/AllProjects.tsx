import Image from "next/image";
import Link from "next/link";

interface ProjectLink {
  label: string;
  href: string;
}

interface Project {
  title: string;
  /** Aclaración corta, por ejemplo si todavía está en desarrollo. */
  status?: string;
  summary: string;
  stack: string;
  image: string;
  imageAlt?: string;
  links: ProjectLink[];
}

interface AllProjectsProps {
  dict: Dictionary;
  locale: "es" | "en";
}

function ProjectText({ title, status, summary, stack, links }: Project) {
  return (
    <div className="max-w-[34rem]">
      <h2 className="text-[clamp(2rem,3.4vw,3.25rem)] leading-none font-extrabold tracking-[-0.03em]">
        {title}
      </h2>
      {status && <p className="mt-3 text-lg font-semibold">{status}</p>}
      <p className="mt-4 text-lg leading-relaxed">{summary}</p>
      <p className="mt-3 text-[1.0625rem] leading-relaxed text-soft">{stack}</p>
      <ProjectLinks links={links} />
    </div>
  );
}

function ProjectLinks({ links }: { links: ProjectLink[] }) {
  if (!links.length) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-x-7">
      {links.map(({ label, href }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link inline-flex min-h-11 items-center"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function AllProjects({ dict, locale }: AllProjectsProps) {
  const { turnafy, ruralData, store, reserva5, projects } = dict;
  const { items, open, code } = projects;
  const openLink = (title: string, href: string) => ({ label: `${open} ${title}`, href });
  const codeLink = (repo: string) => ({
    label: code,
    href: `https://github.com/JoseluisDev24/${repo}`,
  });

  // Los que se usan desde el celular: la captura es alta y va entera.
  const phoneProjects: Project[] = [
    {
      ...turnafy,
      image: "/projects/turnafy-reserva.webp",
      links: [{ label: turnafy.open, href: "https://www.turnafy.com" }],
    },
    { ...ruralData, image: "/projects/ruraldata-inicio.webp", links: [] },
  ];

  const wideProjects: Project[] = [
    {
      ...store,
      image: "/projects/tienda-portada.webp",
      links: [{ label: store.open, href: "https://store-premium-tan.vercel.app" }],
    },
    {
      ...reserva5,
      image: "/projects/reserva5-canchas.webp",
      links: [
        { label: reserva5.open, href: "https://reservation-system-beta-blond.vercel.app" },
        { label: reserva5.code, href: "https://github.com/JoseluisDev24/reservation-system" },
      ],
    },
  ];

  const others: Project[] = [
    {
      ...items.elpreciado,
      stack: "Next.js, Framer Motion, Tailwind, Auth.js",
      image: "/projects/elpreciado.png",
      links: [
        openLink(items.elpreciado.title, "https://el-preciado-viajes.vercel.app/"),
        codeLink("el-preciado-viajes"),
      ],
    },
    {
      ...items.kinesiologyLanding,
      stack: "Next.js, Framer Motion, Tailwind",
      image: "/projects/kine.png",
      links: [openLink(items.kinesiologyLanding.title, "https://kine-page.vercel.app")],
    },
    {
      ...items.tradeUPclone,
      stack: "Next.js, MUI",
      image: "/projects/tradeUp.png",
      links: [openLink(items.tradeUPclone.title, "https://card-trading-two.vercel.app")],
    },
    {
      ...items.gymLanding,
      stack: "Next.js, Framer Motion, Tailwind",
      image: "/projects/gym.png",
      links: [openLink(items.gymLanding.title, "https://gym-hub-eta.vercel.app")],
    },
    {
      ...items.weather,
      stack: "Next.js, Tailwind, OpenWeatherMap",
      image: "/projects/clima.jpg",
      links: [
        openLink(items.weather.title, "https://weather-app-green-ten-93.vercel.app/"),
        codeLink("weather-app"),
      ],
    },
    {
      ...items.website,
      stack: "Vite, Sass",
      image: "/projects/sarandifit.png",
      links: [openLink(items.website.title, "https://sarandifit-prueba.netlify.app/")],
    },
    {
      ...items.portfolio,
      stack: "Next.js, Tailwind",
      image: "/projects/portfolio.png",
      links: [codeLink("myportfolio")],
    },
  ];

  return (
    <main id="main" tabIndex={-1} className="site-grid pt-10 pb-24 lg:pt-16">
      <h1 className="max-w-[14ch] text-[clamp(2.75rem,7vw,6rem)] leading-[0.95] font-extrabold tracking-[-0.03em]">
        {projects.allTitle}
      </h1>

      <ul className="mt-14 grid gap-16 lg:mt-20 lg:grid-cols-2 lg:gap-12">
        {phoneProjects.map((project, index) => (
          <li
            key={project.title}
            className="grid gap-6 sm:grid-cols-[minmax(0,15rem)_1fr] sm:items-center sm:gap-8"
          >
            <Image
              src={project.image}
              alt={project.imageAlt ?? ""}
              width={700}
              height={1396}
              priority={index === 0}
              sizes="16rem"
              className="aspect-1/2 w-full max-w-60 rounded-md object-cover object-top"
            />
            <ProjectText {...project} />
          </li>
        ))}
      </ul>

      <ul className="mt-16 grid gap-16 lg:mt-24 lg:gap-24">
        {wideProjects.map((project) => (
          <li key={project.title} className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
            <Image
              src={project.image}
              alt={project.imageAlt ?? ""}
              width={1400}
              height={875}
              sizes="(min-width: 1024px) 55vw, 90vw"
              className="h-auto w-full rounded-md lg:col-span-7"
            />
            <div className="lg:col-span-5">
              <ProjectText {...project} />
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-24 text-[clamp(2rem,3.4vw,3.25rem)] leading-none font-extrabold tracking-[-0.03em] lg:mt-36">
        {projects.others}
      </h2>
      <ul className="mt-10 grid gap-x-8 gap-y-12 lg:grid-cols-2 lg:gap-x-12">
        {others.map(({ title, summary, stack, image, links }) => (
          <li key={title} className="grid gap-4 sm:grid-cols-[15rem_1fr] sm:gap-6">
            {/* El título está al lado: la captura no agrega nada para quien no la ve. */}
            <div className="relative aspect-21/10 self-start overflow-hidden rounded-md">
              <Image
                src={image}
                alt=""
                fill
                sizes="(min-width: 640px) 15rem, 90vw"
                className="object-cover object-top"
              />
            </div>
            <div>
              <h3 className="text-xl leading-tight font-bold tracking-[-0.01em]">{title}</h3>
              <p className="mt-2 text-[1.0625rem] leading-relaxed">{summary}</p>
              <p className="mt-1 leading-relaxed text-soft">{stack}</p>
              <ProjectLinks links={links} />
            </div>
          </li>
        ))}
      </ul>

      <Link href={`/${locale}`} className="text-link mt-16 inline-flex min-h-11 items-center text-lg">
        {projects.backHome}
      </Link>
    </main>
  );
}
