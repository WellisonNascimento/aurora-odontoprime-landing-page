import { useEffect, useState, type CSSProperties } from "react";
import { clinic, galleryIds, LGPD_URL, navLinks, pexelsSrc, TELEGRAM_BOT_URL, treatments } from "../data/content";
import { useScrolledPast } from "../hooks/useScrollPosition";
import type { Interest } from "../lib/validation";
import { BrandLockup } from "./Header";
import { ArrowIcon, ShieldIcon, TelegramIcon, Tooth3D } from "./icons";

/** Avatares nas duas órbitas: ângulo inicial em graus. */
const inner = [20, 110, 200, 290];
const outer = [60, 150, 240, 330];

function OrbitAvatar({ angle, index }: { angle: number; index: number }) {
  const image = pexelsSrc(galleryIds[index % galleryIds.length], 1, [96, 144]);
  return (
    <span className="ring-avatar" style={{ "--angle": `${angle}deg` } as CSSProperties}>
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes="52px"
        alt=""
        width={96}
        height={96}
        loading="lazy"
        decoding="async"
        style={{ objectPosition: `${30 + ((index * 23) % 50)}% 35%` }}
      />
    </span>
  );
}

export function FinalCta({ onBook }: { onBook: () => void }) {
  return (
    <section className="final-cta" aria-labelledby="final-cta-title">
      <div className="final-cta__stage" data-reveal>
        <div className="ring ring--outer" aria-hidden="true">
          {outer.map((angle, i) => (
            <OrbitAvatar key={angle} angle={angle} index={i + 1} />
          ))}
        </div>
        <div className="ring ring--inner" aria-hidden="true">
          {inner.map((angle, i) => (
            <OrbitAvatar key={angle} angle={angle} index={i} />
          ))}
        </div>
        <Tooth3D className="final-cta__tooth" />
        <div className="final-cta__content">
          <h2 id="final-cta-title">
            Seu sorriso perfeito
            <br />
            começa aqui
          </h2>
          <button className="outline-button" type="button" onClick={onBook}>
            Agendar avaliação
            <span className="outline-button__icon" aria-hidden="true">
              <ArrowIcon diagonal />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function Footer({ onBook }: { onBook: (interest?: Interest) => void }) {
  return (
    <footer className="site-footer">
      <div className="site-footer__card">
        <div className="footer-top">
          <h2>
            Criando sorrisos saudáveis
            <br />e bonitos todos os dias
          </h2>
          <div className="footer-top__side">
            <p>Conte o que você procura. A gente começa escutando, sem compromisso de iniciar um tratamento.</p>
            <button className="blue-button" type="button" onClick={() => onBook()}>
              Pré-agendar avaliação
              <span className="blue-button__icon" aria-hidden="true">
                <ArrowIcon diagonal />
              </span>
            </button>
            <a className="outline-button" href={TELEGRAM_BOT_URL} target="_blank" rel="noopener noreferrer">
              Agendar pelo Telegram
              <span className="visually-hidden"> (abre em nova aba)</span>
              <span className="outline-button__icon" aria-hidden="true">
                <TelegramIcon />
              </span>
            </a>
          </div>
        </div>

        <p className="footer-wordmark" aria-hidden="true">
          <span>AURORA</span>
          <Tooth3D className="footer-wordmark__tooth" />
        </p>

        <div className="footer-cols">
          <div className="footer-brand">
            <BrandLockup footer />
            <p>Precisão no cuidado. Leveza em cada sorriso.</p>
          </div>
          <nav aria-label="Rodapé">
            <p className="footer-cols__title">Navegação</p>
            <ul>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="footer-cols__title">Especialidades</p>
            <ul>
              {treatments.map((treatment) => (
                <li key={treatment.interest}>
                  <button type="button" onClick={() => onBook(treatment.interest)}>
                    {treatment.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {(clinic.address || clinic.telephone || clinic.email) && (
            <address className="footer-contact">
              <p className="footer-cols__title">Contato</p>
              <ul>
                {clinic.address && (
                  <li>
                    {clinic.address.street}, {clinic.address.district}
                    <br />
                    {clinic.address.city} – {clinic.address.state}, {clinic.address.postalCode}
                  </li>
                )}
                {clinic.telephone && (
                  <li>
                    <a href={`tel:${clinic.telephone.replace(/[^\d+]/g, "")}`}>{clinic.telephone}</a>
                  </li>
                )}
                {clinic.email && (
                  <li>
                    <a href={`mailto:${clinic.email}`}>{clinic.email}</a>
                  </li>
                )}
                {clinic.openingHours.length > 0 && <li>{clinic.openingHours.join(" · ")}</li>}
              </ul>
            </address>
          )}
          <div>
            <p className="footer-cols__title">Privacidade</p>
            <ul>
              <li>
                <a href={LGPD_URL} target="_blank" rel="noopener noreferrer">
                  Privacidade e LGPD <ArrowIcon diagonal />
                  <span className="visually-hidden"> (abre em nova aba)</span>
                </a>
              </li>
              <li>Sem cookies</li>
              <li>Nenhum dado salvo</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Aurora OdontoPrime</span>
          <span>
            Conteúdo informativo. Indicações dependem de avaliação profissional.
            {clinic.responsibleCro && ` Responsável técnico: ${clinic.responsibleCro}.`}
          </span>
        </div>
      </div>
    </footer>
  );
}

/**
 * Atalho de contato: aparece depois do hero e some quando o rodapé entra na
 * tela, para não duplicar a chamada nem cobrir links.
 */
export function FloatingContact({ onBook, hidden }: { onBook: () => void; hidden: boolean }) {
  const pastHero = useScrolledPast((viewport) => viewport * 0.85);
  const [nearEnd, setNearEnd] = useState(false);

  useEffect(() => {
    const targets = document.querySelectorAll(".final-cta, .site-footer");
    if (!targets.length || !("IntersectionObserver" in window)) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setNearEnd(visible.size > 0);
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
