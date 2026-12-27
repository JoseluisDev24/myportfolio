"use client";

import { usePathname } from "next/navigation";

interface ToggleLanguageProps {
  currentLocale: "es" | "en";
}

export default function ToggleLanguage({ currentLocale }: ToggleLanguageProps) {
  const pathname = usePathname();
  const nextLocale = currentLocale === "es" ? "en" : "es";

  // Enlace común y no <Link>: al recargar se actualiza el idioma de <html>.
  return (
    <a
      href={pathname.replace(`/${currentLocale}`, `/${nextLocale}`)}
      hrefLang={nextLocale}
      lang={nextLocale}
      className="nav-link"
    >
      {nextLocale === "en" ? "English" : "Español"}
    </a>
  );
}
