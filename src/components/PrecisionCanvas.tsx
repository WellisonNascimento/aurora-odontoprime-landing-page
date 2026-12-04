import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; depth: number; vx: number; vy: number };

const LINK_DISTANCE = 118;

/**
 * Rede de partículas sutil no hero. Pausa quando sai da tela ou a aba fica
 * oculta, e respeita `prefers-reduced-motion` (desenha um único quadro).
 */
export function PrecisionCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;

    const particles: Particle[] = [];
    const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frameId = 0;
    let inView = true;

    const seed = () => {
      const count = Math.min(64, Math.max(24, Math.round((width * height) / 21000)));
      particles.length = 0;
      for (let index = 0; index < count; index += 1) {
        particles.push({
          x: Math.random(),
          y: Math.random(),
          depth: Math.random(),
          vx: (Math.random() - 0.5) * 0.00011,
          vy: (Math.random() - 0.5) * 0.0001,
        });
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const previousWidth = width;
      width = Math.max(bounds.width, 1);
      height = Math.max(bounds.height, 1);
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      // Em celulares a barra de endereço muda só a altura: não reinicia a rede.
      if (Math.abs(previousWidth - width) > 1 || particles.length === 0) seed();
      if (reducedMotion || !frameId) draw(false);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = event.clientX / Math.max(window.innerWidth, 1);
      pointer.targetY = event.clientY / Math.max(window.innerHeight, 1);
    };

    function draw(loop = true) {
      context!.clearRect(0, 0, width, height);
      pointer.x += (pointer.targetX - pointer.x) * 0.025;
      pointer.y += (pointer.targetY - pointer.y) * 0.025;

      const points = particles.map((particle) => {
        if (!reducedMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -0.04) particle.x = 1.04;
          if (particle.x > 1.04) particle.x = -0.04;
          if (particle.y < -0.04) particle.y = 1.04;
          if (particle.y > 1.04) particle.y = -0.04;
        }
        return {
          x: particle.x * width + (pointer.x - 0.5) * 18 * particle.depth,
          y: particle.y * height + (pointer.y - 0.5) * 12 * particle.depth,
          depth: particle.depth,
        };
      });

      for (let first = 0; first < points.length; first += 1) {
        const point = points[first];
        context!.beginPath();
        context!.arc(point.x, point.y, 0.8 + point.depth * 1.5, 0, Math.PI * 2);
        context!.fillStyle = point.depth > 0.68 ? "rgba(221, 190, 132, .48)" : "rgba(204, 226, 216, .26)";
        context!.fill();

        for (let second = first + 1; second < points.length; second += 1) {
          const other = points[second];
          const distance = Math.hypot(point.x - other.x, point.y - other.y);
          if (distance > LINK_DISTANCE) continue;
          context!.beginPath();
          context!.moveTo(point.x, point.y);
          context!.lineTo(other.x, other.y);
          context!.strokeStyle = `rgba(214, 203, 171, ${(1 - distance / LINK_DISTANCE) * 0.12})`;
          context!.lineWidth = 0.55;
          context!.stroke();
        }
      }

      frameId = loop && !reducedMotion && inView && !document.hidden ? window.requestAnimationFrame(() => draw()) : 0;
    }

    const resume = () => {
      if (!frameId && !reducedMotion && inView && !document.hidden) draw();
    };

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      resume();
    });

    resize();
    resume();
    visibilityObserver.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", resume);

    return () => {
      window.cancelAnimationFrame(frameId);
      visibilityObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-network" aria-hidden="true" />;
}
