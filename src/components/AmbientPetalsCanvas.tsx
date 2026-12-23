import { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  angle: number;
  spin: number;
  swayPhase: number;
  isMote: boolean;
  opacity: number;
}

interface AmbientPetalsCanvasProps {
  paused: boolean;
}

export function AmbientPetalsCanvas({ paused }: AmbientPetalsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    let rafId = 0;
    let petals: Petal[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const initPetals = () => {
      const count = window.innerWidth < 640 ? 16 : 26;
      petals = Array.from({ length: count }, (_, i) => {
        const isMote = i % 3 === 0;
        return {
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: isMote ? Math.random() * 2.2 + 1 : Math.random() * 6 + 4,
          speedY: isMote
            ? Math.random() * 0.25 + 0.1
            : Math.random() * 0.42 + 0.2,
          speedX: (Math.random() - 0.5) * 0.32,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.012,
          swayPhase: Math.random() * Math.PI * 2,
          isMote,
          opacity: isMote
            ? Math.random() * 0.32 + 0.14
            : Math.random() * 0.16 + 0.07,
        };
      });
    };

    resize();
    initPetals();

    const tick = () => {
      if (!pausedRef.current) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of petals) {
          p.swayPhase += 0.012;
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(p.swayPhase) * 0.24;
          p.angle += p.spin;

          if (p.y > canvas.height + 20) {
            p.y = -20;
            p.x = Math.random() * canvas.width;
          }
          if (p.x > canvas.width + 20) p.x = -20;
          if (p.x < -20) p.x = canvas.width + 20;

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.globalAlpha = p.opacity;

          if (p.isMote) {
            ctx.fillStyle = '#C8A464';
            ctx.beginPath();
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#B76E79';
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="ambient-canvas"
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none z-0"
    />
  );
}
