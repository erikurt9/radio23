import type { Genre } from './radio';

export type Role = 'listener' | 'artist' | 'admin';
export type PlanId = 'free' | 'pro' | 'label';
export type DemoStatus = 'pending' | 'approved' | 'rejected' | 'scheduled';

export interface Profile {
  id: string;
  display_name: string | null;
  role: Role;
  plan: PlanId;
  requested_plan: PlanId | null;
  created_at: string;
}

export interface Demo {
  id: string;
  user_id: string;
  artist_name: string;
  genre: Genre;
  contact_email: string;
  link: string | null;
  audio_path: string | null;
  socials: string | null;
  status: DemoStatus;
  created_at: string;
  profiles?: { plan: PlanId; display_name: string | null } | null;
}

export interface Favorite {
  id: string;
  user_id: string;
  title: string;
  artist: string;
  created_at: string;
}

export interface NowPlayingRow {
  id: number;
  title: string;
  artist: string;
  artwork_url: string | null;
  updated_at: string;
}
