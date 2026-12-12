import { useEffect, useRef } from "react";
import { pexelsSrc, stats, TELEGRAM_BOT_URL } from "../data/content";
import { ArrowIcon, TelegramIcon } from "./icons";

const SEGMENTS = 30;

/**
 * Liga o topo à rolagem: ao descer, o card encolhe, a foto desliza e os textos
 * sobem desfocando; ao subir, tudo volta. Escreve o progresso (0 a 1) em --p.
 */
function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = el.offsetHeight * 0.85;
      const progress = Math.min(Math.max(window.scrollY / distance, 0), 1);
      el.style.setProperty("--p", progress.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return ref;
}

export function Hero({ onBook }: { onBook: () => void }) {
  const pill = pexelsSrc(6627575, 2, [160, 240]);
  const avatar = pexelsSrc(5355723, 1, [80, 120]);
  const sectionRef = useScrollProgress<HTMLElement>();

  return (
    <section ref={sectionRef} className="hero" id="inicio" aria-labelledby="hero-title">
      <div className="hero-card">
        <img
          className="hero-image"
          src="./images/aurora-hero.jpg"
          alt="Paciente conversa sorrindo com uma dentista em uma clínica acolhedora."
          width={1672}
          height={941}
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero-shade" aria-hidden="true" />

        <div className="hero-content">
          <div className="hero-copy">
            <h1 id="hero-title">
              <span className="hero-kicker">Clínica odontológica · Implantes, lentes e alinhadores</span>
              Seu sorriso{" "}
              <span className="hero-title__pill" aria-hidden="true">
                <img src={pill.src} srcSet={pill.srcSet} sizes="120px" alt="" width={160} height={80} decoding="async" />
              </span>
              <br />
              merece um cuidado especial
            </h1>
            <p className="hero-intro">
              Odontologia de alta precisão, com escuta atenta e um plano pensado para você, do primeiro encontro ao
              acompanhamento.
            </p>
            <div className="hero-actions">
              <button className="blue-button" type="button" onClick={onBook}>
                Agendar uma avaliação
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

          <div className="hero-bottom">
            <div className="glass-panel hero-stats">
              <dl>
                {stats.slice(0, 2).map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="hero-stats__label">
                Etapas do seu plano explicadas <span>100%</span>
              </p>
              <span className="hero-stats__bar" aria-hidden="true">
                {Array.from({ length: SEGMENTS }, (_, index) => (
                  <i key={index} style={{ animationDelay: `${900 + index * 35}ms` }} />
                ))}
              </span>
            </div>

            <div className="glass-panel hero-chat" aria-label="Exemplo de conversa com a equipe">
              <p className="hero-chat__bubble">
                <img src={avatar.src} srcSet={avatar.srcSet} sizes="28px" alt="" width={80} height={80} />
                Posso tirar uma dúvida antes da avaliação?
              </p>
              <p className="hero-chat__bubble hero-chat__bubble--team">Claro! A gente começa escutando você.</p>
              <p className="hero-chat__foot">
                <strong>Atendimento acolhedor</strong>
                <span>Conversa sem pressa, antes de qualquer decisão.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
