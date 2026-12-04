import type { Interest } from "../lib/validation";

export type Treatment = {
  title: string;
  interest: Interest;
  description: string;
  /** ID da foto no Pexels; as URLs responsivas são geradas em `pexelsSrc`. */
  pexelsId: number;
  imageAlt: string;
};

export const navLinks = [
  { href: "#especialidades", label: "Especialidades" },
  { href: "#experiencia", label: "Nossa essência" },
  { href: "#historias", label: "Histórias" },
  { href: "#duvidas", label: "Dúvidas" },
] as const;

export const treatments: Treatment[] = [
  {
    title: "Implantes dentários",
    interest: "implantes",
    description:
      "Reabilitação funcional e estética, planejada para devolver segurança ao mastigar e sorrir.",
    pexelsId: 32852534,
    imageAlt: "Dentista apresenta um modelo odontológico durante uma consulta.",
  },
  {
    title: "Lentes em resina ou porcelana",
    interest: "lentes",
    description:
      "Harmonia do sorriso com indicação cuidadosa, respeitando a estrutura e a naturalidade de cada dente.",
    pexelsId: 6627575,
    imageAlt: "Profissional confere a tonalidade dos dentes com uma escala de cor.",
  },
  {
    title: "Invisalign® e alinhadores",
    interest: "alinhadores",
    description:
      "Ortodontia com planejamento digital. A indicação e a disponibilidade dependem de avaliação individual.",
    pexelsId: 28407749,
    imageAlt: "Alinhadores transparentes apoiados nas mãos de uma profissional.",
  },
];

export const interestOptions: { value: Interest; label: string }[] = [
  { value: "avaliacao", label: "Avaliação inicial" },
  { value: "implantes", label: "Implantes dentários" },
  { value: "lentes", label: "Lentes em resina ou porcelana" },
  { value: "alinhadores", label: "Alinhadores invisíveis" },
  { value: "outro", label: "Outro assunto" },
];

export const experienceSteps = [
  { title: "Escuta com tempo", text: "Entendemos o que você busca e o que importa na sua rotina." },
  { title: "Plano explicado", text: "Apresentamos possibilidades, etapas e alternativas com clareza." },
  { title: "Acompanhamento próximo", text: "Seguimos ao seu lado durante o cuidado e em cada retorno." },
];

export const pillars = [
  { title: "Escuta antes de tudo", text: "A primeira conversa é sobre você, não sobre procedimentos." },
  { title: "Planejamento digital", text: "Etapas, prazos e alternativas apresentados com transparência." },
  { title: "Decisão compartilhada", text: "Você entende cada opção e escolhe no seu tempo." },
];

export const stories = [
  {
    quote:
      "Eu tinha receio de voltar ao dentista. A equipe explicou cada etapa com calma e respeitou meu tempo. Saí da primeira conversa muito mais tranquila.",
    context: "Acolhimento e avaliação",
  },
  {
    quote:
      "Entendi as possibilidades antes de decidir. O planejamento foi claro, sem pressa e pensado para o que fazia sentido para mim.",
    context: "Planejamento do sorriso",
  },
  {
    quote:
      "Fui recebida com atenção do começo ao fim. Poder conversar e tirar minhas dúvidas mudou completamente a experiência.",
    context: "Experiência na clínica",
  },
];

export const faqs = [
  {
    question: "Como funciona a primeira avaliação?",
    answer:
      "A conversa começa pela sua expectativa e pelo que é importante para você. A equipe avalia seu caso, explica as possibilidades e apresenta os próximos passos com clareza, sem compromisso de iniciar um tratamento.",
  },
  {
    question: "O formulário já confirma uma consulta?",
    answer:
      "Não. Esta página demonstra um fluxo de pré-agendamento: nenhum dado é transmitido e nenhum horário é reservado. Em uma implantação real, a equipe confirmaria a disponibilidade por um canal seguro.",
  },
  {
    question: "Lentes de contato dental são indicadas para todo mundo?",
    answer:
      "Não. A indicação depende de avaliação individual, saúde bucal e objetivos de cada pessoa. A conversa clínica deve explicar benefícios, limites e alternativas antes de qualquer decisão.",
  },
  {
    question: "Alinhadores transparentes podem ser uma opção para mim?",
    answer:
      "Em alguns casos, sim. A necessidade de movimentação dentária, a saúde bucal e seus hábitos são avaliados para definir a abordagem mais adequada, incluindo ou não alinhadores.",
  },
  {
    question: "O resultado do comparador é uma promessa de resultado?",
    answer:
      "Não. As imagens do comparador são ilustrativas e não representam um paciente real. Cada sorriso tem características próprias e qualquer resultado depende de avaliação e planejamento individual.",
  },
];

export const LGPD_URL = "https://www.gov.br/anpd/pt-br";

/** Gera URL e srcset responsivos para uma foto do Pexels. */
export function pexelsSrc(id: number, ratio: number, widths: number[]) {
  const url = (w: number) =>
    `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=${w}&h=${Math.round(w / ratio)}`;
  return {
    src: url(widths[Math.floor(widths.length / 2)]),
    srcSet: widths.map((w) => `${url(w)} ${w}w`).join(", "),
  };
}
