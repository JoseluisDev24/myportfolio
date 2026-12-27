import Link from "next/link";

interface FooterProps {
  dict: Dictionary;
  locale: "es" | "en";
}

export default function Footer({ dict, locale }: FooterProps) {
  return (
    <footer className="site-grid flex flex-wrap items-center justify-between gap-x-8 py-3 text-soft">
      <p>
        © {new Date().getFullYear()} {dict.footer.copyright}
      </p>
      <ul className="flex flex-wrap gap-x-6">
        <li>
          <Link href={`/${locale}#contact`} className="nav-link">
            {dict.header.contact}
          </Link>
        </li>
        <li>
          <a
            href="https://github.com/JoseluisDev24"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            GitHub
          </a>
        </li>
        <li>
          <a
            href="https://www.linkedin.com/in/joseluisdev24"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            LinkedIn
          </a>
        </li>
        <li>
          <a href="#" className="nav-link">
            {dict.footer.backToTop}
          </a>
        </li>
      </ul>
    </footer>
  );
}
