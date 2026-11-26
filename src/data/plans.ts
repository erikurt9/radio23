import type { PlanId } from '../types/db';

// Textos y precios son PLACEHOLDERS: ajústalos a tu modelo real.
export const PLANS: {
  id: PlanId; name: string; price: string; period: string; blurb: string; features: string[]; featured?: boolean; cta: string;
}[] = [
  {
    id: 'free', name: 'Cassette', price: 'Gratis', period: '', blurb: 'Para probar suerte al aire.',
    features: ['1 demo al mes', 'Seguimiento del estado de tu demo', 'Guarda tus canciones favoritas'],
    cta: 'Crear cuenta gratis',
  },
  {
    id: 'pro', name: 'Vinilo', price: '$9.990', period: 'CLP / mes', blurb: 'Para artistas que van en serio.', featured: true,
    features: ['Hasta 5 demos al mes', 'Cola de revisión prioritaria', 'Todo lo del plan Cassette'],
    cta: 'Elegir Vinilo',
  },
  {
    id: 'label', name: 'Sello', price: 'A medida', period: '', blurb: 'Para sellos y colectivos.',
    features: ['Hasta 20 demos al mes', 'Cola de revisión prioritaria', 'Soporte directo'],
    cta: 'Hablemos',
  },
];
