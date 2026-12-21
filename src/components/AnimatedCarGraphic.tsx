import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { FLEET_MACHINES, type RaceMachine } from '../data/fleetData';

interface AnimatedCarGraphicProps {
  carKey: RaceMachine['id'];
  direction?: number;
  machines?: RaceMachine[];
  onCycleCar?: () => void;
}

interface MatrixPointMap {
  count: number;
  xs: Float32Array;
  ys: Float32Array;
  zs: Float32Array;
  lums: Uint8Array;
}

interface DotPool {
  count: number;
  sx: Float32Array;
  sy: Float32Array;
  sz: Float32Array;
  mx: Float32Array;
  my: Float32Array;
  mz: Float32Array;
  tx: Float32Array;
  ty: Float32Array;
  tz: Float32Array;
  slum: Uint8Array;
  tlum: Uint8Array;
  sAlpha: Float32Array;
  tAlpha: Float32Array;
  delay: Float32Array;
  cx: Float32Array;
  cy: Float32Array;
  cz: Float32Array;
  clum: Float32Array;
  cAlpha: Float32Array;
}

// 3px 3D dot-matrix spacing gives crisp monochrome point-cloud density with depth separation
const CELL = 3;
const MORPH_FLIGHT_MS = 1850;
const MORPH_STAGGER_MS = 380;
const FOV = 920;

const IS_LITTLE_ENDIAN = (() => {
  const buf = new ArrayBuffer(4);
  new Uint32Array(buf)[0] = 0x11223344;
  return new Uint8Array(buf)[0] === 0x44;
})();

function packMono(lum: number): number {
  const v = Math.min(255, Math.max(0, lum | 0));
  if (IS_LITTLE_ENDIAN) {
    return (0xff << 24) | (v << 16) | (v << 8) | v;
  }
  return (v << 24) | (v << 16) | (v << 8) | 0xff;
}

const BLACK_U32 = packMono(0);

function sampleCarTo3DMatrix(
  img: HTMLImageElement,
  width: number,
  height: number
): MatrixPointMap | null {
  if (width < 40 || height < 40 || !img.naturalWidth || !img.naturalHeight) {
    return null;
  }

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  const padX = Math.max(12, Math.round(width * 0.03));
  const padY = Math.max(14, Math.round(height * 0.05));
  const availW = width - padX * 2;
  const availH = height - padY * 2;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const stageRatio = availW / availH;

  let drawW = availW;
  let drawH = availH;
  if (imgRatio > stageRatio) {
    drawH = availW / imgRatio;
  } else {
    drawW = availH * imgRatio;
  }

  const dx = Math.round((width - drawW) / 2);
  const dy = Math.round((height - drawH) * 0.56);

  octx.fillStyle = '#000000';
  octx.fillRect(0, 0, width, height);
  octx.drawImage(img, dx, dy, drawW, drawH);

  let data: Uint8ClampedArray;
  try {
    data = octx.getImageData(0, 0, width, height).data;
  } catch {
    return null;
  }

  const cols = Math.floor(width / CELL);
  const rows = Math.floor(height / CELL);
  const maxEst = cols * rows;

  const tmpX = new Float32Array(maxEst);
  const tmpY = new Float32Array(maxEst);
  const tmpZ = new Float32Array(maxEst);
  const tmpLum = new Uint8Array(maxEst);

  const centerX = width * 0.5;
  const centerY = height * 0.54;
  let count = 0;

  for (let gy = CELL; gy < height - CELL; gy += CELL) {
    for (let gx = CELL; gx < width - CELL; gx += CELL) {
      const idx = (gy * width + gx) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];

      if (lum < 12) continue;

      // Subtle neighboring contrast check highlights clean stipple contours
      const idxR = (gy * width + gx + 1) * 4;
      const idxD = ((gy + 1) * width + gx) * 4;
      const lumR = 0.299 * data[idxR] + 0.587 * data[idxR + 1] + 0.114 * data[idxR + 2];
      const lumD = 0.299 * data[idxD] + 0.587 * data[idxD + 1] + 0.114 * data[idxD + 2];
      const edge = Math.abs(lum - lumR) + Math.abs(lum - lumD);

      const relX = gx - centerX;
      const relY = gy - centerY;

      // Volumetric 3D depth relief curving forward toward the cockpit & wheel arches
      const normX = relX / Math.max(drawW * 0.5, 1);
      const bodyDome = Math.cos(Math.min(Math.max(normX, -1.2), 1.2) * 1.1) * 38;
      const zRelief = bodyDome + ((lum - 85) / 255) * 34 + (edge > 22 ? 10 : 0);

      // Equalize midtone stipple brightness with Formula LGBF1300 wireframe clarity
      const mono = Math.min(255, Math.round(Math.pow(lum / 255, 0.85) * 238 + edge * 0.28));

      tmpX[count] = relX;
      tmpY[count] = relY;
      tmpZ[count] = zRelief;
      tmpLum[count] = mono;
      count++;
    }
  }

  return {
    count,
    xs: tmpX.slice(0, count),
    ys: tmpY.slice(0, count),
    zs: tmpZ.slice(0, count),
    lums: tmpLum.slice(0, count),
  };
}

export function AnimatedCarGraphic({
  carKey,
  direction = 1,
  machines = FLEET_MACHINES,
  onCycleCar,
}: AnimatedCarGraphicProps) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [imageVersion, setImageVersion] = useState(0);
  const [useStaticFallback, setUseStaticFallback] = useState(false);
  const [failedImage, setFailedImage] = useState(false);

  const loadedImgsRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const matrixCacheRef = useRef<Map<string, MatrixPointMap>>(new Map());
  const poolRef = useRef<DotPool | null>(null);
  const pointerNormRef = useRef<{
    x: number;
    y: number;
    px: number;
    py: number;
    active: boolean;
  }>({
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    active: false,
  });
  const morphStartRef = useRef<number>(0);
  const hasRenderedFirstRef = useRef(false);
  const rafRef = useRef<number>(0);

  const list = machines.length > 0 ? machines : FLEET_MACHINES;
  const activeCar = list.find((m) => m.id === carKey) ?? list[0];
  const dir = direction >= 0 ? 1 : -1;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        matrixCacheRef.current.clear();
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    list.forEach((car) => {
      const cacheKey = `${car.id}::${car.image}`;
      if (loadedImgsRef.current.has(cacheKey)) return;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        loadedImgsRef.current.set(cacheKey, img);
        setImageVersion((v) => v + 1);
      };
      img.onerror = () => {
        if (cancelled) return;
        if (car.id === activeCar?.id) {
          setUseStaticFallback(true);
        }
      };
      img.src = car.image;
    });

    return () => {
      cancelled = true;
    };
  }, [list, activeCar?.id]);

  useEffect(() => {
    setFailedImage(false);
  }, [activeCar?.id, activeCar?.image]);

  // Configure slow 3D dot-matrix scatter & convergence transition
  useEffect(() => {
    if (prefersReduced || !activeCar || size.w < 40 || size.h < 40) return;

    const imgKey = `${activeCar.id}::${activeCar.image}`;
    const img = loadedImgsRef.current.get(imgKey);
    if (!img) return;

    const sampleKey = `${imgKey}::${size.w}x${size.h}`;
    let map = matrixCacheRef.current.get(sampleKey);
    if (!map) {
      const computed = sampleCarTo3DMatrix(img, size.w, size.h);
      if (!computed || computed.count === 0) {
        setUseStaticFallback(true);
        return;
      }
      map = computed;
      matrixCacheRef.current.set(sampleKey, computed);
    }

    setUseStaticFallback(false);

    const oldPool = poolRef.current;
    const isInitialPaint = !hasRenderedFirstRef.current || !oldPool || oldPool.count === 0;
    hasRenderedFirstRef.current = true;

    const oldCount = oldPool ? oldPool.count : 0;
    const targetCount = map.count;
    const maxCount = Math.max(oldCount, targetCount);

    // Subtle stratified shuffle pairs nearby chassis regions without jarring teleporting
    const perm = new Uint32Array(targetCount);
    for (let i = 0; i < targetCount; i++) perm[i] = i;
    if (!isInitialPaint) {
      for (let i = targetCount - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        const tmp = perm[i];
        perm[i] = perm[j];
        perm[j] = tmp;
      }
    }

    const next: DotPool = {
      count: maxCount,
      sx: new Float32Array(maxCount),
      sy: new Float32Array(maxCount),
      sz: new Float32Array(maxCount),
      mx: new Float32Array(maxCount),
      my: new Float32Array(maxCount),
      mz: new Float32Array(maxCount),
      tx: new Float32Array(maxCount),
      ty: new Float32Array(maxCount),
      tz: new Float32Array(maxCount),
      slum: new Uint8Array(maxCount),
      tlum: new Uint8Array(maxCount),
      sAlpha: new Float32Array(maxCount),
      tAlpha: new Float32Array(maxCount),
      delay: new Float32Array(maxCount),
      cx: new Float32Array(maxCount),
      cy: new Float32Array(maxCount),
      cz: new Float32Array(maxCount),
      clum: new Float32Array(maxCount),
      cAlpha: new Float32Array(maxCount),
    };

    const spreadW = size.w * 0.36;
    const spreadH = size.h * 0.28;

    for (let i = 0; i < maxCount; i++) {
      const hasTarget = i < targetCount;
      const hasOld = oldPool && i < oldCount;

      if (isInitialPaint && hasTarget) {
        const ti = perm[i];
        next.sx[i] = next.tx[i] = next.cx[i] = map.xs[ti];
        next.sy[i] = next.ty[i] = next.cy[i] = map.ys[ti];
        next.sz[i] = next.tz[i] = next.cz[i] = map.zs[ti];
        next.mx[i] = map.xs[ti];
        next.my[i] = map.ys[ti];
        next.mz[i] = map.zs[ti];
        next.slum[i] = next.tlum[i] = next.clum[i] = map.lums[ti];
        next.sAlpha[i] = next.tAlpha[i] = next.cAlpha[i] = 1;
        next.delay[i] = 0;
      } else {
        const startX = hasOld ? oldPool.cx[i] : (Math.random() - 0.5) * size.w * 0.55;
        const startY = hasOld ? oldPool.cy[i] : (Math.random() - 0.5) * size.h * 0.45;
        const startZ = hasOld ? oldPool.cz[i] : (Math.random() - 0.5) * 180;
        const startLum = hasOld ? Math.round(oldPool.clum[i]) : 160;
        const startA = hasOld ? oldPool.cAlpha[i] : 0;

        next.sx[i] = next.cx[i] = startX;
        next.sy[i] = next.cy[i] = startY;
        next.sz[i] = next.cz[i] = startZ;
        next.slum[i] = startLum;
        next.clum[i] = startLum;
        next.sAlpha[i] = startA;
        next.cAlpha[i] = startA;

        if (hasTarget) {
          const ti = perm[i];
          const targX = map.xs[ti];
          const targY = map.ys[ti];
          const targZ = map.zs[ti];

          next.tx[i] = targX;
          next.ty[i] = targY;
          next.tz[i] = targZ;
          next.tlum[i] = map.lums[ti];
          next.tAlpha[i] = 1;

          // Graceful wave-like scatter waypoint in 3D space (not an explosive blast)
          const waveAngle = Math.sin(startX * 0.015 + startY * 0.012) * Math.PI + Math.random() * 0.9;
          const driftMag = 0.35 + Math.random() * 0.65;
          next.mx[i] =
            (startX + targX) * 0.5 +
            Math.cos(waveAngle) * spreadW * driftMag * 0.5 +
            dir * 32;
          next.my[i] =
            (startY + targY) * 0.5 +
            Math.sin(waveAngle) * spreadH * driftMag * 0.5 -
            14;
          next.mz[i] = (startZ + targZ) * 0.5 + (Math.random() - 0.5) * 260;

          // Slow organic left-to-right staggered start
          const normPos = Math.min(Math.max((startX / (size.w * 0.85)) + 0.5, 0), 1);
          next.delay[i] = normPos * (MORPH_STAGGER_MS * 0.65) + Math.random() * (MORPH_STAGGER_MS * 0.35);
        } else {
          // Unused surplus dots drift smoothly outward in 3D and fade cleanly
          next.tx[i] = startX + (Math.random() - 0.5) * 220;
          next.ty[i] = startY + (Math.random() - 0.5) * 140;
          next.tz[i] = startZ - 160;
          next.mx[i] = startX + (Math.random() - 0.5) * 140;
          next.my[i] = startY - 30;
          next.mz[i] = startZ + 90;
          next.tlum[i] = 0;
          next.tAlpha[i] = 0;
          next.delay[i] = Math.random() * 140;
        }
      }
    }

    poolRef.current = next;
    morphStartRef.current = isInitialPaint ? performance.now() - MORPH_FLIGHT_MS - MORPH_STAGGER_MS : performance.now();
  }, [activeCar, size.w, size.h, imageVersion, dir, prefersReduced]);

  // Continuous 3D Matrix Projection Loop (Monochrome Black & White Spherical Dots)
  useEffect(() => {
    if (prefersReduced || useStaticFallback || size.w < 40 || size.h < 40) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = size.w;
    const H = size.h;
    canvas.width = W;
    canvas.height = H;

    const imgData = ctx.createImageData(W, H);
    const buf32 = new Uint32Array(imgData.data.buffer);
    const centerX = W * 0.5;
    const centerY = H * 0.54;

    let yawSmooth = 0;
    let pitchSmooth = 0;
    let ptrX = centerX;
    let ptrY = centerY;
    let ptrWeight = 0;
    let active = true;

    const invTwoSigmaSq = 1 / (2 * 78 * 78);
    const maxMagDistSq = 56000;

    const render = (now: number) => {
      if (!active) return;
      const pool = poolRef.current;

      buf32.fill(BLACK_U32);

      // Gentle ambient 3D drift blended smoothly with cursor tilt + magnetic pull state
      const pNorm = pointerNormRef.current;
      const targetYaw = pNorm.active
        ? pNorm.x * 0.14
        : Math.sin(now * 0.00065) * 0.09;
      const targetPitch = pNorm.active
        ? -pNorm.y * 0.09
        : Math.cos(now * 0.0005) * 0.04;

      yawSmooth += (targetYaw - yawSmooth) * 0.06;
      pitchSmooth += (targetPitch - pitchSmooth) * 0.06;

      if (pNorm.active) {
        ptrX += (pNorm.px - ptrX) * 0.14;
        ptrY += (pNorm.py - ptrY) * 0.14;
        ptrWeight += (1 - ptrWeight) * 0.12;
      } else {
        ptrWeight += (0 - ptrWeight) * 0.08;
      }
      const pullGain = ptrWeight * 0.24;

      const cosY = Math.cos(yawSmooth);
      const sinY = Math.sin(yawSmooth);
      const cosP = Math.cos(pitchSmooth);
      const sinP = Math.sin(pitchSmooth);

      if (pool) {
        const elapsed = now - morphStartRef.current;
        const n = pool.count;
        let maxRemainingAlive = 0;

        for (let i = 0; i < n; i++) {
          let u: number;
          const localElapsed = elapsed - pool.delay[i];

          if (localElapsed <= 0) {
            u = 0;
          } else if (localElapsed >= MORPH_FLIGHT_MS) {
            u = 1;
          } else {
            const t = localElapsed / MORPH_FLIGHT_MS;
            // Smooth cubic in-out velocity -> graceful scatter then slow magnetic landing with ZERO bounce
            u = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          }

          let px: number;
          let py: number;
          let pz: number;
          let plum: number;
          let pAlpha: number;

          if (u >= 1) {
            px = pool.tx[i];
            py = pool.ty[i];
            pz = pool.tz[i];
            plum = pool.tlum[i];
            pAlpha = pool.tAlpha[i];
          } else if (u <= 0) {
            px = pool.sx[i];
            py = pool.sy[i];
            pz = pool.sz[i];
            plum = pool.slum[i];
            pAlpha = pool.sAlpha[i];
          } else {
            const inv = 1 - u;
            const b0 = inv * inv;
            const b1 = 2 * inv * u;
            const b2 = u * u;
            px = b0 * pool.sx[i] + b1 * pool.mx[i] + b2 * pool.tx[i];
            py = b0 * pool.sy[i] + b1 * pool.my[i] + b2 * pool.ty[i];
            pz = b0 * pool.sz[i] + b1 * pool.mz[i] + b2 * pool.tz[i];
            plum = pool.slum[i] + (pool.tlum[i] - pool.slum[i]) * u;
            pAlpha = pool.sAlpha[i] + (pool.tAlpha[i] - pool.sAlpha[i]) * u;
          }

          pool.cx[i] = px;
          pool.cy[i] = py;
          pool.cz[i] = pz;
          pool.clum[i] = plum;
          pool.cAlpha[i] = pAlpha;

          if (pool.tAlpha[i] > 0 || pAlpha > 0.02) {
            maxRemainingAlive = i + 1;
          }
          if (pAlpha < 0.03) continue;

          // 3D rotation around car origin (Y yaw then X pitch) + perspective depth projection
          const rx = px * cosY - pz * sinY;
          const rz1 = px * sinY + pz * cosY;
          const ry = py * cosP - rz1 * sinP;
          const rz = py * sinP + rz1 * cosP;

          const denom = FOV - rz;
          if (denom <= 60) continue;
          const persp = FOV / denom;

          let fx = centerX + rx * persp;
          let fy = centerY + ry * persp;

          // Subtle local magnetic attraction drawing nearby dots gently toward pointer
          if (pullGain > 0.004) {
            const dx = ptrX - fx;
            const dy = ptrY - fy;
            const distSq = dx * dx + dy * dy;
            if (distSq < maxMagDistSq) {
              const mag = Math.exp(-distSq * invTwoSigmaSq) * pullGain;
              fx += dx * mag;
              fy += dy * mag;
            }
          }

          const sx = fx | 0;
          const sy = fy | 0;

          if (sx >= 1 && sx < W - 2 && sy >= 1 && sy < H - 2) {
            // Subtle depth cueing makes foreground points brighter than distant depth planes
            const depthBoost = Math.min(Math.max(0.84 + (rz / 240) * 0.28, 0.55), 1.15);
            const bright = Math.min(255, (plum * pAlpha * depthBoost) | 0);
            if (bright < 10) continue;

            const idx = sy * W + sx;
            buf32[idx] = packMono(bright);

            // Structural bright matrix dots form crisp 2px rounded monochrome matrix points
            if (bright > 115) {
              const halo = packMono((bright * 0.52) | 0);
              buf32[idx + 1] = halo;
              buf32[idx + W] = halo;
            }
          }
        }

        if (elapsed >= MORPH_FLIGHT_MS + MORPH_STAGGER_MS && maxRemainingAlive < pool.count) {
          pool.count = maxRemainingAlive;
        }
      }

      ctx.putImageData(imgData, 0, 0);
      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [size.w, size.h, prefersReduced, useStaticFallback]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    pointerNormRef.current = {
      x: (localX / rect.width - 0.5) * 2,
      y: (localY / rect.height - 0.5) * 2,
      px: localX,
      py: localY,
      active: true,
    };
  };

  const handlePointerLeave = () => {
    pointerNormRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onClick={onCycleCar}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden bg-black"
    >
      {prefersReduced || useStaticFallback ? (
        failedImage ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
            <span className="font-mono text-xs tracking-widest text-zinc-400 uppercase">
              {activeCar.index} / {String(list.length).padStart(2, '0')}
            </span>
            <p className="mt-2 font-display text-2xl font-bold text-white uppercase">
              {activeCar.name}
            </p>
          </div>
        ) : (
          <img
            src={activeCar.image}
            alt={activeCar.name}
            onError={() => setFailedImage(true)}
            className="h-full w-full object-contain grayscale contrast-125 select-none"
            referrerPolicy="no-referrer"
          />
        )
      ) : (
        <canvas
          ref={canvasRef}
          aria-label={activeCar.name}
          role="img"
          className="block h-full w-full"
        />
      )}
    </div>
  );
}
