"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ToggleLanguage from "@/components/language/buttonLanguage/ToggleLanguage";
import ToggleSound from "@/components/sound/ToggleSound";

// Con este scroll, en píxeles, el menú deja de ser transparente.
const GLASS_SCROLL = 24;

interface HeaderClientProps {
  dict: Dictionary;
  locale: "es" | "en";
}

export default function HeaderClient({ dict, locale }: HeaderClientProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isOpen]);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > GLASS_SCROLL);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const menuItems = [
    { name: dict.header.projects, href: `/${locale}#projects` },
    { name: dict.header.about, href: `/${locale}#about` },
    { name: dict.header.templates, href: `/${locale}/services` },
    { name: dict.header.resume, href: "/JoseluisRosanoCV.pdf", target: "_blank" },
    { name: dict.header.contact, href: `/${locale}#footer` },
  ];

  const links = menuItems.map((item) => (
    <li key={item.href}>
      <Link
        href={item.href}
        target={item.target}
        onClick={() => setIsOpen(false)}
        className="nav-link"
      >
        {item.name}
      </Link>
    </li>
  ));

  return (
    <header className="sticky top-0 z-20 w-full">
      <div
        aria-hidden
        data-visible={isScrolled || isOpen}
        data-solid={isOpen}
        className="nav-glass absolute inset-0"
      />

      <nav
        aria-label={dict.header.menu}
        className="site-grid relative flex h-16 items-center justify-between"
      >
        <Link
          href={`/${locale}`}
          aria-label="JRDev"
          className="inline-flex min-h-11 items-center text-2xl font-bold tracking-[-0.03em]"
        >
          JR<span className="text-brand">Dev</span>
        </Link>

        <div className="flex items-center gap-4 lg:gap-6">
          <ul className="hidden items-center gap-8 lg:flex">
            {links}
            <li className="ml-4">
              <ToggleLanguage currentLocale={locale} />
            </li>
          </ul>

          <ToggleSound dict={dict} />

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsOpen((open) => !open)}
            className="nav-link cursor-pointer lg:hidden"
          >
            {isOpen ? dict.header.close : dict.header.menu}
          </button>
        </div>

        <ul
          id="mobile-menu"
          hidden={!isOpen}
          className="site-grid absolute inset-x-0 top-full bg-night pt-2 pb-6 text-2xl lg:hidden"
        >
          {links}
          <li className="mt-4 text-lg">
            <ToggleLanguage currentLocale={locale} />
          </li>
        </ul>
      </nav>
    </header>
  );
}
