import { useRef } from "react";
import { galleryIds, pexelsSrc, stories } from "../data/content";
import { ArrowIcon } from "./icons";

export function Stories() {
  const trackRef = useRef<HTMLUListElement>(null);

  const move = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.5, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className="stories section" id="historias" aria-labelledby="stories-title">
      <div className="container">
        <div className="stories__head" data-reveal>
          <div>
            <p className="label-line">Experiências de cuidado</p>
            <h2 className="section-heading" id="stories-title">
              Depoimentos: acolher também transforma
            </h2>
          </div>
          <div className="stories__aside">
            <p className="section-sub">
              Um bom atendimento começa com atenção, conversa aberta e respeito às escolhas de cada pessoa.
            </p>
            <div className="stories__arrows">
              <button className="circle-button" type="button" onClick={() => move(-1)} aria-label="Ver relatos anteriores">
                <ArrowIcon className="is-flipped" />
              </button>
              <button className="circle-button circle-button--blue" type="button" onClick={() => move(1)} aria-label="Ver próximos relatos">
                <ArrowIcon />
              </button>
            </div>
          </div>
        </div>
      </div>

      <ul className="stories__track" ref={trackRef} data-reveal aria-label="Relatos demonstrativos">
        {stories.flatMap((story, index) => {
          const photo = pexelsSrc(galleryIds[(index + 1) % galleryIds.length], 1.15, [320, 480]);
          return [
            <li className="story-photo" key={`p-${story.context}`} aria-hidden="true">
              <img src={photo.src} srcSet={photo.srcSet} sizes="260px" alt="" width={480} height={417} loading="lazy" decoding="async" />
              <span>{story.context}</span>
            </li>,
            <li className="story-quote" key={`q-${story.context}`}>
              <span className="story-quote__mark" aria-hidden="true">
                “
              </span>
              <blockquote>{story.quote}</blockquote>
              <p className="story-quote__who">
                <span className="story-quote__avatar" aria-hidden="true">
                  {story.context.charAt(0)}
                </span>
                <span>
                  <strong>{story.context}</strong>
                  Relato demonstrativo
                </span>
              </p>
            </li>,
          ];
        })}
      </ul>

      <p className="footnote container">
        Textos ilustrativos para demonstrar o carrossel. Avaliações reais só devem ser publicadas com autorização.
      </p>
    </section>
  );
}
