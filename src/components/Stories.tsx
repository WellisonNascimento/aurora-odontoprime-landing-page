import { useState, type KeyboardEvent } from "react";
import { stories } from "../data/content";
import { Eyebrow } from "./Eyebrow";
import { ArrowIcon } from "./icons";

const pad = (value: number) => String(value).padStart(2, "0");

export function Stories() {
  const [active, setActive] = useState(0);
  const move = (direction: number) => setActive((current) => (current + direction + stories.length) % stories.length);
  const story = stories[active];

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  };

  return (
    <section className="stories section section--bordered" id="historias" aria-labelledby="stories-title">
      <div className="container split-layout">
        <div className="split-layout__intro" data-reveal>
          <Eyebrow index="05">Experiências de cuidado</Eyebrow>
          <h2 className="display-title display-title--md" id="stories-title">
            Acolher também <em>transforma.</em>
          </h2>
          <p className="body-muted">
            Um bom atendimento começa com atenção, conversa aberta e respeito às escolhas de cada pessoa.
          </p>
        </div>

        <div
          className="story-carousel"
          data-reveal
          role="region"
          aria-roledescription="carrossel"
          aria-label="Relatos demonstrativos"
          onKeyDown={onKeyDown}
        >
          <div className="story-carousel__topline">
            <span className="story-kicker">Prévia editorial</span>
            <span className="story-counter" aria-hidden="true">
              {pad(active + 1)} <i>/</i> {pad(stories.length)}
            </span>
          </div>

          <div
            className="story-content"
            key={active}
            role="group"
            aria-roledescription="relato"
            aria-label={`${active + 1} de ${stories.length}`}
            aria-live="polite"
          >
            <span className="quote-mark" aria-hidden="true">
              “
            </span>
            <blockquote>{story.quote}</blockquote>
            <div className="story-attribution">
              <span className="story-attribution__line" aria-hidden="true" />
              <span>{story.context}</span>
              <span className="story-demo-label">Relato demonstrativo</span>
            </div>
          </div>

          <div className="story-carousel__controls">
            <div className="story-dots">
              {stories.map((item, index) => (
                <button
                  key={item.context}
                  type="button"
                  className={`story-dot${index === active ? " is-active" : ""}`}
                  aria-label={`Ver relato ${index + 1}`}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => setActive(index)}
                />
              ))}
            </div>
            <div className="story-arrows">
              <button className="icon-button icon-button--outline-light" type="button" onClick={() => move(-1)} aria-label="Ver relato anterior">
                <ArrowIcon className="is-flipped" />
              </button>
              <button className="icon-button icon-button--outline-light" type="button" onClick={() => move(1)} aria-label="Ver próximo relato">
                <ArrowIcon />
              </button>
            </div>
          </div>
          <p className="story-disclaimer">
            Textos ilustrativos para demonstrar o carrossel. Avaliações reais só devem ser publicadas com autorização.
          </p>
        </div>
      </div>
    </section>
  );
}
