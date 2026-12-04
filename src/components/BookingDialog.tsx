import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { interestOptions } from "../data/content";
import { submitAppointmentRequest } from "../lib/appointment";
import {
  formatBrazilianPhone,
  isValidBrazilianPhone,
  isValidEmail,
  isValidInterest,
  isValidName,
  sanitizeInput,
  type Interest,
} from "../lib/validation";
import { ArrowIcon, CheckIcon, CloseIcon, ShieldIcon, ToothMark } from "./icons";

type Field = "name" | "phone" | "email" | "interest" | "consent";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "submitting" | "success";

type BookingDialogProps = {
  open: boolean;
  interest: Interest;
  onClose: () => void;
};

const MESSAGES: Record<Field, string> = {
  name: "Informe seu nome completo (apenas letras).",
  phone: "Informe um telefone brasileiro válido com DDD.",
  email: "Informe um e-mail válido, como voce@email.com.br.",
  interest: "Escolha um assunto da lista.",
  consent: "Marque o consentimento para que possamos retornar o contato.",
};

const FIELD_ORDER: Field[] = ["name", "phone", "email", "interest", "consent"];
const RATE_WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 3;
const MIN_INTERVAL_MS = 1_200;

export function BookingDialog({ open, interest, onClose }: BookingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const submitTimesRef = useRef<number[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;

    const previouslyFocused = document.activeElement;
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("dialog-open");
    window.requestAnimationFrame(() => nameRef.current?.focus());

    return () => {
      document.body.classList.remove("dialog-open");
      if (dialog.open) dialog.close();
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [open]);

  const requestClose = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    else onClose();
  };

  // Disparado pelo Esc, pelo botão fechar e pelo clique no fundo.
  const handleClose = () => {
    formRef.current?.reset();
    setErrors({});
    setStatus("idle");
    setNotice("");
    onClose();
  };

  const clearError = (field: Field) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handlePhoneInput = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    // Só aplica a máscara quando o usuário digita no fim do campo, para não mover o cursor.
    if (input.selectionStart === input.value.length) input.value = formatBrazilianPhone(input.value);
    clearError("phone");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = formRef.current;
    if (status === "submitting" || !form) return;

    const now = Date.now();
    const recent = submitTimesRef.current.filter((time) => now - time < RATE_WINDOW_MS);
    const last = recent[recent.length - 1] ?? 0;
    if (recent.length >= MAX_ATTEMPTS || (last > 0 && now - last < MIN_INTERVAL_MS)) {
      submitTimesRef.current = recent;
      setNotice("Aguarde um instante antes de tentar novamente.");
      return;
    }
    submitTimesRef.current = [...recent, now];

    const data = new FormData(form);
    const value = (key: string) => {
      const raw = data.get(key);
      return typeof raw === "string" ? sanitizeInput(raw) : "";
    };

    // Honeypot: robôs costumam preencher campos ocultos.
    if (value("website")) {
      setNotice("Não foi possível validar o pedido. Confira os dados e tente novamente.");
      return;
    }

    const lead = { name: value("name"), phone: value("phone"), email: value("email"), interest: value("interest") };
    const nextErrors: Errors = {};
    if (!isValidName(lead.name)) nextErrors.name = MESSAGES.name;
    if (!isValidBrazilianPhone(lead.phone)) nextErrors.phone = MESSAGES.phone;
    if (!isValidEmail(lead.email)) nextErrors.email = MESSAGES.email;
    if (!isValidInterest(lead.interest)) nextErrors.interest = MESSAGES.interest;
    if (data.get("consent") !== "on") nextErrors.consent = MESSAGES.consent;

    setErrors(nextErrors);
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      const count = Object.keys(nextErrors).length;
      setNotice(count === 1 ? "Há 1 campo para revisar." : `Há ${count} campos para revisar.`);
      (form.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("submitting");
    setNotice("Validando seu pedido com segurança…");
    try {
      await submitAppointmentRequest(lead);
      form.reset();
      setStatus("success");
      setNotice("Pedido validado com sucesso.");
    } catch {
      setStatus("idle");
      setNotice("Não foi possível concluir a simulação. Tente novamente em instantes.");
    }
  };

  const fieldProps = (field: Field) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${field}-error` : undefined,
  });

  const errorText = (field: Field) =>
    errors[field] ? (
      <span className="form-field__error" id={`${field}-error`}>
        {errors[field]}
      </span>
    ) : null;

  return (
    <dialog
      className="booking-dialog"
      ref={dialogRef}
      aria-labelledby="booking-title"
      onClose={handleClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <div className="booking-panel">
        <div className="booking-intro">
          <ToothMark />
          <p className="eyebrow eyebrow--light">Um primeiro passo</p>
          <h2 className="display-title display-title--light" id="booking-title">
            Vamos conversar sobre <em>o seu sorriso.</em>
          </h2>
          <p>Deixe seus dados para conhecer o fluxo de pré-agendamento da Aurora OdontoPrime.</p>
          <div className="booking-security">
            <ShieldIcon />
            <span>Seus dados permanecem apenas nesta sessão de demonstração.</span>
          </div>
        </div>

        <div className="booking-form-wrap">
          <button className="icon-button icon-button--outline booking-close" type="button" onClick={requestClose} aria-label="Fechar formulário">
            <CloseIcon />
          </button>

          {status === "success" ? (
            <div className="booking-success" role="status">
              <span className="booking-success__icon" aria-hidden="true">
                <CheckIcon />
              </span>
              <h3>Pedido recebido na simulação</h3>
              <p>
                Em uma implantação real, a equipe retornaria pelo canal informado para confirmar data e horário. Nesta
                demonstração, nenhum dado foi transmitido ou salvo.
              </p>
              <button className="button button--green" type="button" onClick={requestClose}>
                Voltar ao site
              </button>
            </div>
          ) : (
            <>
              <p className="booking-form-kicker">Pré-agendamento</p>
              <form ref={formRef} onSubmit={handleSubmit} noValidate>
                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="website">Não preencha este campo</label>
                  <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="form-field">
                  <label htmlFor="name">Nome completo</label>
                  <input
                    ref={nameRef}
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    autoCapitalize="words"
                    maxLength={80}
                    required
                    placeholder="Ex.: Ana Souza"
                    onChange={() => clearError("name")}
                    {...fieldProps("name")}
                  />
                  {errorText("name")}
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="phone">Telefone com DDD</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      maxLength={22}
                      required
                      placeholder="(31) 99999-9999"
                      onChange={handlePhoneInput}
                      {...fieldProps("phone")}
                    />
                    {errorText("phone")}
                  </div>
                  <div className="form-field">
                    <label htmlFor="email">E-mail</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={254}
                      required
                      placeholder="voce@email.com.br"
                      onChange={() => clearError("email")}
                      {...fieldProps("email")}
                    />
                    {errorText("email")}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="interest">Assunto de interesse</label>
                  <select
                    id="interest"
                    name="interest"
                    defaultValue={interest}
                    key={`${interest}-${open}`}
                    required
                    onChange={() => clearError("interest")}
                    {...fieldProps("interest")}
                  >
                    {interestOptions.map((option) => (
                      <option value={option.value} key={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {errorText("interest")}
                </div>

                <div className="consent-field">
                  <input id="consent" name="consent" type="checkbox" required onChange={() => clearError("consent")} {...fieldProps("consent")} />
                  <label htmlFor="consent">
                    Autorizo o uso destes dados somente para retorno sobre este pedido, conforme a LGPD.
                  </label>
                  {errorText("consent")}
                </div>

                <p className="form-privacy-note">
                  Não informe dados de saúde neste formulário. Esta demonstração não envia nem armazena informações.
                </p>

                <button className="button button--green button--block" type="submit" disabled={status === "submitting"} aria-busy={status === "submitting"}>
                  {status === "submitting" ? (
                    <>
                      <span className="spinner" aria-hidden="true" /> Validando pedido…
                    </>
                  ) : (
                    <>
                      Enviar pedido de contato <ArrowIcon />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
          <p className="form-status" role="status" aria-live="polite">
            {status === "success" ? "" : notice}
          </p>
        </div>
      </div>
    </dialog>
  );
}
