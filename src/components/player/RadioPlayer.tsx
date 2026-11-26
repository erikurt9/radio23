import { Heart, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { STATION } from '../../config';
import { GENRES } from '../../data/genres';
import { cn } from '../../lib/cn';
import { useFavorites, useToggleFavorite } from '../../hooks/useFavorites';
import { useNowPlaying } from '../../hooks/useNowPlaying';
import { useRadioPlayer } from '../../hooks/useRadioPlayer';
import { useAuthStore } from '../../store/authStore';
import { Cassette } from '../ui/Cassette';
import { Knob } from '../ui/Knob';
import { Panel } from '../ui/Panel';
import { Vfd } from '../ui/Vfd';
import { VuMeter } from '../ui/VuMeter';
import { Visualizer } from './Visualizer';

const STATUS_TEXT = {
  idle: 'Listo para escuchar',
  loading: 'Conectando con la señal…',
  playing: 'Transmitiendo en vivo',
  paused: 'En pausa',
  error: 'Sin señal',
} as const;

const SCALE = [88, 92, 96, 100, 104, 108];

export function RadioPlayer() {
  const { status, error, volume, muted, analyser, play, pause, toggle, setVolume } = useRadioPlayer();
  const { track, block } = useNowPlaying();
  const navigate = useNavigate();
  const session = useAuthStore((s) => s.session);
  const { data: favorites } = useFavorites();
  const toggleFavorite = useToggleFavorite();
  const [artFailed, setArtFailed] = useState(false);

  const genre = GENRES[block.genre];
  const isOn = status === 'playing' || status === 'loading';
  const title = track?.title ?? block.title;
  const artist = track?.artist ?? STATION.tagline;
  const existing = track ? favorites?.find((f) => f.title === track.title && f.artist === track.artist) : undefined;

  useEffect(() => setArtFailed(false), [track?.artwork]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title,
      artist,
      album: `${STATION.name} · ${block.title}`,
      artwork: track?.artwork ? [{ src: track.artwork }] : [],
    });
    navigator.mediaSession.setActionHandler('play', () => void play());
    navigator.mediaSession.setActionHandler('pause', pause);
    return () => {
      navigator.mediaSession.setActionHandler('play', null);
      navigator.mediaSession.setActionHandler('pause', null);
    };
  }, [title, artist, block.title, track?.artwork, play, pause]);

  function onFavorite() {
    if (!track) return;
    if (!session) {
      toast('Inicia sesión para guardar canciones', { action: { label: 'Entrar', onClick: () => navigate('/login') } });
      return;
    }
    toggleFavorite.mutate({ track, existing });
  }

  return (
    <Panel title={`${STATION.name} · señal en vivo`}>
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        {/* Carátula o casete */}
        <div className="grid aspect-square place-items-center overflow-hidden rounded-sm border-2 border-black bg-carbon p-3">
          {track?.artwork && !artFailed ? (
            <img src={track.artwork} alt={`Carátula de ${title}`} className="size-full object-cover" onError={() => setArtFailed(true)} />
          ) : (
            <Cassette running={status === 'playing'} label={block.title} />
          )}
        </div>

        <div className="min-w-0 space-y-4">
          {/* Dial de sintonía decorativo */}
          <div aria-hidden="true" className="screen px-3 pb-2 pt-3">
            <div className="relative h-5 bg-[repeating-linear-gradient(90deg,var(--color-line)_0_1px,transparent_1px_12px)]">
              <div className="absolute inset-y-[-4px] w-0.5 bg-ember shadow-[0_0_8px_var(--color-ember)]" style={{ left: '53.5%' }} />
            </div>
            <div className="mt-1 flex justify-between font-vfd text-base text-muted">
              {SCALE.map((n) => <span key={n}>{n}</span>)}
            </div>
          </div>

          {/* Display */}
          <div className="screen px-4 py-3">
            <div className="mb-1 flex flex-wrap items-center gap-3 font-vfd text-lg">
              <span className={cn('rounded-sm px-2 text-carbon', status === 'playing' ? 'bg-ember' : 'bg-line text-muted')}>
                ● EN VIVO
              </span>
              <span className={cn('rounded-sm border px-2', genre.border, genre.text)}>{block.title}</span>
            </div>
            <Vfd text={title} className="text-4xl sm:text-5xl" />
            <p className="truncate font-vfd text-2xl text-muted" title={artist}>{artist}</p>
          </div>

          <div className="screen h-20 p-2">
            <Visualizer analyser={analyser} active={status === 'playing'} className="size-full text-dial" />
          </div>
        </div>
      </div>

      {/* Consola de controles */}
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-5 border-t-2 border-black pt-6">
        <button
          type="button"
          onClick={toggle}
          aria-label={isOn ? 'Pausar' : 'Reproducir'}
          className="grid size-20 shrink-0 place-items-center rounded-full border-2 border-black bg-dial text-carbon shadow-[4px_4px_0_#000] transition-transform hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          {isOn ? <Pause className="size-9" fill="currentColor" /> : <Play className="size-9" fill="currentColor" />}
        </button>

        <Knob label={muted ? 'MUTE' : 'VOL'} value={muted ? 0 : volume} onChange={setVolume} />
        <VuMeter analyser={analyser} active={status === 'playing'} />

        <button
          type="button"
          onClick={onFavorite}
          disabled={!track}
          aria-pressed={Boolean(existing)}
          aria-label={existing ? 'Quitar de favoritas' : 'Guardar en favoritas'}
          className="grid size-12 place-items-center rounded-sm border-2 border-black bg-surface shadow-[4px_4px_0_#000] disabled:opacity-40"
        >
          <Heart className={cn('size-6', existing ? 'fill-ember text-ember' : 'text-bone')} />
        </button>

        <p className="font-vfd text-xl text-muted" aria-live="polite">{STATUS_TEXT[status]}</p>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-sm border-2 border-death bg-death/10 px-3 py-2 text-sm text-death">
          {error}
        </p>
      )}
    </Panel>
  );
}
