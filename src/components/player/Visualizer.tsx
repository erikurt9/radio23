import { useEffect, useRef } from 'react';

interface Props {
  analyser: AnalyserNode | null;
  active: boolean;
  className?: string;
}

const BARS = 56;

/** Espectro en canvas. Usa el color de texto (currentColor). Si el stream no da datos (sin CORS), simula. */
export function Visualizer({ analyser, active, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const data = new Uint8Array(analyser?.frequencyBinCount ?? 0);
    let raf = 0;
    let t = 0;
    let silent = 0;

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    function levels(): number[] {
      const out = new Array<number>(BARS).fill(0.04);
      if (!active || reduceMotion) return out;

      let real = false;
      if (analyser) {
        analyser.getByteFrequencyData(data);
        for (let i = 0; i < BARS; i++) {
          const idx = Math.floor(Math.pow(i / BARS, 1.6) * data.length * 0.65);
          out[i] = Math.max(0.04, data[idx] / 255);
          if (data[idx] > 0) real = true;
        }
      }
      silent = real ? 0 : silent + 1;
      if (!real && silent > 45) {
        // Sin datos reales: animación simulada para que la UI no se vea muerta
        for (let i = 0; i < BARS; i++) {
          const wave = Math.sin(t * 0.06 + i * 0.45) * 0.5 + 0.5;
          const jitter = Math.sin(t * 0.17 + i * 1.7) * 0.5 + 0.5;
          out[i] = 0.08 + wave * 0.45 * (0.5 + jitter * 0.5) * (1 - (i / BARS) * 0.5);
        }
      }
      return out;
    }

    function draw() {
      const w = canvas!.clientWidth;
      const h = canvas!.clientHeight;
      ctx!.clearRect(0, 0, w, h);
      ctx!.fillStyle = getComputedStyle(canvas!).color;
      const slot = w / BARS;
      const barW = Math.max(2, slot * 0.6);
      levels().forEach((lv, i) => {
        const bh = Math.max(3, lv * h);
        ctx!.fillRect(i * slot + (slot - barW) / 2, h - bh, barW, bh);
      });
      t++;
    }

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw();
    });
    ro.observe(canvas);

    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    if (reduceMotion) draw();
    else loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [analyser, active]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
