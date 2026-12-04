import {
  isValidBrazilianPhone,
  isValidEmail,
  isValidInterest,
  isValidName,
  sanitizeInput,
} from "./validation";

export type AppointmentLead = {
  name: string;
  phone: string;
  email: string;
  interest: string;
};

export type AppointmentResult = { ok: true; simulated: true };

/**
 * Simulação local do serviço de pré-agendamento.
 * Substitua por um endpoint same-origin (ex.: POST /api/leads). Credenciais de
 * CRM, e-mail ou agenda devem existir somente no servidor.
 */
export async function submitAppointmentRequest(lead: AppointmentLead): Promise<AppointmentResult> {
  const safeLead = {
    name: sanitizeInput(lead.name),
    phone: sanitizeInput(lead.phone),
    email: sanitizeInput(lead.email),
    interest: sanitizeInput(lead.interest),
  };

  if (
    !isValidName(safeLead.name) ||
    !isValidBrazilianPhone(safeLead.phone) ||
    !isValidEmail(safeLead.email) ||
    !isValidInterest(safeLead.interest)
  ) {
    throw new Error("Invalid appointment request");
  }

  // Intencionalmente não transmite, registra nem persiste dados pessoais.
  await new Promise((resolve) => window.setTimeout(resolve, 650));
  return { ok: true, simulated: true };
}
