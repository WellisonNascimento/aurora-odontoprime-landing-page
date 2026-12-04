/**
 * Sanitização e validação dos dados do pré-agendamento.
 * Toda regra aqui também precisa existir no servidor: validação no cliente
 * melhora a experiência, mas não é uma barreira de segurança.
 */

export const INTEREST_VALUES = ["avaliacao", "implantes", "lentes", "alinhadores", "outro"] as const;
export type Interest = (typeof INTEREST_VALUES)[number];

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+)*$/u;
const LOCAL_PART_PATTERN = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/i;
const DOMAIN_LABEL_PATTERN = /^[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?$/i;
const PHONE_CHARACTERS_PATTERN = /^[+\d().\s-]+$/;
const ALLOWED_INTERESTS: ReadonlySet<string> = new Set(INTEREST_VALUES);

/** Remove delimitadores de markup e caracteres de controle/invisíveis. */
export function sanitizeInput(value: unknown): string {
  if (typeof value !== "string") return "";

  return value
    .normalize("NFKC")
    .replace(/[\u0000-\u001F\u007F​-‏‪-‮⁠-⁯]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 254);
}

export function isValidName(value: string): boolean {
  const name = sanitizeInput(value);
  return name.length >= 2 && name.length <= 80 && NAME_PATTERN.test(name);
}

export function isValidEmail(value: string): boolean {
  const email = sanitizeInput(value);
  if (email.length > 254 || (email.match(/@/g) ?? []).length !== 1) return false;

  const [localPart, domain] = email.split("@");
  if (
    localPart.length < 1 ||
    localPart.length > 64 ||
    !LOCAL_PART_PATTERN.test(localPart) ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.includes("..")
  ) {
    return false;
  }

  const labels = domain.split(".");
  if (labels.length < 2 || labels.some((label) => !DOMAIN_LABEL_PATTERN.test(label))) return false;

  return /^[A-Z]{2,63}$/i.test(labels[labels.length - 1]);
}

export function isValidBrazilianPhone(value: string): boolean {
  const phone = sanitizeInput(value);
  if (!phone || !PHONE_CHARACTERS_PATTERN.test(phone)) return false;
  if (phone.startsWith("+") && !phone.startsWith("+55")) return false;

  let digits = phone.replace(/\D/g, "");
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) {
    digits = digits.slice(2);
  }
  if (digits.length !== 10 && digits.length !== 11) return false;

  const areaCode = Number(digits.slice(0, 2));
  const subscriber = digits.slice(2);
  if (areaCode < 11 || areaCode > 99) return false;

  return subscriber.length === 9 ? /^9\d{8}$/.test(subscriber) : /^[2-5]\d{7}$/.test(subscriber);
}

export function isValidInterest(value: string): value is Interest {
  return ALLOWED_INTERESTS.has(sanitizeInput(value));
}

/** Formata progressivamente um telefone brasileiro: (31) 99999-9999. */
export function formatBrazilianPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  const area = digits.slice(0, 2);
  const rest = digits.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  if (rest.length <= split) return `(${area}) ${rest}`;
  return `(${area}) ${rest.slice(0, split)}-${rest.slice(split)}`;
}
