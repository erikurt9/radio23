import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types/db';

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  ready: boolean;
  init: () => () => void;
  signOut: () => Promise<void>;
}

async function loadProfile(client: SupabaseClient, uid: string) {
  const { data } = await client.from('profiles').select('*').eq('id', uid).maybeSingle();
  return (data as Profile | null) ?? null;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  profile: null,
  ready: !supabase,
  init: () => {
    if (!supabase) return () => {};
    const client = supabase;

    client.auth.getSession().then(async ({ data }) => {
      const session = data.session;
      set({ session, profile: session ? await loadProfile(client, session.user.id) : null, ready: true });
    });

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      set({ session });
      // No llamar a Supabase dentro del callback: se difiere para evitar bloqueos del cliente.
      if (session) setTimeout(() => void loadProfile(client, session.user.id).then((profile) => set({ profile })), 0);
      else set({ profile: null });
    });
    return () => sub.subscription.unsubscribe();
  },
  signOut: async () => {
    await supabase?.auth.signOut();
  },
}));
