import { useEffect, useRef } from 'react';

const TICKS = Array.from({ length: 11 }, (_, i) => {
  const a = ((-50 + i * 10) * Math.PI) / 180;
  return { x1: 60 + Math.sin(a) * 44, y1: 64 - Math.cos(a) * 44, x2: 60 + Math.sin(a) * 52, y2: 64 - Math.cos(a) * 52, hot: i >= 8 };
});

/** VU meter analógico. Usa el AnalyserNode; si no hay datos reales, simula movimiento. */
export function VuMeter({ analyser, active }: { analyser: AnalyserNode | null; active: boolean }) {
  const needle = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = needle.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const data = new Uint8Array(analyser?.frequencyBinCount ?? 0);
    let raf = 0, t = 0, level = 0, silent = 0;

    const tick = () => {
      let target = 0;
      if (active && !reduce) {
        let sum = 0;
        if (analyser) {
          analyser.getByteFrequencyData(data);
          for (const v of data) sum += v;
        }
        const avg = data.length ? sum / data.length / 255 : 0;
        silent = avg > 0 ? 0 : silent + 1;
        target = avg > 0 ? Math.min(1, avg * 2.2) : silent > 45 ? 0.4 + 0.25 * Math.sin(t * 0.07) * Math.sin(t * 0.031 + 1) : 0;
      }
      level += (target - level) * 0.2;
      t++;
      el.setAttribute('transform', `rotate(${-50 + level * 100} 60 64)`);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [analyser, active]);

  return (
    <svg viewBox="0 0 120 72" className="w-36 rounded-sm border-2 border-black shadow-[4px_4px_0_#000]" role="img" aria-label="Medidor de nivel de audio">
      <rect width="120" height="72" fill="#efe3c8" />
      {TICKS.map((t, i) => (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.hot ? '#d9552b' : '#17120e'} strokeWidth="1.5" />
      ))}
      <text x="60" y="34" textAnchor="middle" fontSize="11" fill="#17120e" fontFamily="VT323, monospace">VU</text>
      <g ref={needle} transform="rotate(-50 60 64)">
        <line x1="60" y1="64" x2="60" y2="20" stroke="#17120e" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <circle cx="60" cy="64" r="4" fill="#17120e" />
    </svg>
  );
}
