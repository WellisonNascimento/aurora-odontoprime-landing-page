import { useState } from "react";
import { faqs } from "../data/content";
import { Eyebrow } from "./Eyebrow";
import { ArrowIcon } from "./icons";

export function Faq({ onBook }: { onBook: () => void }) {
  const [open, setOpen] = useState(0);

  return (
    <section className="faq section section--bordered" id="duvidas" aria-labelledby="faq-title">
      <div className="container split-layout">
        <div className="split-layout__intro" data-reveal>
          <Eyebrow index="06">Perguntas frequentes</Eyebrow>
          <h2 className="display-title display-title--md" id="faq-title">
            Tudo claro, <em>desde o início.</em>
          </h2>
          <p className="body-muted">Se sua dúvida não estiver aqui, podemos conversar com calma na avaliação.</p>
          <button className="text-link faq-cta" type="button" onClick={onBook}>
            Fale com a equipe <ArrowIcon diagonal />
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
    </section>
  );
}
