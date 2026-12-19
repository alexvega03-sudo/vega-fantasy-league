import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const COLORS = ['#FFD54A', '#F4B400', '#FFF1A8', '#FF6B6B', '#6C5CE7', '#00BBF9', '#2ECC71', '#FF8C42'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  spin: number;
  round: boolean;
  life: number;
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function burst(x: number, y: number, count: number): Particle[] {
  return Array.from({ length: count }, () => {
    // Mostly upward fan, with some sideways spread.
    const angle = (-Math.PI * (0.1 + Math.random() * 0.8)) + (Math.random() - 0.5) * 0.4;
    const speed = 7 + Math.random() * 11;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 6 + Math.random() * 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.35,
      round: Math.random() < 0.25,
      life: 0,
    };
  });
}

/**
 * Fires confetti from the element in `originRef` whenever `trigger` changes.
 * Renders a click-through, full-viewport canvas. Skipped for reduced-motion users.
 */
export function ConfettiBurst({
  originRef,
  trigger,
  delayMs = 350,
}: {
  originRef: React.RefObject<HTMLElement | null>;
  trigger: number;
  delayMs?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const origin = originRef.current;
    if (!canvas || !origin || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    let timer = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter((p) => p.life < 220 && p.y < window.innerHeight + 40);

      for (const p of particles) {
        p.life += 1;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.28;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.spin;

        ctx.save();
        ctx.globalAlpha = Math.min(1, (220 - p.life) / 60);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.round) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        frame = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    timer = window.setTimeout(() => {
      resize();
      const rect = origin.getBoundingClientRect();
      const y = rect.top + rect.height / 2;
      particles = [
        ...burst(rect.left + rect.width * 0.12, y, 70),
        ...burst(rect.left + rect.width / 2, rect.top + rect.height * 0.3, 90),
        ...burst(rect.left + rect.width * 0.88, y, 70),
      ];
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [trigger, originRef, delayMs]);

  // Portal to <body> so the page's spacing/transform rules don't shift the overlay.
  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200]"
    />,
    document.body
  );
}
