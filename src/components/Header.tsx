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
        Aurora<span>OdontoPrime</span>
      </span>
    </a>
  );
}

/** Marca o link da seção que ocupa o meio da viewport. */
function useActiveSection() {
  const [active, setActive] = useState<string>(navLinks[0].href);

  useEffect(() => {
    const sections = navLinks
      .map((link) => document.querySelector<HTMLElement>(link.href))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return active;
}

export function Header({ onBook }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const scrolled = useScrolledPast(24);
  const active = useActiveSection();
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
    const desktop = window.matchMedia("(min-width: 921px)");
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
          <ul className="nav-pill">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={active === link.href ? "is-active" : undefined}
                  aria-current={active === link.href ? "location" : undefined}
                  onClick={close}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <button
            className="pill-button pill-button--light header-cta"
            type="button"
            onClick={() => {
              close();
              onBook();
            }}
          >
            Agendar avaliação
            <span className="pill-button__icon" aria-hidden="true">
              <ArrowIcon diagonal />
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
