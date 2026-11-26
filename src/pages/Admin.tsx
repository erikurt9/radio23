import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { StatusBadge } from '../components/demos/StatusBadge';
import { Button } from '../components/ui/Button';
import { inputClass } from '../components/ui/Field';
import { Panel } from '../components/ui/Panel';
import { GENRES } from '../data/genres';
import { PLANS } from '../data/plans';
import { friendlyError, useAllDemos, useSetDemoStatus } from '../hooks/useDemos';
import { requireSupabase } from '../lib/supabase';
import type { DemoStatus } from '../types/db';

function DemoAudio({ path }: { path: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await requireSupabase().storage.from('demos').createSignedUrl(path, 3600);
    setLoading(false);
    if (error) toast.error(error.message);
    else setUrl(data.signedUrl);
  }

  return url ? (
    <audio controls src={url} className="h-9 w-full max-w-xs" />
  ) : (
    <Button size="sm" variant="ghost" onClick={() => void load()} disabled={loading}><Play className="size-4" /> Escuchar</Button>
  );
}

const ACTIONS: { status: DemoStatus; label: string }[] = [
  { status: 'approved', label: 'Aprobar' },
  { status: 'scheduled', label: 'Programar' },
  { status: 'rejected', label: 'Rechazar' },
];

export default function Admin() {
  const { data, isLoading, error } = useAllDemos();
  const setStatus = useSetDemoStatus();
  const [filter, setFilter] = useState<DemoStatus | 'all'>('pending');
  const rows = (data ?? []).filter((d) => filter === 'all' || d.status === filter);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <h1 className="font-display text-5xl font-black uppercase">Revisión de demos</h1>
      <p className="mt-2 text-muted">Los planes de pago aparecen primero. La cola ordena por plan y luego por antigüedad.</p>

      <label className="mt-6 block max-w-xs">
        <span className="mb-1 block text-sm font-semibold">Estado</span>
        <select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value as DemoStatus | 'all')}>
          <option value="all">Todos</option>
          <option value="pending">En revisión</option>
          <option value="approved">Aprobados</option>
          <option value="scheduled">Programados</option>
          <option value="rejected">Rechazados</option>
        </select>
      </label>

      <Panel title={`${rows.length} demos`} className="mt-6">
        {isLoading && <p className="text-muted">Cargando…</p>}
        {error && <p role="alert" className="text-death">No se pudieron cargar los demos.</p>}
        {!isLoading && !rows.length && <p className="text-muted">Nada por revisar aquí.</p>}
        <ul className="space-y-4">
          {rows.map((d) => (
            <li key={d.id} className="screen space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-2xl font-bold uppercase">{d.artist_name}</p>
                  <p className="text-sm text-muted">
                    {GENRES[d.genre].label} · plan {PLANS.find((p) => p.id === d.profiles?.plan)?.name ?? 'Cassette'} ·{' '}
                    {formatDistanceToNow(new Date(d.created_at), { addSuffix: true, locale: es })}
                  </p>
                  <a href={`mailto:${d.contact_email}`} className="text-sm text-dial underline">{d.contact_email}</a>
                </div>
                <StatusBadge status={d.status} />
              </div>
              {d.socials && <p className="whitespace-pre-line text-sm text-muted">{d.socials}</p>}
              <div className="flex flex-wrap items-center gap-3">
                {d.link && <a href={d.link} target="_blank" rel="noreferrer noopener" className="text-dial underline">Abrir enlace</a>}
                {d.audio_path && <DemoAudio path={d.audio_path} />}
              </div>
              <div className="flex flex-wrap gap-2">
                {ACTIONS.filter((a) => a.status !== d.status).map((a) => (
                  <Button
                    key={a.status}
                    size="sm"
                    variant={a.status === 'rejected' ? 'ember' : 'primary'}
                    disabled={setStatus.isPending}
                    onClick={() => setStatus.mutate({ id: d.id, status: a.status }, { onError: (e) => toast.error(friendlyError(e)) })}
                  >
                    {a.label}
                  </Button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
