import { useEffect, useRef, useState } from "react";
import { galleryIds, pexelsSrc, treatments } from "../data/content";
import type { Interest } from "../lib/validation";
import { ArrowIcon } from "./icons";

type Card = { title: string; interest: Interest; pexelsId: number; alt: string };

const cards: Card[] = [
  ...treatments.map((t) => ({ title: t.title, interest: t.interest, pexelsId: t.pexelsId, alt: t.imageAlt })),
  {
    title: "Avaliação inicial",
    interest: "avaliacao",
    pexelsId: 5355723,
    alt: "Dentista conversa com paciente durante a avaliação.",
  },
];

const AUTOPLAY_MS = 3200;

export function Specialties({ onBook }: { onBook: (interest: Interest) => void }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);

  const step = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".service-card");
    const size = card ? card.offsetWidth + 16 : track.clientWidth * 0.6;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    const atStart = track.scrollLeft <= 4;
    if (direction > 0 && atEnd) track.scrollTo({ left: 0, behavior: reduce ? "auto" : "smooth" });
    else if (direction < 0 && atStart) track.scrollTo({ left: track.scrollWidth, behavior: reduce ? "auto" : "smooth" });
    else track.scrollBy({ left: direction * size, behavior: reduce ? "auto" : "smooth" });
  };

  // Carrossel passa sozinho, como no vídeo de referência; pausa com mouse/foco e com movimento reduzido.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => step(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused]);

  const avatars = galleryIds.slice(0, 3).map((id) => pexelsSrc(id, 1, [64, 96]));

  return (
    <section className="services section" id="especialidades" aria-labelledby="services-title">
      <div className="container services__grid">
        <div className="services__intro" data-reveal>
          <p className="label-line">Nossas especialidades</p>
          <p className="services__text">
            Planos feitos para a sua saúde, seus objetivos e a naturalidade do seu sorriso, com indicação cuidadosa e
            avaliação individual.
          </p>
          <button className="outline-button" type="button" onClick={() => onBook("avaliacao")}>
            Agendar avaliação
            <span className="outline-button__icon" aria-hidden="true">
              <ArrowIcon diagonal />
            </span>
          </button>
          <div className="services__people">
            <span className="avatar-stack" aria-hidden="true">
              {avatars.map((a, i) => (
                <img key={i} src={a.src} srcSet={a.srcSet} sizes="32px" alt="" width={64} height={64} loading="lazy" />
              ))}
            </span>
            <span>
              <strong>1ª conversa</strong>
              sem compromisso
            </span>
          </div>
        </div>

        <div className="services__main">
          <h2 className="section-heading" id="services-title" data-reveal>
            Implantes, lentes de contato dental e alinhadores invisíveis
          </h2>

          <div
            className="services__carousel"
            data-reveal
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div className="services__arrows">
              <button className="circle-button circle-button--blue" type="button" onClick={() => step(1)} aria-label="Próxima especialidade">
                <ArrowIcon />
              </button>
              <button className="circle-button" type="button" onClick={() => step(-1)} aria-label="Especialidade anterior">
                <ArrowIcon className="is-flipped" />
              </button>
            </div>

            <ul className="services__track" ref={trackRef} aria-label="Especialidades">
              {cards.map((card) => {
                const image = pexelsSrc(card.pexelsId, 0.9, [320, 480, 640]);
                return (
                  <li className="service-card" key={card.interest}>
                    <img
                      src={image.src}
                      srcSet={image.srcSet}
                      sizes="260px"
                      alt={card.alt}
                      width={480}
                      height={533}
                      loading="lazy"
                      decoding="async"
                    />
                    <button
                      className="service-card__title"
                      type="button"
                      onClick={() => onBook(card.interest)}
                      aria-label={`Agendar: ${card.title}`}
                    >
                      {card.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="footnote">
            Invisalign® é uma marca de terceiros. A indicação de alinhadores depende de avaliação profissional.
          </p>
        </div>
      </div>
    </section>
  );
}
