import type { PointerEvent as ReactPointerEvent } from "react";
import { pexelsSrc, treatments } from "../data/content";
import type { Interest } from "../lib/validation";
import { Eyebrow } from "./Eyebrow";
import { ArrowIcon } from "./icons";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function tilt(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  event.currentTarget.style.setProperty("--rotate-x", `${(0.5 - x) * 5}deg`);
  event.currentTarget.style.setProperty("--rotate-y", `${(y - 0.5) * 4}deg`);
}

function resetTilt(event: ReactPointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--rotate-x", "0deg");
  event.currentTarget.style.setProperty("--rotate-y", "0deg");
}

export function Specialties({ onBook }: { onBook: (interest: Interest) => void }) {
  return (
    <section className="specialties section section--bordered" id="especialidades" aria-labelledby="specialties-title">
      <div className="container">
        <div className="section-heading" data-reveal>
          <div>
            <Eyebrow index="02">Especialidades</Eyebrow>
            <h2 className="display-title" id="specialties-title">
              Seu sorriso,
              <br />
              <em>em boas mãos.</em>
            </h2>
          </div>
          <p className="section-heading__note">
            Planos feitos para a sua saúde, seus objetivos e a naturalidade do seu sorriso.
          </p>
        </div>

        <ul className="specialty-grid">
          {treatments.map((treatment, index) => {
            const image = pexelsSrc(treatment.pexelsId, 1.13, [480, 720, 1000]);
            return (
              <li
                className="specialty-card"
                data-reveal
                key={treatment.interest}
                onPointerMove={tilt}
                onPointerLeave={resetTilt}
              >
                <div className="specialty-card__image">
                  <img
                    src={image.src}
                    srcSet={image.srcSet}
                    sizes="(max-width: 640px) 40vw, (max-width: 1040px) 33vw, 380px"
                    alt={treatment.imageAlt}
                    width={720}
                    height={637}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="specialty-card__index" aria-hidden="true">
                    0{index + 1}
                  </span>
                </div>
                <div className="specialty-card__body">
                  <div className="specialty-card__title-row">
                    <h3 className="specialty-card__title">{treatment.title}</h3>
                    <span className="specialty-card__arrow" aria-hidden="true">
                      <ArrowIcon diagonal />
                    </span>
                  </div>
                  <p className="specialty-card__description">{treatment.description}</p>
                  <button
                    className="specialty-card__link"
                    type="button"
                    onClick={() => onBook(treatment.interest)}
                    aria-label={`Conversar com a equipe sobre ${treatment.title}`}
                  >
                    Conversar com a equipe
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="footnote footnote--end" data-reveal>
          Invisalign® é uma marca de terceiros. A indicação de alinhadores depende de avaliação profissional.
        </p>
      </div>
    </section>
  );
}
