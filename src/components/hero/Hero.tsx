import SoundHint from "@/components/sound/SoundHint";

interface HeroProps {
  dict: Dictionary;
}

export default function Hero({ dict }: HeroProps) {
  const { name, role, intro, projects, resume, resumeFile, contact } = dict.hero;

  return (
    // El alto extra es el camino por el campo hasta el poste.
    <section data-scene-section className="-mt-16 min-h-[200svh]">
      <div className="site-grid grid min-h-svh content-end gap-8 pt-24 pb-8 md:grid-cols-2 md:items-end md:pb-14">
        <h1 className="hero-name text-[clamp(4rem,10vw,9rem)] leading-[0.88] font-extrabold tracking-[-0.03em] uppercase">
          {name.split(" ").map((word) => (
            <span key={word} className="block">{word} </span>
          ))}
        </h1>

        <div data-hero-copy className="hero-copy md:ml-[17%]">
          <p className="text-[1.375rem] leading-snug font-medium tracking-[-0.01em] md:text-[1.75rem]">
            {role}
          </p>
          <p className="mt-2 max-w-[38ch] text-[1.0625rem] leading-relaxed text-soft md:text-lg">
            {intro}
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-6 md:mt-5 md:gap-x-7">
            <li>
              <a href="#projects" className="text-link inline-flex min-h-11 items-center">
                {projects}
              </a>
            </li>
            <li>
              <a
                href={resumeFile}
                download
                className="text-link inline-flex min-h-11 items-center"
              >
                {resume}
              </a>
            </li>
            <li>
              <a href="#contact" className="text-link inline-flex min-h-11 items-center">
                {contact}
              </a>
            </li>
          </ul>
          <SoundHint dict={dict} />
        </div>
      </div>
    </section>
  );
}
