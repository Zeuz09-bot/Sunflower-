import { useEffect, useRef } from 'react';

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  rot: number;
  vRot: number;
  phase: number;
  isHeart: boolean;
}

export interface BurstOrigin {
  id: number;
  x: number;
  y: number;
}

interface WishBurstCanvasProps {
  burst: BurstOrigin | null;
}

const BURST_COLORS = ['#6B1D2F', '#84253B', '#B76E79', '#E6B8BE', '#C8A464'];

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
  rot: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.6);
  ctx.bezierCurveTo(s * 1.4, -s * 0.4, s * 0.8, -s * 1.5, 0, -s * 0.6);
  ctx.bezierCurveTo(-s * 0.8, -s * 1.5, -s * 1.4, -s * 0.4, 0, s * 0.6);
  ctx.fill();
  ctx.restore();
}

export function WishBurstCanvas({ burst }: WishBurstCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BurstParticle[]>([]);
  const animatingRef = useRef(false);
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!burst) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    for (let i = 0; i < 72; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.5 + 1.5;
      particlesRef.current.push({
        x: burst.x + (Math.random() - 0.5) * 90,
        y: burst.y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed * 0.85,
        vy: -Math.abs(Math.sin(angle) * speed) - (Math.random() * 2.5 + 1.5),
        size: Math.random() * 14 + 7,
        color: BURST_COLORS[i % BURST_COLORS.length],
        alpha: 1,
        decay: Math.random() * 0.008 + 0.006,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        phase: Math.random() * Math.PI * 2,
        isHeart: i % 2 === 0,
      });
    }

    if (animatingRef.current) return;
    animatingRef.current = true;

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const next: BurstParticle[] = [];

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy -= 0.025;
        p.vx += Math.sin(p.phase) * 0.03;
        p.phase += 0.05;
        p.rot += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.01) continue;
        next.push(p);

        if (p.isHeart) {
          drawMiniHeart(ctx, p.x, p.y, p.size, p.color, p.alpha, p.rot);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.55, p.size * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        animatingRef.current = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [burst]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="wish-canvas"
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none z-50"
    />
  );
}
