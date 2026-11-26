import Hls from 'hls.js';
import { useCallback, useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { ENABLE_ANALYSER, STREAM_URL } from '../config';
import { usePlayerStore } from '../store/playerStore';

/* Singleton a nivel de módulo: un solo <audio> aunque React monte/desmonte (StrictMode). */
let audio: HTMLAudioElement | null = null;
let hls: Hls | null = null;
let audioCtx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let retries = 0;

function getAudio() {
  if (!audio) {
    audio = new Audio();
    audio.preload = 'none';
    // Necesario para que el AnalyserNode lea datos de un stream de otro origen (requiere CORS en el servidor).
    if (ENABLE_ANALYSER) audio.crossOrigin = 'anonymous';
  }
  return audio;
}

function ensureAnalyser(el: HTMLAudioElement) {
  if (analyser) return analyser;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  audioCtx = new AC();
  const source = audioCtx.createMediaElementSource(el); // solo puede llamarse una vez por elemento
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.82;
  source.connect(analyser);
  analyser.connect(audioCtx.destination);
  return analyser;
}

function detach() {
  const el = getAudio();
  hls?.destroy();
  hls = null;
  el.removeAttribute('src');
  el.load(); // libera la conexión: al volver a dar play entra directo al vivo
}

function attach(url: string) {
  const el = getAudio();
  detach();
  retries = 0;

  if (/\.m3u8(\?|$)/i.test(url) && Hls.isSupported()) {
    hls = new Hls({ lowLatencyMode: true });
    hls.loadSource(url);
    hls.attachMedia(el);
    hls.on(Hls.Events.ERROR, (_evt, data) => {
      if (!data.fatal) return;
      const { setError } = usePlayerStore.getState();
      if (data.type === Hls.ErrorTypes.NETWORK_ERROR && retries++ < 5) hls?.startLoad();
      else if (data.type === Hls.ErrorTypes.MEDIA_ERROR && retries++ < 5) hls?.recoverMediaError();
      else {
        setError('Se perdió la conexión con la señal. Intenta de nuevo.');
        detach();
      }
    });
  } else {
    // Safari (HLS nativo) o stream Icecast/Shoutcast (mp3/aac)
    el.src = url;
  }
}

export function useRadioPlayer() {
  const { status, error, volume, muted, setStatus, setError, setVolume, toggleMute } = usePlayerStore(
    useShallow((s) => ({
      status: s.status,
      error: s.error,
      volume: s.volume,
      muted: s.muted,
      setStatus: s.setStatus,
      setError: s.setError,
      setVolume: s.setVolume,
      toggleMute: s.toggleMute,
    })),
  );
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(analyser);

  // Eventos del elemento <audio> → estado global
  useEffect(() => {
    const el = getAudio();
    const onPlaying = () => {
      retries = 0;
      setStatus('playing');
    };
    const onWaiting = () => {
      if (!el.paused) setStatus('loading');
    };
    const onError = () => {
      if (!el.currentSrc) return; // error espurio tras detach()
      setError('No se pudo reproducir la señal.');
    };
    el.addEventListener('playing', onPlaying);
    el.addEventListener('waiting', onWaiting);
    el.addEventListener('error', onError);
    return () => {
      el.removeEventListener('playing', onPlaying);
      el.removeEventListener('waiting', onWaiting);
      el.removeEventListener('error', onError);
    };
  }, [setStatus, setError]);

  // Volumen (nota: iOS ignora audio.volume; allí manda el control físico)
  useEffect(() => {
    getAudio().volume = muted ? 0 : volume;
  }, [volume, muted]);

  const play = useCallback(async () => {
    if (!STREAM_URL) {
      setError('Falta VITE_STREAM_URL en tu archivo .env');
      return;
    }
    const el = getAudio();
    setError(null);
    setStatus('loading');
    try {
      if (ENABLE_ANALYSER) {
        setAnalyserNode(ensureAnalyser(el));
        await audioCtx?.resume(); // el contexto nace suspendido hasta un gesto del usuario
      }
      attach(STREAM_URL);
      await el.play();
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') setError('No se pudo iniciar la reproducción.');
    }
  }, [setError, setStatus]);

  const pause = useCallback(() => {
    getAudio().pause();
    detach();
    setStatus('paused');
  }, [setStatus]);

  const toggle = useCallback(() => {
    if (status === 'playing' || status === 'loading') pause();
    else void play();
  }, [status, play, pause]);

  return { status, error, volume, muted, analyser: analyserNode, play, pause, toggle, setVolume, toggleMute };
}
