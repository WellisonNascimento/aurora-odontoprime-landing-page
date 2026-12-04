import { pillars } from "../data/content";
import { Eyebrow } from "./Eyebrow";

export function Manifesto() {
  return (
    <section className="manifesto section" aria-labelledby="manifesto-title">
      <div className="container">
        <div className="manifesto__grid">
          <div data-reveal>
            <Eyebrow index="01">Cuidado de ponta a ponta</Eyebrow>
            <h2 className="display-title" id="manifesto-title">
              Odontologia precisa.
              <br />
              <em>Conversa sem pressa.</em>
            </h2>
            <p className="lead">
              Tecnologia só faz sentido quando deixa o cuidado mais humano. Aqui, cada escolha começa com escuta,
              informação clara e respeito ao seu tempo.
            </p>
          </div>
          <figure className="manifesto-aside" data-reveal>
            <span className="manifesto-ornament" aria-hidden="true">
              A
            </span>
            <blockquote>“Cuidar de um sorriso é também cuidar de tudo o que ele representa.”</blockquote>
            <figcaption>Uma experiência tranquila, do primeiro encontro ao acompanhamento.</figcaption>
          </figure>
        </div>

        <ul className="pillars" data-reveal>
          {pillars.map((pillar, index) => (
            <li key={pillar.title}>
              <span className="pillars__index">0{index + 1}</span>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
