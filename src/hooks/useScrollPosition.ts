import { useEffect, useState } from "react";

/** Retorna `true` quando a página foi rolada além de `threshold` (px ou fração da viewport). */
export function useScrolledPast(threshold: number | ((viewportHeight: number) => number)) {
  const [past, setPast] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const limit = typeof threshold === "function" ? threshold(window.innerHeight) : threshold;
      setPast(window.scrollY > limit);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // O limiar é configuração estática de cada chamada; não precisa reassinar.
  }, []);

  return past;
}
