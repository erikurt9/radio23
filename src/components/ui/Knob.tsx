import { useRef } from 'react';

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Perilla rotatoria: arrastra en vertical o usa las flechas del teclado. */
export function Knob({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const drag = useRef<{ y: number; v: number } | null>(null);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { y: e.clientY, v: value };
        }}
        onPointerMove={(e) => drag.current && onChange(clamp(drag.current.v + (drag.current.y - e.clientY) / 160))}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.05;
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') onChange(clamp(value + step));
          else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') onChange(clamp(value - step));
          else if (e.key === 'Home') onChange(0);
          else if (e.key === 'End') onChange(1);
          else return;
          e.preventDefault();
        }}
        className="relative size-20 cursor-ns-resize touch-none rounded-full border-2 border-black bg-[radial-gradient(circle_at_35%_30%,#6b5a48,#2a211a_70%)] shadow-[4px_4px_0_#000]"
      >
        <div className="absolute inset-0" style={{ transform: `rotate(${-135 + value * 270}deg)` }}>
          <div className="mx-auto mt-1.5 h-6 w-1.5 rounded-full bg-dial shadow-[0_0_6px_var(--color-dial)]" />
        </div>
      </div>
      <span className="font-vfd text-lg text-muted">{label}</span>
    </div>
  );
}
