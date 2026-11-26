import type { Genre } from '../types/radio';

// Clases escritas completas para que Tailwind las detecte en build.
export const GENRES: Record<Genre, { label: string; text: string; border: string; bg: string }> = {
  metal: { label: 'Heavy Metal', text: 'text-metal', border: 'border-metal', bg: 'bg-metal/20' },
  'death-metal': { label: 'Death Metal', text: 'text-death', border: 'border-death', bg: 'bg-death/20' },
  rap: { label: 'Rap', text: 'text-rap', border: 'border-rap', bg: 'bg-rap/20' },
  trap: { label: 'Trap', text: 'text-trap', border: 'border-trap', bg: 'bg-trap/20' },
  reggae: { label: 'Reggae', text: 'text-reggae', border: 'border-reggae', bg: 'bg-reggae/20' },
  espanol: { label: 'En español', text: 'text-espanol', border: 'border-espanol', bg: 'bg-espanol/20' },
  independiente: { label: 'Independientes', text: 'text-indie', border: 'border-indie', bg: 'bg-indie/20' },
};
