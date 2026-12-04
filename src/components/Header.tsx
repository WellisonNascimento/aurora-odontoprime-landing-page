import { useEffect, useRef, useState } from "react";
import { navLinks } from "../data/content";
import { useScrolledPast } from "../hooks/useScrollPosition";
import { ArrowIcon, ToothMark } from "./icons";

type HeaderProps = { onBook: () => void };

export function BrandLockup({ footer = false }: { footer?: boolean }) {
  return (
    <a
      className={`brand-lockup${footer ? " brand-lockup--footer" : ""}`}
      href="#inicio"
      aria-label={footer ? "Aurora OdontoPrime, voltar ao início" : "Aurora OdontoPrime, início"}
    >
      <ToothMark />
      <span className="brand-lockup__type">
        <span>Aurora</span>
        <strong>OdontoPrime</strong>
      </span>
    </a>
  );
}

export function Header({ onBook }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolledPast(24);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Fecha o menu com Esc, clique fora ou ao voltar para o layout desktop.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 861px)");
    const onBreakpoint = () => desktop.matches && setOpen(false);

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-menu-open" : ""}`}
    >
      <div className="site-header__inner">
        <BrandLockup />

        <button
          ref={toggleRef}
          className={`menu-toggle${open ? " is-open" : ""}`}
          type="button"
          aria-expanded={open}
          aria-controls="primary-navigation"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>

        <nav className={`primary-nav${open ? " is-open" : ""}`} id="primary-navigation" aria-label="Navegação principal">
          <ul className="primary-nav__links">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            className="button button--outline-light button--sm header-cta"
            type="button"
            onClick={() => {
              close();
              onBook();
            }}
          >
            Pré-agendar avaliação <ArrowIcon diagonal />
          </button>
        </nav>
      </div>
    </header>
  );
}
