import { useState, type CSSProperties } from "react";
import { pexelsSrc } from "../data/content";
import { ArrowIcon } from "./icons";

export function Transformation({ onBook }: { onBook: () => void }) {
  const [split, setSplit] = useState(50);
  const after = 100 - split;
  const team = pexelsSrc(6627575, 0.85, [320, 480]);

  return (
    <section className="featured section" id="tratamento" aria-labelledby="featured-title">
      <div className="container featured__grid">
        <div className="featured-copy">
          <div data-reveal>
            <p className="label-line">Um novo olhar</p>
            <h2 className="section-heading" id="featured-title">
              Harmonização do sorriso: a mudança começa na conversa
            </h2>
            <p className="section-sub">
              Explore o comparador e veja uma demonstração visual de harmonização do sorriso. Cada caso é único e exige
              avaliação individual.
            </p>
          </div>

          <article className="care-card" data-reveal>
            <img
              className="care-card__photo"
              src={team.src}
              srcSet={team.srcSet}
              sizes="(max-width: 560px) 100vw, 220px"
              alt="Profissional confere a tonalidade dos dentes com uma escala de cor."
              width={320}
              height={376}
              loading="lazy"
              decoding="async"
            />
            <div className="care-card__body">
              <h3>Equipe Aurora</h3>
              <p className="care-card__role">Odontologia integrada</p>
              <p>
                Escuta com tempo, plano explicado e acompanhamento próximo em cada retorno, do primeiro encontro ao
                cuidado contínuo.
              </p>
              <button className="blue-button" type="button" onClick={onBook}>
                Agendar avaliação
                <span className="blue-button__icon" aria-hidden="true">
                  <ArrowIcon diagonal />
                </span>
              </button>
            </div>
          </article>
        </div>

        <figure className="comparison" data-reveal>
          <div className="comparison-frame" style={{ "--split": `${split}%` } as CSSProperties}>
            <img
              className="comparison-image"
              src="./images/smile-before.jpg"
              alt="Demonstração ilustrativa do sorriso antes do tratamento."
              width={1536}
              height={1024}
              loading="lazy"
              decoding="async"
            />
            <img
              className="comparison-image comparison-image--after"
              src="./images/smile-after.jpg"
              alt="Demonstração ilustrativa do sorriso após uma harmonização."
              width={1536}
              height={1024}
              loading="lazy"
              decoding="async"
            />
            <span className={`comparison-label comparison-label--before${split < 18 ? " is-hidden" : ""}`} aria-hidden="true">
              Antes
            </span>
            <span className={`comparison-label comparison-label--after${split > 82 ? " is-hidden" : ""}`} aria-hidden="true">
              Depois
            </span>
            <span className="comparison-divider" aria-hidden="true">
              <span className="comparison-divider__handle">
                <ArrowIcon className="is-flipped" />
                <ArrowIcon />
              </span>
            </span>
            <input
              className="comparison-range"
              type="range"
              min="5"
              max="95"
              value={split}
              onChange={(event) => setSplit(Number(event.currentTarget.value))}
              aria-label="Comparar imagens de antes e depois"
              aria-valuetext={`${after}% da imagem depois visível`}
            />

          </div>
          <figcaption className="footnote">
            Imagens geradas para demonstração. Não representam paciente real nem garantem resultados.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
