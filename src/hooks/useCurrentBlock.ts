import { useEffect, useState } from 'react';
import type { ScheduleBlock } from '../types/radio';

function stationHour(timeZone: string) {
  return Number(
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone }).format(new Date()),
  );
}

/** Bloque de 2h que está al aire según la hora de la emisora. */
export function useCurrentBlock(timeZone: string, blocks: ScheduleBlock[]) {
  const [hour, setHour] = useState(() => stationHour(timeZone));

  useEffect(() => {
    const id = window.setInterval(() => setHour(stationHour(timeZone)), 30_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  const start = hour - (hour % 2);
  return blocks.find((b) => b.startHour === start) ?? blocks[0];
}
