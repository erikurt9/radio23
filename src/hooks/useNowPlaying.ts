import { useEffect, useState } from 'react';
import { NOWPLAYING_URL, STATION } from '../config';
import { supabase } from '../lib/supabase';
import type { NowPlayingRow } from '../types/db';
import type { Track } from '../types/radio';
import { useCurrentBlock } from './useCurrentBlock';
import { useSchedule } from './useSchedule';

const POLL_MS = 10_000;

interface AzuraNowPlaying {
  now_playing?: { song?: { title?: string; artist?: string; art?: string } };
}

const fromRow = (r: NowPlayingRow | null): Track | null =>
  r?.title ? { title: r.title, artist: r.artist, artwork: r.artwork_url ?? undefined } : null;

/**
 * Metadata en tiempo real:
 * - Con Supabase: tabla `now_playing` + Realtime (la actualiza el webhook de tu automatizador).
 * - Sin Supabase y con VITE_NOWPLAYING_URL: polling a la API de AzuraCast.
 */
export function useNowPlaying() {
  const block = useCurrentBlock(STATION.timezone, useSchedule());
  const [track, setTrack] = useState<Track | null>(null);

  useEffect(() => {
    if (supabase) {
      const client = supabase;
      let alive = true;
      const apply = (row: NowPlayingRow | null) => alive && setTrack(fromRow(row));

      client
        .from('now_playing')
        .select('*')
        .eq('id', 1)
        .maybeSingle()
        .then(({ data }) => apply(data as NowPlayingRow | null));

      const channel = client
        .channel('now-playing')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'now_playing' }, (payload) =>
          apply(payload.new as NowPlayingRow),
        )
        .subscribe();

      return () => {
        alive = false;
        void client.removeChannel(channel);
      };
    }

    const url = NOWPLAYING_URL;
    if (!url) return;
    const ctrl = new AbortController();
    let timer = 0;
    const tick = async () => {
      try {
        const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const song = ((await res.json()) as AzuraNowPlaying).now_playing?.song;
        if (song) setTrack({ title: song.title || 'Sin título', artist: song.artist || 'Artista desconocido', artwork: song.art || undefined });
      } catch {
        /* conserva la última metadata */
      }
      if (!ctrl.signal.aborted) timer = window.setTimeout(tick, POLL_MS);
    };
    void tick();
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, []);

  return { track, block };
}
