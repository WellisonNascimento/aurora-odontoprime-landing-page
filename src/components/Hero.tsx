import { ArrowIcon, CheckIcon } from "./icons";
import { PrecisionCanvas } from "./PrecisionCanvas";

const highlights = ["Primeira conversa sem compromisso", "Planejamento digital", "Dados protegidos pela LGPD"];

export function Hero({ onBook }: { onBook: () => void }) {
  return (
    <section className="hero" id="inicio" aria-labelledby="hero-title">
      <img
        className="hero-image"
        src="./images/aurora-hero.jpg"
        alt="Paciente conversa sorrindo com uma dentista em uma clínica acolhedora."
        width={1672}
        height={941}
        fetchPriority="high"
        decoding="async"
      />
      <div className="hero-wash" aria-hidden="true" />
      <PrecisionCanvas />

      <div className="hero-shell">
        <div className="hero-copy">
          <p className="hero-badge">
            <span className="hero-badge__dot" aria-hidden="true" />
            <span className="hero-badge__brand">Aurora OdontoPrime · </span>Odontologia integrada
          </p>
          <h1 id="hero-title">
            Seu melhor sorriso começa com <em>um cuidado diferente.</em>
          </h1>
          <p className="hero-intro">
            Odontologia de alta precisão, com escuta atenta e um plano pensado para você, do primeiro encontro ao
            acompanhamento.
          </p>
          <div className="hero-actions">
            <button className="button button--gold button--lg" type="button" onClick={onBook}>
              Agendar uma avaliação <ArrowIcon />
            </button>
            <a className="text-link text-link--light" href="#especialidades">
              Conheça as especialidades <ArrowIcon diagonal />
            </a>
          </div>
          <ul className="hero-highlights" aria-label="Diferenciais">
            {highlights.map((item) => (
              <li key={item}>
                <CheckIcon />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <a className="scroll-cue" href="#conteudo">
          <span className="scroll-cue__line" aria-hidden="true" />
          Role para conhecer
        </a>
      </div>
    </section>
  );
}
