import { useEffect, useState } from "react";
import { LGPD_URL, navLinks } from "../data/content";
import { useScrolledPast } from "../hooks/useScrollPosition";
import { BrandLockup } from "./Header";
import { ArrowIcon, ShieldIcon } from "./icons";

export function FinalCta({ onBook }: { onBook: () => void }) {
  return (
    <section className="final-cta" aria-labelledby="final-cta-title">
      <div className="final-cta__ornament" aria-hidden="true">
        A
      </div>
      <div className="final-cta__content" data-reveal>
        <p className="eyebrow eyebrow--light eyebrow--center">Seu próximo passo</p>
        <h2 className="display-title display-title--light display-title--xl" id="final-cta-title">
          Um sorriso mais seu começa <em>com uma conversa.</em>
        </h2>
        <p className="lead lead--light">Conte o que você procura. A gente começa escutando.</p>
        <button className="button button--gold button--lg" type="button" onClick={onBook}>
          Quero conversar <ArrowIcon />
        </button>
      </div>
    </section>
  );
}

export function Footer({ onBook }: { onBook: () => void }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <BrandLockup footer />
            <p>
              Precisão no cuidado.
              <br />
              Leveza em cada sorriso.
            </p>
          </div>
          <nav className="footer-nav" aria-label="Rodapé">
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <button className="text-link text-link--gold" type="button" onClick={onBook}>
            Fale com nossa equipe <ArrowIcon diagonal />
          </button>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Aurora OdontoPrime</span>
          <span>Conteúdo informativo. Indicações dependem de avaliação profissional.</span>
          <a href={LGPD_URL} target="_blank" rel="noopener noreferrer">
            Privacidade e LGPD <ArrowIcon diagonal />
            <span className="visually-hidden"> (abre em nova aba)</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

/**
 * Atalho de contato: aparece depois do hero e some quando o CTA final ou o
 * rodapé entram na tela, para não duplicar a chamada nem cobrir links.
 */
export function FloatingContact({ onBook, hidden }: { onBook: () => void; hidden: boolean }) {
  const pastHero = useScrolledPast((viewport) => viewport * 0.85);
  const [nearEnd, setNearEnd] = useState(false);

  useEffect(() => {
    const targets = document.querySelectorAll(".final-cta, .site-footer");
    if (!targets.length || !("IntersectionObserver" in window)) return;
    const visibleTargets = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleTargets.add(entry.target);
        else visibleTargets.delete(entry.target);
      }
      setNearEnd(visibleTargets.size > 0);
    });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  const visible = pastHero && !nearEnd && !hidden;

  return (
    <button
      className={`floating-contact${visible ? " is-visible" : ""}`}
      type="button"
      onClick={onBook}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <ShieldIcon />
      <span>Agendar avaliação</span>
    </button>
  );
}
