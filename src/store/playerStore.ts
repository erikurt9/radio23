import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

interface PlayerState {
  status: PlayerStatus;
  error: string | null;
  volume: number; // 0..1
  muted: boolean;
  setStatus: (status: PlayerStatus) => void;
  setError: (error: string | null) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set) => ({
      status: 'idle',
      error: null,
      volume: 0.8,
      muted: false,
      setStatus: (status) => set({ status }),
      setError: (error) => set((s) => ({ error, status: error ? 'error' : s.status })),
      setVolume: (volume) => set({ volume, muted: false }),
      toggleMute: () => set((s) => ({ muted: !s.muted })),
    }),
    { name: 'radio-player', partialize: (s) => ({ volume: s.volume, muted: s.muted }) },
  ),
);
