import type { ReactNode } from 'react';

export const inputClass =
  'w-full rounded-sm border-2 border-line bg-carbon px-3 py-2.5 text-bone placeholder:text-muted/60 focus:border-dial';

/** Etiqueta + control + error. El <label> envuelve al control, así queda asociado sin ids. */
export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-sm text-muted">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-sm text-death">
          {error}
        </span>
      )}
    </label>
  );
}
