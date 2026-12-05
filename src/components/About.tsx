import type { CSSProperties } from "react";
import { galleryIds, pexelsSrc, stats } from "../data/content";
import { ArrowIcon, Tooth3D } from "./icons";

/** Posição final de cada foto e de onde ela "voa" ao entrar na tela. */
const photos = [
  { corner: "tl", from: "-260px, -180px", rotate: "-14deg" },
  { corner: "tr", from: "260px, -180px", rotate: "12deg" },
  { corner: "bl", from: "-260px, 180px", rotate: "10deg" },
  { corner: "br", from: "260px, 180px", rotate: "-12deg" },
];

export function About({ onBook }: { onBook: () => void }) {
  return (
    <section className="orbit section" id="sobre" aria-labelledby="about-title">
      <div className="container">
        <div className="orbit-stage" data-reveal>
          <p className="orbit-wordmark" aria-hidden="true">
            AURORA
          </p>
          <span className="orbit-ring" aria-hidden="true" />

          {photos.map((photo, index) => {
            const image = pexelsSrc(galleryIds[index], 1.4, [240, 360]);
            return (
              <figure
                key={photo.corner}
                className={`orbit-photo orbit-photo--${photo.corner}`}
                style={{ "--from": `translate(${photo.from}) rotate(${photo.rotate})`, "--delay": `${index * 90}ms` } as CSSProperties}
                aria-hidden="true"
              >
                <img src={image.src} srcSet={image.srcSet} sizes="180px" alt="" width={240} height={171} loading="lazy" decoding="async" />
              </figure>
            );
          })}

          <div className="orbit-core">
            <dl className="orbit-stats">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dd>{stat.value}</dd>
                  <dt>{stat.label}</dt>
                </div>
              ))}
            </dl>
            <Tooth3D />
            <h2 className="orbit-title" id="about-title">
              Clínica odontológica precisa, com conversa sem pressa.
            </h2>
            <button className="outline-button" type="button" onClick={onBook}>
              Agendar avaliação
              <span className="outline-button__icon" aria-hidden="true">
                <ArrowIcon diagonal />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
