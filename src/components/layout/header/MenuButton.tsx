import type { RefObject } from "react";

interface MenuButtonProps {
  ref: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  label: string;
  onClick: () => void;
}

/** Dos líneas que se cruzan al abrir. Mismo trazo que los auriculares. */
export default function MenuButton({ ref, isOpen, label, onClick }: MenuButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-expanded={isOpen}
      aria-controls="mobile-menu"
      onClick={onClick}
      className="nav-link -mr-2 min-w-11 cursor-pointer justify-center lg:hidden"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        data-open={isOpen}
        className="menu-icon size-7"
      >
        <path d="M3 8.5h18" />
        <path d="M3 15.5h18" />
      </svg>
    </button>
  );
}
