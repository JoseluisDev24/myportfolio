"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ToggleLanguage from "@/components/language/buttonLanguage/ToggleLanguage";
import ToggleSound from "@/components/sound/ToggleSound";
import MenuButton from "./MenuButton";
import MobileMenu from "./MobileMenu";

// Con este scroll, en píxeles, el vidrio del menú se completa.
const GLASS_SCROLL = 24;
// El corte `lg` de Tailwind: desde acá los enlaces van en la barra.
const DESKTOP_QUERY = "(min-width: 1024px)";

export interface MenuItem {
  name: string;
  href: string;
  target?: string;
}

interface HeaderClientProps {
  dict: Dictionary;
  locale: "es" | "en";
}

export default function HeaderClient({ dict, locale }: HeaderClientProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!isOpen) return;
    const close = () => setIsOpen(false);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      menuButtonRef.current?.focus();
    };

    // Con el menú abierto, el resto de la página no se mueve ni recibe foco.
    // Va en <body>: en <html> el encabezado deja de quedar fijo.
    const { style } = document.body;
    const siblings = [...(headerRef.current?.parentElement?.children ?? [])].filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element !== headerRef.current
    );
    siblings.forEach((element) => (element.inert = true));
    style.overflow = "hidden";

    const desktop = window.matchMedia(DESKTOP_QUERY);
    desktop.addEventListener("change", close);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      siblings.forEach((element) => (element.inert = false));
      style.overflow = "";
      desktop.removeEventListener("change", close);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > GLASS_SCROLL);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const projects: MenuItem = { name: dict.header.projects, href: `/${locale}#projects` };
  const about: MenuItem = { name: dict.header.about, href: `/${locale}#about` };
  const services: MenuItem = { name: dict.header.templates, href: `/${locale}/services` };
  const resume: MenuItem = {
    name: dict.header.resume,
    href: "/JoseluisRosanoCV.pdf",
    target: "_blank",
  };
  const contact: MenuItem = { name: dict.header.contact, href: `/${locale}#footer` };

  return (
    <header ref={headerRef} className="sticky top-0 z-20 w-full">
      <div
        aria-hidden
        data-scrolled={isScrolled}
        data-open={isOpen}
        className="nav-glass absolute inset-0"
      />

      <div className="site-grid relative z-10 flex h-16 items-center justify-between">
        <Link
          href={`/${locale}`}
          aria-label="JRDev"
          onClick={() => setIsOpen(false)}
          className="inline-flex min-h-11 items-center text-2xl font-bold tracking-[-0.03em]"
        >
          JR<span className="text-brand">Dev</span>
        </Link>

        <div className="flex items-center gap-2 lg:gap-6">
          <nav aria-label={dict.header.menu} className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {[projects, about, services, resume, contact].map(({ name, href, target }) => (
                <li key={href}>
                  <Link href={href} target={target} className="nav-link">
                    {name}
                  </Link>
                </li>
              ))}
              <li className="ml-4">
                <ToggleLanguage currentLocale={locale} />
              </li>
            </ul>
          </nav>

          <ToggleSound dict={dict} />

          <MenuButton
            ref={menuButtonRef}
            isOpen={isOpen}
            label={isOpen ? dict.header.close : dict.header.menu}
            onClick={() => setIsOpen((open) => !open)}
          />
        </div>
      </div>

      <MobileMenu
        isOpen={isOpen}
        label={dict.header.menu}
        locale={locale}
        items={[projects, about, services, contact]}
        resume={resume}
        pathname={pathname}
        onNavigate={() => setIsOpen(false)}
      />
    </header>
  );
}
