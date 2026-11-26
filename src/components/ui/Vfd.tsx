import { cn } from '../../lib/cn';

/** Pantalla VFD: si el texto es largo se desplaza como un letrero. */
export function Vfd({ text, className }: { text: string; className?: string }) {
  const long = text.length > 24;
  return (
    <div className={cn('vfd overflow-hidden whitespace-nowrap', className)} title={text}>
      {long ? (
        <div className="inline-flex w-max motion-safe:animate-[marquee_14s_linear_infinite]">
          <span className="pr-12">{text}</span>
          <span className="pr-12" aria-hidden="true">{text}</span>
        </div>
      ) : (
        text
      )}
    </div>
  );
}
