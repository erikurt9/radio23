import { cn } from '../../lib/cn';
import type { DemoStatus } from '../../types/db';

const MAP: Record<DemoStatus, { label: string; cls: string }> = {
  pending: { label: 'En revisión', cls: 'bg-dial text-carbon' },
  approved: { label: 'Aprobado', cls: 'bg-reggae text-carbon' },
  scheduled: { label: 'Programado', cls: 'bg-trap text-carbon' },
  rejected: { label: 'No seleccionado', cls: 'bg-line text-bone' },
};

export function StatusBadge({ status }: { status: DemoStatus }) {
  return <span className={cn('rounded-sm px-2 py-0.5 font-vfd text-lg', MAP[status].cls)}>{MAP[status].label}</span>;
}
