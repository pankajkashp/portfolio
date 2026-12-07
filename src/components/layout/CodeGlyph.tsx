'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';

const CHARS = '{}[]()<>/\\=+-*;:.,_|!?#$%&01abcdefxyzconstletfnreturnimportexport=>';
const GLYPH = '</>';

/**
 * A full-screen field of flickering code characters. Cells inside a big "</>" light up
 * as loading progresses, so the symbol assembles itself out of the noise.
 */
export function CodeGlyph({ progress }: { progress: MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    let raf = 0;

    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.scale(dpr, dpr);

    const narrow = w < 640;
    const cell = narrow ? 9 : 15;
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const n = cols * rows;

    // Which cells sit inside the glyph: draw it once, small, and sample it.
    const mask = document.createElement('canvas');
    mask.width = cols;
    mask.height = rows;
    const m = mask.getContext('2d', { willReadFrequently: true })!;
    const size = Math.min(cols * (narrow ? 0.5 : 0.36), rows * 0.62);
    m.fillStyle = '#fff';
    m.textAlign = 'center';
    m.textBaseline = 'middle';
    m.font = `800 ${size}px ui-monospace, Menlo, monospace`;
    m.fillText(GLYPH, cols / 2, rows / 2);
    const data = m.getImageData(0, 0, cols, rows).data;

    const inside = new Uint8Array(n);
    const gate = new Float32Array(n); // progress at which this cell lights up
    const chars = new Array<string>(n);
    for (let i = 0; i < n; i++) {
      inside[i] = data[i * 4 + 3] > 110 ? 1 : 0;
      gate[i] = Math.random() * 0.95;
      chars[i] = CHARS[(Math.random() * CHARS.length) | 0];
    }

    ctx.font = `500 ${cell * 0.78}px ui-monospace, Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const draw = () => {
      const p = progress.current;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        // Flicker: a few characters change every frame.
        if (Math.random() < (inside[i] ? 0.05 : 0.02)) chars[i] = CHARS[(Math.random() * CHARS.length) | 0];
        const x = (i % cols) * cell + cell / 2;
        const y = ((i / cols) | 0) * cell + cell / 2;
        if (inside[i]) {
          const lit = p >= gate[i];
          ctx.fillStyle = lit ? (Math.random() < 0.04 ? '#c084fc' : '#ece8f3') : 'rgba(236,232,243,0.16)';
          ctx.fillText(chars[i], x, y);
        } else if ((i * 7919) % 5 === 0) {
          // Sparse background noise
          ctx.fillStyle = 'rgba(156,152,171,0.13)';
          ctx.fillText(chars[i], x, y);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
