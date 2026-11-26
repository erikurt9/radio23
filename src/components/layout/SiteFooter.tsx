import { Link } from 'react-router-dom';
import { STATION } from '../../config';

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-black bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="font-vfd text-xl text-dial">{STATION.name} · {STATION.tagline}</p>
        <nav aria-label="Pie" className="flex gap-5">
          <Link to="/#parrilla" className="hover:text-bone">Parrilla</Link>
          <Link to="/registro" className="hover:text-bone">Envía tu demo</Link>
          <Link to="/login" className="hover:text-bone">Entrar</Link>
        </nav>
        <p>© {new Date().getFullYear()} {STATION.name}</p>
      </div>
    </footer>
  );
}
