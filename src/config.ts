export const STATION = {
  name: 'Distorsión FM',
  tagline: 'Metal, rap, reggae y música en español. Sin pausa.',
  timezone: (import.meta.env.VITE_STATION_TZ as string | undefined) ?? 'America/Santiago',
};

export const STREAM_URL = import.meta.env.VITE_STREAM_URL as string | undefined;
export const NOWPLAYING_URL = import.meta.env.VITE_NOWPLAYING_URL as string | undefined;
export const DEMO_ENDPOINT = import.meta.env.VITE_DEMO_ENDPOINT as string | undefined;
export const ENABLE_ANALYSER = import.meta.env.VITE_ENABLE_ANALYSER !== 'false';
