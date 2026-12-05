import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='button'], input, select, textarea, label, summary";
const DRAG = ".comparison-frame";
/** Quanto o anel se aproxima do ponteiro a cada quadro de 60 fps (0–1). Menor = mais atraso. */
const FOLLOW = 0.18;

/**
 * Ponto + anel que seguem o mouse. O cursor nativo continua visível; isto é
 * só um enfeite. Não roda em toque, em telas sem hover nem com movimento reduzido.
 */
export function CursorFollower() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring || !finePointer.matches || reducedMotion.matches) return;

    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let frame = 0;
    let last = 0;
    let visible = false;

    const setState = (state: string) => {
      if (ring.dataset.state === state) return;
      ring.dataset.state = state;
      dot.dataset.state = state;
    };

    const tick = (now: number) => {
      // Independente da taxa de quadros: em 120 Hz ou com quadros perdidos o atraso é o mesmo.
      const dt = last ? Math.min(now - last, 100) : 16.7;
      last = now;
      const k = 1 - Math.pow(1 - FOLLOW, dt / 16.7);
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      ring.style.translate = `${pos.x}px ${pos.y}px`;
      const settled = Math.abs(target.x - pos.x) < 0.1 && Math.abs(target.y - pos.y) < 0.1;
      if (settled) {
        frame = 0;
        last = 0;
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    const show = (on: boolean) => {
      if (visible === on) return;
      visible = on;
      document.documentElement.classList.toggle("has-cursor", on);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const el = event.target instanceof Element ? event.target : null;
      // O <dialog> fica na camada do topo, acima do cursor: some enquanto ele está aberto.
      if (el?.closest("dialog")) return show(false);

      target.x = event.clientX;
      target.y = event.clientY;
      if (!visible) {
        pos.x = target.x;
        pos.y = target.y;
      }
      dot.style.translate = `${target.x}px ${target.y}px`;
      show(true);

      setState(el?.closest(DRAG) ? "drag" : el?.closest(INTERACTIVE) ? "link" : "idle");
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => show(false);
    const onDown = () => ring.classList.add("is-pressed");
    const onUp = () => ring.classList.remove("is-pressed");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div className="cursor-ring" ref={ringRef} data-state="idle" aria-hidden="true">
        <span>Arraste</span>
      </div>
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />
    </>
  );
}
