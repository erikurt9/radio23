export type Genre = 'metal' | 'death-metal' | 'rap' | 'trap' | 'reggae' | 'espanol' | 'independiente';

export interface Track {
  title: string;
  artist: string;
  artwork?: string;
}

export interface ScheduleBlock {
  /** Hora de inicio (0, 2, 4 … 22) en la zona horaria de la emisora */
  startHour: number;
  title: string;
  genre: Genre;
}
