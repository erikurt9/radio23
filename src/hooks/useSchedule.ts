import { useQuery } from '@tanstack/react-query';
import { SCHEDULE } from '../data/schedule';
import { supabase } from '../lib/supabase';
import type { Genre, ScheduleBlock } from '../types/radio';

interface Row { start_hour: number; title: string; genre: Genre }

/** Parrilla desde Supabase; si no está configurado o falla, usa la parrilla estática. */
export function useSchedule(): ScheduleBlock[] {
  const { data } = useQuery({
    queryKey: ['schedule'],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<ScheduleBlock[]> => {
      if (!supabase) return SCHEDULE;
      const { data, error } = await supabase.from('schedule_blocks').select('start_hour,title,genre').order('start_hour');
      if (error || !data?.length) return SCHEDULE;
      return (data as Row[]).map((r) => ({ startHour: r.start_hour, title: r.title, genre: r.genre }));
    },
  });
  return data ?? SCHEDULE;
}
