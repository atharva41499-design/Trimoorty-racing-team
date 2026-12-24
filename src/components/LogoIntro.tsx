import { useEffect, useRef } from 'react';
import {
  TRIMOORTY_RED_PATHS,
  TRIMOORTY_SUB_PATHS,
  type LogoShape,
} from '../data/trimoortyLogoPaths';

interface LogoIntroProps {
  onLand?: () => void;
  onComplete: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOutQuart = (p: number) => 1 - (1 - p) ** 4;
const easeInOutQuart = (p: number) =>
  p < 0.5 ? 8 * p ** 4 : 1 - (-2 * p + 2) ** 4 / 2;

function buildPath2D(shapes: readonly LogoShape[]): Path2D {
  const path = new Path2D();
  for (const shape of shapes) {
    for (const ring of shape) {
      ring.forEach(([px, py], i) => {
        if (i === 0) path.moveTo(px, -py);
        else path.lineTo(px, -py);
      });
      path.closePath();
    }
  }
  return path;
}

export function LogoIntro({ onLand, onComplete }: LogoIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const landedRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onLand?.();
    onComplete();
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finish();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      finish();
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      finish();
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const redPath = buildPath2D(TRIMOORTY_RED_PATHS);
    const letterPaths = [...TRIMOORTY_SUB_PATHS]
      .sort((a, b) => a[0][0][0] - b[0][0][0])
      .map((shape) => buildPath2D([shape]));

    let W = window.innerWidth;
    let H = window.innerHeight;
    let startK = Math.min(W * 0.86, 680) / 10;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      startK = Math.min(W * 0.86, 680) / 10;
    };

    const getTargetSlot = () => {
      const el = document.getElementById('topbar-logo-target');
      if (el) {
        const rect = el.getBoundingClientRect();
        return {
          tx: rect.left + rect.width / 2,
          ty: rect.top + rect.height / 2,
          size: rect.width,
        };
      }
      return { tx: 44, ty: 34, size: 40 };
    };

    const slantPath = (left: number, right: number) => {
      const slant = H * 0.18;
      ctx.beginPath();
      ctx.moveTo(left + slant, 0);
      ctx.lineTo(right + slant, 0);
      ctx.lineTo(right - slant, H);
      ctx.lineTo(left - slant, H);
      ctx.closePath();
    };

    const makeRedGradient = (x0: number, x1: number) => {
      const grad = ctx.createLinearGradient(x0, 0, x1, 0);
      grad.addColorStop(0, '#a6121f');
      grad.addColorStop(0.5, '#e01622');
      grad.addColorStop(1, '#f35340');
      return grad;
    };

    const drawWorld = (cx: number, cy: number, k: number, dx = 0) => {
      ctx.translate(cx + dx * k, cy);
      ctx.scale(k, k);
    };

    resize();
    window.addEventListener('resize', resize);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', handleKey);

    // Unhurried, confident pacing:
    // 0.20s - 1.95s : Slanted red/black/red racing stripes sweep across white screen
    // 1.00s - 2.35s : Red Trimoorty script glides in & settles dead center
    // 1.62s - 2.62s : Individual black RACING TEAM letters converge in staggered sequence
    // 2.62s - 3.60s : Full logo holds cleanly on white so visitors take it in
    // 3.60s - 4.88s : White backdrop dissolves while vector logo shrinks & glides straight into top-left navbar slot
    // 4.88s - 5.10s : Gentle handoff into the live navbar badge
    const DOCK_START = 3.6;
    const DOCK_END = 4.88;
    const TOTAL_END = 5.08;

    const startTime = performance.now();
    let rafId = 0;

    const renderFrame = (now: number) => {
      if (doneRef.current) return;
      const t = (now - startTime) / 1000;

      ctx.clearRect(0, 0, W, H);

      const dockP = easeInOutQuart(seg(t, DOCK_START, DOCK_END));
      const bgAlpha = 1 - easeOutQuart(seg(t, DOCK_START + 0.14, DOCK_END - 0.08));
      const slot = getTargetSlot();

      // 1. White opening screen (fades smoothly to reveal the dark site while logo glides up)
      if (bgAlpha > 0.002) {
        ctx.save();
        ctx.globalAlpha = bgAlpha;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      if (t < DOCK_START) {
        // Phase 1 & 2: Slanted racing stripe reveal matching the reference HTML asset
        const s = H * 0.2;
        const p = easeInOutQuart(seg(t, 0.2, 1.95));
        const edge = -s - W * 0.9 + (W * 2.8 + s * 2) * p;
        const redGradWorld = makeRedGradient(-5.1, 5.1);

        ctx.save();
        slantPath(-W * 3, edge - W * 0.45);
        ctx.clip();

        // Red script mark settling into dead center
        ctx.save();
        drawWorld(W / 2, H / 2, startK, (1 - easeOutQuart(seg(t, 1.0, 2.35))) * -0.7);
        ctx.fillStyle = redGradWorld;
        ctx.fill(redPath, 'evenodd');
        ctx.restore();

        // Staggered black "RACING TEAM" letters converging into place
        letterPaths.forEach((letterPath, i) => {
          const q = easeOutQuart(seg(t, 1.62 + i * 0.055, 2.32 + i * 0.055));
          if (q <= 0.001) return;
          ctx.save();
          drawWorld(W / 2, H / 2, startK, (i - 4.5) * 0.22 * (1 - q));
          ctx.globalAlpha = q;
          ctx.fillStyle = '#101010';
          ctx.fill(letterPath, 'evenodd');
          ctx.restore();
        });

        ctx.restore();

        // Sweeping slanted racing stripes (wide subtle red gradient, bold black, thin red)
        const stripes: Array<{ color: string | CanvasGradient; offset: number; width: number }> = [
          { color: makeRedGradient(edge - W * 0.12, edge + W * 0.34), offset: 0, width: 0.34 },
          { color: '#101010', offset: -0.37, width: 0.07 },
          { color: '#dc1e2c', offset: -0.43, width: 0.025 },
        ];
        for (const stripe of stripes) {
          ctx.fillStyle = stripe.color;
          slantPath(
            edge + W * (stripe.offset - 0.08),
            edge + W * (stripe.offset - 0.08 + stripe.width)
          );
          ctx.fill();
        }
      } else {
        // Phase 3: Smooth unhurried glide into exact top-left navbar logo slot
        const endK = (slot.size - 8) / 10;
        const cx = W / 2 + (slot.tx - W / 2) * dockP;
        const cy = H / 2 + (slot.ty - H / 2) * dockP;
        const k = startK + (endK - startK) * dockP;

        // Trigger underlying TopBar badge reveal right as vector logo reaches exact top-left slot
        if (t >= DOCK_END && !landedRef.current) {
          landedRef.current = true;
          onLand?.();
        }

        // Smoothly cross-fade canvas logo out onto the live TopBar badge (zero blank frame)
        const handoffAlpha = t >= DOCK_END ? 1 - seg(t, DOCK_END, TOTAL_END) : 1;

        // Clean proportional white circle growing behind the shrinking vector logo
        const badgeP = easeOutQuart(seg(t, DOCK_START + 0.12, DOCK_START + 0.65));
        const badgeRadius = Math.max(k * 6.25, slot.size / 2);
        if (badgeP > 0.01) {
          ctx.save();
          ctx.globalAlpha = handoffAlpha * badgeP;
          ctx.beginPath();
          ctx.arc(cx, cy, badgeRadius, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.stroke();
          ctx.restore();
        }

        // Draw crisp vector logo at interpolated center & scale
        ctx.save();
        ctx.globalAlpha = handoffAlpha;
        drawWorld(cx, cy, k, 0);
        ctx.fillStyle = makeRedGradient(-5.1, 5.1);
        ctx.fill(redPath, 'evenodd');
        ctx.fillStyle = '#101010';
        for (const letterPath of letterPaths) {
          ctx.fill(letterPath, 'evenodd');
        }
        ctx.restore();
      }

      if (t >= TOTAL_END) {
        finish();
        return;
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKey);
      window.cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      onClick={finish}
      role="img"
      aria-label="Trimoorty Racing Team opening animation — click to skip"
      className="fixed inset-0 z-[100] h-full w-full cursor-pointer"
    />
  );
}
