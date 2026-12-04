import { useState } from "react";
import { LGPD_URL } from "../data/content";
import { ArrowIcon, CloseIcon, ShieldIcon } from "./icons";

/** Aviso dispensável apenas durante a sessão: a preferência não é gravada. */
export function PrivacyNotice() {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <aside className="privacy-notice" aria-label="Aviso de privacidade">
      <div className="privacy-notice__inner container">
        <ShieldIcon className="privacy-notice__icon" />
        <p>Privacidade em primeiro lugar: esta demonstração não usa cookies e não salva dados pessoais no navegador.</p>
        <a href={LGPD_URL} target="_blank" rel="noopener noreferrer">
          Saiba sobre a LGPD <ArrowIcon diagonal />
          <span className="visually-hidden"> (abre em nova aba)</span>
        </a>
        <button
          type="button"
          className="icon-button icon-button--ghost-light"
          aria-label="Fechar aviso de privacidade"
          onClick={() => setVisible(false)}
        >
          <CloseIcon />
        </button>
      </div>
    </aside>
  );
}
