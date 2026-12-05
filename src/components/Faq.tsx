import { useState } from "react";
import { faqs, pexelsSrc } from "../data/content";
import { ArrowIcon } from "./icons";

export function Faq({ onBook }: { onBook: () => void }) {
  const [open, setOpen] = useState(0);
  const photo = pexelsSrc(5355723, 1.5, [480, 720]);

  return (
    <section className="faq section" id="duvidas" aria-labelledby="faq-title">
      <div className="container">
        <div className="faq__head" data-reveal>
          <p className="label-line label-line--center">Dúvidas</p>
          <h2 className="section-heading" id="faq-title">
            Perguntas frequentes sobre o tratamento
          </h2>
        </div>

        <div className="faq__grid">
          <div className="faq__side" data-reveal>
            <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 860px) 100vw, 380px" alt="" width={720} height={480} loading="lazy" decoding="async" />
            <h3>
              Ainda tem
              <br />
              alguma dúvida?
            </h3>
            <button className="outline-button" type="button" onClick={onBook}>
              Fale com a equipe
              <span className="outline-button__icon" aria-hidden="true">
                <ArrowIcon diagonal />
              </span>
            </button>
          </div>

          <div className="faq-list" data-reveal>
            {faqs.map((faq, index) => {
              const isOpen = open === index;
              const answerId = `faq-answer-${index}`;
              const buttonId = `faq-question-${index}`;
              return (
                <div className={`faq-item${isOpen ? " is-open" : ""}`} key={faq.question}>
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() => setOpen(isOpen ? -1 : index)}
                    >
                      <span>{faq.question}</span>
                      <span className="faq-plus" aria-hidden="true" />
                    </button>
                  </h3>
                  <div className="faq-answer" id={answerId} role="region" aria-labelledby={buttonId} hidden={!isOpen}>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
