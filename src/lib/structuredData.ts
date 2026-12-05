import { clinic, faqs, SITE_URL, treatments } from "../data/content";

/** Monta o JSON-LD (Dentist + FAQPage) a partir do conteúdo real da página. */
export function buildStructuredData() {
  const dentist: Record<string, unknown> = {
    "@type": "Dentist",
    "@id": `${SITE_URL}#clinica`,
    name: clinic.name,
    description: clinic.description,
    url: SITE_URL,
    image: `${SITE_URL}images/aurora-hero.jpg`,
    medicalSpecialty: "Dentistry",
    availableService: treatments.map((treatment) => ({
      "@type": "MedicalProcedure",
      name: treatment.title,
      description: treatment.description,
    })),
  };

  if (clinic.telephone) dentist.telephone = clinic.telephone;
  if (clinic.email) dentist.email = clinic.email;
  if (clinic.openingHours.length) dentist.openingHours = clinic.openingHours;
  if (clinic.address) {
    dentist.address = {
      "@type": "PostalAddress",
      streetAddress: clinic.address.street,
      addressLocality: clinic.address.city,
      addressRegion: clinic.address.state,
      postalCode: clinic.address.postalCode,
      addressCountry: "BR",
    };
    dentist.areaServed = { "@type": "City", name: clinic.address.city };
  }

  const faqPage = {
    "@type": "FAQPage",
    "@id": `${SITE_URL}#duvidas`,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return { "@context": "https://schema.org", "@graph": [dentist, faqPage] };
}

/** JSON seguro para ficar dentro de <script>: escapa "<" para não fechar a tag. */
export function structuredDataJson() {
  return JSON.stringify(buildStructuredData()).replace(/</g, "\\u003c");
}
