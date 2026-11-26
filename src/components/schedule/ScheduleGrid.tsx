import { useState } from 'react';
import { STATION } from '../../config';
import { GENRES } from '../../data/genres';
import { cn } from '../../lib/cn';
import { useCurrentBlock } from '../../hooks/useCurrentBlock';
import { useSchedule } from '../../hooks/useSchedule';
import type { Genre } from '../../types/radio';

const hh = (h: number) => `${String(h % 24).padStart(2, '0')}:00`;
const chip = 'rounded-sm border-2 px-4 py-1.5 text-sm font-semibold transition-colors';

export function ScheduleGrid() {
  const [filter, setFilter] = useState<Genre | 'all'>('all');
  const blocks = useSchedule();
  const live = useCurrentBlock(STATION.timezone, blocks);

  return (
    <div>
      <div role="group" aria-label="Filtrar por género" className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
          className={cn(chip, filter === 'all' ? 'border-bone bg-bone text-carbon' : 'border-line text-muted hover:text-bone')}
        >
          Todos
        </button>
        {(Object.keys(GENRES) as Genre[]).map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={filter === g}
            onClick={() => setFilter(g)}
            className={cn(chip, filter === g ? `${GENRES[g].bg} ${GENRES[g].border} ${GENRES[g].text}` : 'border-line text-muted hover:text-bone')}
          >
            {GENRES[g].label}
          </button>
        ))}
      </div>

      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {blocks.map((block) => {
          const g = GENRES[block.genre];
          const isLive = block.startHour === live.startHour;
          const matches = filter === 'all' || block.genre === filter;
          return (
            <li
              key={block.startHour}
              aria-current={isLive ? 'time' : undefined}
              className={cn(
                'panel p-4 transition-opacity',
                isLive && 'outline-2 outline-offset-2 outline-dial',
                !matches && 'opacity-30',
              )}
            >
              <div className="flex items-center justify-between font-vfd text-xl">
                <span className="text-dial">{hh(block.startHour)} – {hh(block.startHour + 2)}</span>
                {isLive && (
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-ember px-2 text-carbon">
                    <span className="size-2 rounded-full bg-carbon motion-safe:animate-pulse" />
                    EN VIVO
                  </span>
                )}
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase leading-tight">{block.title}</h3>
              <p className={cn('mt-1 text-sm', g.text)}>{g.label}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
