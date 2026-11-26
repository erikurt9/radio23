import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { requireSupabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import type { Demo, DemoStatus, PlanId } from '../types/db';
import type { Genre } from '../types/radio';

export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? e);
  if (msg.includes('quota_exceeded')) return 'Alcanzaste el límite mensual de demos de tu plan.';
  return msg;
}

export function useMyDemos() {
  const uid = useAuthStore((s) => s.session?.user.id);
  return useQuery({
    queryKey: ['demos', 'mine', uid],
    enabled: Boolean(uid),
    queryFn: async () => {
      const { data, error } = await requireSupabase()
        .from('demos').select('*').eq('user_id', uid!).order('created_at', { ascending: false });
      if (error) throw error;
      return data as Demo[];
    },
  });
}

const PLAN_WEIGHT: Record<PlanId, number> = { label: 0, pro: 1, free: 2 };

/** Admin: todos los demos; los planes de pago salen primero (cola prioritaria). */
export function useAllDemos() {
  const isAdmin = useAuthStore((s) => s.profile?.role === 'admin');
  return useQuery({
    queryKey: ['demos', 'all'],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await requireSupabase().from('demos').select('*, profiles(plan, display_name)');
      if (error) throw error;
      return (data as Demo[]).sort(
        (a, b) =>
          PLAN_WEIGHT[a.profiles?.plan ?? 'free'] - PLAN_WEIGHT[b.profiles?.plan ?? 'free'] ||
          +new Date(a.created_at) - +new Date(b.created_at),
      );
    },
  });
}

export interface NewDemo {
  artistName: string;
  genre: Genre;
  contactEmail: string;
  link?: string;
  file?: File;
  socials?: string;
}

export function useCreateDemo() {
  const qc = useQueryClient();
  const uid = useAuthStore((s) => s.session?.user.id);
  return useMutation({
    mutationFn: async (input: NewDemo) => {
      if (!uid) throw new Error('Inicia sesión para enviar tu demo.');
      const sb = requireSupabase();
      let audioPath: string | null = null;

      if (input.file) {
        const safe = input.file.name.replace(/[^\w.-]+/g, '_');
        audioPath = `${uid}/${crypto.randomUUID()}-${safe}`;
        const { error } = await sb.storage.from('demos').upload(audioPath, input.file, {
          contentType: /\.wav$/i.test(safe) ? 'audio/wav' : 'audio/mpeg',
        });
        if (error) throw error;
      }

      const { error } = await sb.from('demos').insert({
        user_id: uid,
        artist_name: input.artistName,
        genre: input.genre,
        contact_email: input.contactEmail,
        link: input.link || null,
        audio_path: audioPath,
        socials: input.socials || null,
      });
      if (error) {
        if (audioPath) await sb.storage.from('demos').remove([audioPath]);
        throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['demos'] }),
  });
}

export function useSetDemoStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: DemoStatus }) => {
      const { error } = await requireSupabase().from('demos').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['demos'] }),
  });
}
