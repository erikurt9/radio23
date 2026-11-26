import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { requireSupabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import type { Favorite } from '../types/db';
import type { Track } from '../types/radio';

export function useFavorites() {
  const uid = useAuthStore((s) => s.session?.user.id);
  return useQuery({
    queryKey: ['favorites', uid],
    enabled: Boolean(uid),
    queryFn: async () => {
      const { data, error } = await requireSupabase().from('favorites').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data as Favorite[];
    },
  });
}

export function useToggleFavorite() {
  const qc = useQueryClient();
  const uid = useAuthStore((s) => s.session?.user.id);
  return useMutation({
    mutationFn: async ({ track, existing }: { track: Track; existing?: Favorite }) => {
      const sb = requireSupabase();
      if (existing) {
        const { error } = await sb.from('favorites').delete().eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await sb.from('favorites').insert({ user_id: uid, title: track.title, artist: track.artist });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['favorites'] }),
    onError: (e: Error) => toast.error(e.message),
  });
}
