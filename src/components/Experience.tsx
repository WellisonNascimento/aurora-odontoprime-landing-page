import { experienceSteps, pexelsSrc } from "../data/content";
import { Eyebrow } from "./Eyebrow";

export function Experience() {
  const image = pexelsSrc(5355723, 1, [700, 1000, 1400]);

  return (
    <section className="experience" id="experiencia" aria-labelledby="experience-title">
      <div className="experience-copy" data-reveal>
        <Eyebrow index="03" light>
          A experiência Aurora
        </Eyebrow>
        <h2 className="display-title display-title--light" id="experience-title">
          Um plano que faz sentido <em>para você.</em>
        </h2>
        <p className="lead lead--light">
          Do primeiro papo ao cuidado contínuo, você entende cada etapa e participa de cada decisão.
        </p>
        <ol className="experience-steps">
          {experienceSteps.map((step, index) => (
            <li key={step.title}>
              <span className="experience-steps__index" aria-hidden="true">
                0{index + 1}
              </span>
              <strong>{step.title}</strong>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="experience-image" aria-hidden="true">
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes="(max-width: 640px) 100vw, 45vw"
          alt=""
          width={1000}
          height={1000}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="experience-grain" aria-hidden="true" />
    </section>
  );
}
