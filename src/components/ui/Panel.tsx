import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** Panel estilo "ventana de hardware" con barra de título retro. */
export function Panel({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn('panel', className)}>
      {title && (
        <header className="flex items-center justify-between border-b-2 border-black bg-line/60 px-4 py-1.5 font-vfd text-xl tracking-wider">
          <span>{title}</span>
          <span aria-hidden="true" className="flex gap-1.5">
            <i className="size-2.5 rounded-full bg-ember" />
            <i className="size-2.5 rounded-full bg-dial" />
            <i className="size-2.5 rounded-full bg-reggae" />
          </span>
        </header>
      )}
      <div className="p-5 sm:p-7">{children}</div>
    </section>
  );
}
