import { cn } from '../../lib/cn';

function Reel({ running }: { running: boolean }) {
  return (
    <div
      className={cn(
        'grid size-12 place-items-center rounded-full border-4 border-carbon bg-bone',
        running && 'motion-safe:animate-[spin_2.4s_linear_infinite]',
      )}
    >
      <div className="size-5 rounded-full border-2 border-carbon bg-[conic-gradient(var(--color-carbon)_0_60deg,transparent_60deg_120deg,var(--color-carbon)_120deg_180deg,transparent_180deg_240deg,var(--color-carbon)_240deg_300deg,transparent_300deg)]" />
    </div>
  );
}

/** Casete decorativo: los carretes giran mientras suena la radio. */
export function Cassette({ running, label }: { running: boolean; label: string }) {
  return (
    <div className="aspect-[8/5] w-full max-w-72 rounded-md border-2 border-black bg-ember p-3 shadow-[4px_4px_0_#000]" aria-hidden="true">
      <div className="truncate rounded-sm bg-bone px-2 py-1 font-vfd text-xl text-carbon">{label}</div>
      <div className="mt-3 flex items-center justify-around rounded-full bg-carbon py-2">
        <Reel running={running} />
        <div className="h-1.5 w-10 rounded-full bg-line" />
        <Reel running={running} />
      </div>
    </div>
  );
}
