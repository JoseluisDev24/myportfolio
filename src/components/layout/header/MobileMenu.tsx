import Link from "next/link";
import ToggleLanguage from "@/components/language/buttonLanguage/ToggleLanguage";
import type { MenuItem } from "./HeaderClient";

interface MobileMenuProps {
  isOpen: boolean;
  label: string;
  locale: "es" | "en";
  items: MenuItem[];
  resume: MenuItem;
  pathname: string;
  onNavigate: () => void;
}

/** Cubre la pantalla y deja ver el campo detrás. Los enlaces quedan abajo, cerca del pulgar. */
export default function MobileMenu({
  isOpen,
  label,
  locale,
  items,
  resume,
  pathname,
  onNavigate,
}: MobileMenuProps) {
  return (
    <div
      id="mobile-menu"
      data-open={isOpen}
      inert={!isOpen}
      className="mobile-menu absolute inset-x-0 top-0 h-dvh overflow-y-auto overscroll-contain lg:hidden"
    >
      <nav
        aria-label={label}
        className="site-grid flex min-h-full flex-col justify-end pt-16 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      >
        <ul>
          {items.map(({ name, href }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={pathname === href ? "page" : undefined}
                className="mobile-menu-link"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>

        <ul className="mt-6 flex flex-wrap gap-x-8 text-lg text-soft">
          <li>
            <a
              href={resume.href}
              target={resume.target}
              onClick={onNavigate}
              className="nav-link"
            >
              {resume.name}
            </a>
          </li>
          <li>
            <ToggleLanguage currentLocale={locale} />
          </li>
        </ul>
      </nav>
    </div>
  );
}
