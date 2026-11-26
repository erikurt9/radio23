import * as Tabs from '@radix-ui/react-tabs';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DemoForm } from '../components/demos/DemoForm';
import { StatusBadge } from '../components/demos/StatusBadge';
import { Button } from '../components/ui/Button';
import { Panel } from '../components/ui/Panel';
import { GENRES } from '../data/genres';
import { PLANS } from '../data/plans';
import { useMyDemos } from '../hooks/useDemos';
import { useFavorites, useToggleFavorite } from '../hooks/useFavorites';
import { useAuthStore } from '../store/authStore';

const trigger =
  'rounded-sm border-2 border-black px-4 py-2 text-sm font-semibold uppercase data-[state=active]:bg-dial data-[state=active]:text-carbon data-[state=inactive]:bg-surface data-[state=inactive]:text-muted';

function MyDemos() {
  const { data, isLoading, error } = useMyDemos();
  if (isLoading) return <p className="text-muted">Cargando…</p>;
  if (error) return <p role="alert" className="text-death">No se pudieron cargar tus demos.</p>;
  if (!data?.length) return <p className="text-muted">Aún no has enviado demos. Usa la pestaña “Enviar demo”.</p>;
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.id} className="screen flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="font-display text-2xl font-bold uppercase">{d.artist_name}</p>
            <p className="text-sm text-muted">
              {GENRES[d.genre].label} · {formatDistanceToNow(new Date(d.created_at), { addSuffix: true, locale: es })}
            </p>
          </div>
          <StatusBadge status={d.status} />
        </li>
      ))}
    </ul>
  );
}

function Favorites() {
  const { data, isLoading } = useFavorites();
  const toggle = useToggleFavorite();
  if (isLoading) return <p className="text-muted">Cargando…</p>;
  if (!data?.length) return <p className="text-muted">Toca el corazón del reproductor para guardar canciones aquí.</p>;
  return (
    <ul className="space-y-3">
      {data.map((f) => (
        <li key={f.id} className="screen flex items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <p className="truncate font-semibold">{f.title}</p>
            <p className="truncate text-sm text-muted">{f.artist}</p>
          </div>
          <button type="button" aria-label={`Quitar ${f.title} de favoritas`} onClick={() => toggle.mutate({ track: f, existing: f })} className="text-muted hover:text-death">
            <Trash2 className="size-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Account() {
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const planName = (id?: string | null) => PLANS.find((p) => p.id === id)?.name ?? '—';
  return (
    <dl className="space-y-3">
      {[
        ['Nombre', profile?.display_name ?? '—'],
        ['Correo', session?.user.email ?? '—'],
        ['Plan actual', planName(profile?.plan)],
        ['Plan solicitado al registrarte', planName(profile?.requested_plan)],
      ].map(([k, v]) => (
        <div key={k} className="screen flex justify-between gap-4 p-3"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
      ))}
      <Button variant="ghost" onClick={() => void signOut()}>Cerrar sesión</Button>
    </dl>
  );
}

export default function Dashboard() {
  const [tab, setTab] = useState('demos');
  const name = useAuthStore((s) => s.profile?.display_name);
  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="font-display text-5xl font-black uppercase">Hola{name ? `, ${name}` : ''}</h1>
      <Panel title="Mi panel" className="mt-6">
        <Tabs.Root value={tab} onValueChange={setTab}>
          <Tabs.List aria-label="Secciones del panel" className="mb-6 flex flex-wrap gap-2">
            <Tabs.Trigger value="demos" className={trigger}>Mis demos</Tabs.Trigger>
            <Tabs.Trigger value="nuevo" className={trigger}>Enviar demo</Tabs.Trigger>
            <Tabs.Trigger value="favoritas" className={trigger}>Favoritas</Tabs.Trigger>
            <Tabs.Trigger value="cuenta" className={trigger}>Cuenta</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="demos"><MyDemos /></Tabs.Content>
          <Tabs.Content value="nuevo"><DemoForm onDone={() => setTab('demos')} /></Tabs.Content>
          <Tabs.Content value="favoritas"><Favorites /></Tabs.Content>
          <Tabs.Content value="cuenta"><Account /></Tabs.Content>
        </Tabs.Root>
      </Panel>
    </div>
  );
}
