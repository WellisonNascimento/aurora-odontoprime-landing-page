import { useCallback, useState } from "react";
import { About } from "./components/About";
import { BookingDialog } from "./components/BookingDialog";
import { CursorFollower } from "./components/CursorFollower";
import { Faq } from "./components/Faq";
import { FinalCta, FloatingContact, Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { PrivacyNotice } from "./components/PrivacyNotice";
import { Specialties } from "./components/Specialties";
import { Stories } from "./components/Stories";
import { Transformation } from "./components/Transformation";
import { useScrollReveal } from "./hooks/useScrollReveal";
import type { Interest } from "./lib/validation";

export default function App() {
  useScrollReveal();

  const [booking, setBooking] = useState<{ open: boolean; interest: Interest }>({
    open: false,
    interest: "avaliacao",
  });

  const openBooking = useCallback((interest: Interest = "avaliacao") => {
    setBooking({ open: true, interest });
  }, []);
  const openGeneral = useCallback(() => openBooking(), [openBooking]);
  const closeBooking = useCallback(() => setBooking((state) => ({ ...state, open: false })), []);

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>

      <Header onBook={openGeneral} />
      <Hero onBook={openGeneral} />

      <main id="conteudo" tabIndex={-1}>
        <About onBook={openGeneral} />
        <Specialties onBook={openBooking} />
        <Transformation onBook={openGeneral} />
        <Stories />
        <Faq onBook={openGeneral} />
        <FinalCta onBook={openGeneral} />
      </main>

      <Footer onBook={openBooking} />
      <PrivacyNotice />
      <FloatingContact onBook={openGeneral} hidden={booking.open} />
      <CursorFollower />
      <BookingDialog open={booking.open} interest={booking.interest} onClose={closeBooking} />
    </>
  );
}
