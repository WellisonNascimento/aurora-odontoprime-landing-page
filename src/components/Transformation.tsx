import { useState, type CSSProperties } from "react";
import { Eyebrow } from "./Eyebrow";
import { ArrowIcon } from "./icons";

export function Transformation() {
  const [split, setSplit] = useState(50);

  return (
    <section className="transformation section" aria-labelledby="transformation-title">
      <div className="container transformation__grid">
        <div className="transformation-copy" data-reveal>
          <Eyebrow index="04">Um novo olhar</Eyebrow>
          <h2 className="display-title" id="transformation-title">
            A mudança começa <em>na conversa.</em>
          </h2>
          <p className="lead">
            Explore o comparador e veja uma demonstração visual de harmonização do sorriso. Cada caso é único e exige
            avaliação individual.
          </p>
          <p className="illustrative-note">
            <span className="illustrative-note__mark" aria-hidden="true">
              i
            </span>
            <span>Imagens geradas para demonstração. Não representam paciente real nem garantem resultados.</span>
          </p>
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
            <span className="comparison-label comparison-label--before" aria-hidden="true">
              Antes
            </span>
            <span className="comparison-label comparison-label--after" aria-hidden="true">
              Depois
            </span>
            <span className="comparison-divider" aria-hidden="true">
              <span className="comparison-divider__handle">
                <ArrowIcon className="comparison-divider__left" />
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
              aria-valuetext={`${100 - split}% da imagem depois visível`}
            />
          </div>
          <figcaption className="footnote footnote--end">Arraste ou use as setas do teclado para comparar</figcaption>
        </figure>
      </div>
    </section>
  );
}
