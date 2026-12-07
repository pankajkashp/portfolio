'use client';

import { useEffect, useRef } from 'react';

const BLUE = '#0d2f7a';
const LINE = 'rgba(190, 215, 255, 0.95)';
const GRID = 'rgba(160, 195, 255, 0.12)';
const LENS = 95; // px radius of the hover lens
const SWEEP_MS = 1300;

/** Turns a screenshot into a blueprint: its edges as pale lines on blueprint blue, over a grid. */
function drawBlueprint(img: HTMLImageElement, w: number, h: number, dpr: number) {
  const W = Math.round(w * dpr);
  const H = Math.round(h * dpr);

  // object-fit: cover, anchored to the top, the same crop as the <Image> under it
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  const dx = (W - dw) / 2;

  // Edge detection on a smaller copy keeps it fast; lines are scaled up afterwards.
  const scale = Math.min(1, 720 / W);
  const sw = Math.max(1, Math.round(W * scale));
  const sh = Math.max(1, Math.round(H * scale));
  const src = document.createElement('canvas');
  src.width = sw;
  src.height = sh;
  const sctx = src.getContext('2d', { willReadFrequently: true })!;
  sctx.drawImage(img, dx * scale, 0, dw * scale, dh * scale);
  const { data } = sctx.getImageData(0, 0, sw, sh);
  const g = new Float32Array(sw * sh);
  for (let i = 0; i < sw * sh; i++) g[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];

  const edges = sctx.createImageData(sw, sh);
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const i = y * sw + x;
      const gx = -g[i - sw - 1] - 2 * g[i - 1] - g[i + sw - 1] + g[i - sw + 1] + 2 * g[i + 1] + g[i + sw + 1];
      const gy = -g[i - sw - 1] - 2 * g[i - sw] - g[i - sw + 1] + g[i + sw - 1] + 2 * g[i + sw] + g[i + sw + 1];
      const m = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.9);
      const o = i * 4;
      edges.data[o] = 190;
      edges.data[o + 1] = 215;
      edges.data[o + 2] = 255;
      edges.data[o + 3] = m > 38 ? Math.min(255, m * 1.4) : 0;
    }
  }
  sctx.putImageData(edges, 0, 0);

  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d')!;
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = GRID;
  ctx.lineWidth = 1;
  const step = 24 * dpr;
  ctx.beginPath();
  for (let x = 0; x <= W; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = 0; y <= H; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();
  ctx.drawImage(src, 0, 0, W, H);
  return out;
}

/**
 * The real screenshot always shows. When the card first comes into view a scan line
 * sweeps across, peeling the blueprint off the build. On hover, a lens around the
 * cursor shows the blueprint underneath. Mouse only for the lens.
 */
export function BlueprintReveal({ src, hint = 'Hover to see the blueprint' }: { src: string; hint?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let disposed = false;
    let raf = 0;
    let sheet: HTMLCanvasElement | null = null;
    let swept = false;
    let sweeping = false;
    let inView = false;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const img = new window.Image();
    img.src = src;

    const build = () => {
      if (disposed || !img.complete || !img.naturalWidth) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      sheet = drawBlueprint(img, w, h, dpr);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Until the sweep has run, the card shows as a blueprint.
      if (!swept) ctx.drawImage(sheet, 0, 0);
      if (inView) sweep();
    };

    const sweep = () => {
      if (!sheet || sweeping || swept) return;
      sweeping = true;
      const t0 = performance.now();
      const frame = () => {
        if (disposed || !sheet) return;
        const t = Math.min((performance.now() - t0) / SWEEP_MS, 1);
        const e = 1 - Math.pow(1 - t, 3);
        const W = canvas.width;
        const H = canvas.height;
        const x = e * (W + 40 * dpr);
        ctx.clearRect(0, 0, W, H);
        if (x < W) ctx.drawImage(sheet, x, 0, W - x, H, x, 0, W - x, H);
        // The scan line
        const grad = ctx.createLinearGradient(x - 24 * dpr, 0, x + 4 * dpr, 0);
        grad.addColorStop(0, 'rgba(190,215,255,0)');
        grad.addColorStop(1, 'rgba(220,235,255,0.9)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - 24 * dpr, 0, 28 * dpr, H);
        if (t < 1) raf = requestAnimationFrame(frame);
        else {
          ctx.clearRect(0, 0, W, H);
          sweeping = false;
          swept = true;
          if (finePointer && hintRef.current) hintRef.current.style.opacity = '1';
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const lens = (e: PointerEvent) => {
      if (!sheet || !swept || e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * canvas.width;
      const y = ((e.clientY - r.top) / r.height) * canvas.height;
      const rad = LENS * dpr;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(sheet, 0, 0);
      ctx.restore();
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.stroke();
      if (hintRef.current) hintRef.current.style.opacity = '0';
    };
    const clearLens = () => {
      if (swept) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    if (finePointer) {
      host.addEventListener('pointermove', lens);
      host.addEventListener('pointerleave', clearLens);
    }
    img.decode().then(build).catch(() => {});

    const ro = new ResizeObserver(() => build());
    ro.observe(host);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) sweep();
      },
      { threshold: 0.55 }
    );
    io.observe(host);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      host.removeEventListener('pointermove', lens);
      host.removeEventListener('pointerleave', clearLens);
      ro.disconnect();
      io.disconnect();
    };
  }, [src]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <span
        ref={hintRef}
        aria-hidden
        className="pointer-events-none absolute bottom-4 right-4 rounded-full border border-[rgba(190,215,255,0.5)] bg-[#0d2f7a]/85 px-3 py-1.5 font-[family-name:var(--font-geist-code)] text-[11px] uppercase tracking-[0.18em] text-[rgb(210,228,255)] opacity-0 transition-opacity duration-500"
      >
        {hint}
      </span>
    </>
  );
}
