import { LogOut, Menu, RadioTower, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { STATION } from '../../config';
import { useAuthStore } from '../../store/authStore';
import { buttonStyles } from '../ui/Button';

const LINKS = [
  { to: '/#parrilla', label: 'Parrilla' },
  { to: '/#artistas', label: 'Artistas' },
  { to: '/#planes', label: 'Planes' },
  { to: '/#faq', label: 'Preguntas' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const session = useAuthStore((s) => s.session);
  const isAdmin = useAuthStore((s) => s.profile?.role === 'admin');
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-black bg-carbon/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-3xl font-black uppercase tracking-wide">
          <RadioTower className="size-7 text-dial" aria-hidden="true" />
          {STATION.name}
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-6 text-sm md:flex">
          {LINKS.map((l) => <Link key={l.to} to={l.to} className="text-muted hover:text-bone">{l.label}</Link>)}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {session ? (
            <>
              {isAdmin && <Link to="/admin" className={buttonStyles({ variant: 'ghost', size: 'sm' })}>Admin</Link>}
              <Link to="/panel" className={buttonStyles({ size: 'sm' })}>Mi panel</Link>
              <button type="button" onClick={() => void signOut()} aria-label="Cerrar sesión" className="text-muted hover:text-bone">
                <LogOut className="size-5" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-muted hover:text-bone">Entrar</Link>
              <Link to="/registro" className={buttonStyles({ size: 'sm' })}>Crear cuenta</Link>
            </>
          )}
        </div>

        <button type="button" className="md:hidden" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <nav aria-label="Móvil" className="flex flex-col gap-4 border-t-2 border-black px-5 py-4 md:hidden" onClick={() => setOpen(false)}>
          {LINKS.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
          {session ? <Link to="/panel">Mi panel</Link> : <><Link to="/login">Entrar</Link><Link to="/registro">Crear cuenta</Link></>}
        </nav>
      )}
    </header>
  );
}
