import { Link } from 'react-router-dom';
import { buttonStyles } from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="vfd text-8xl">404</p>
      <h1 className="mt-2 font-display text-4xl font-black uppercase">Sin señal en esta frecuencia</h1>
      <Link to="/" className={buttonStyles({ className: 'mt-8' })}>Volver al inicio</Link>
    </div>
  );
}
