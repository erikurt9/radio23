import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { GENRES } from '../../data/genres';
import { friendlyError, useCreateDemo } from '../../hooks/useDemos';
import { Button } from '../ui/Button';
import { Field, inputClass } from '../ui/Field';

const MAX_MB = 25;
const DEMO_GENRES = ['metal', 'death-metal', 'rap', 'trap', 'reggae', 'espanol'] as const;
const LINK_RE = /^https?:\/\/(open\.spotify\.com|spotify\.link|soundcloud\.com|on\.soundcloud\.com)\//i;
const FILE_RE = /\.(mp3|wav)$/i;

const schema = z
  .object({
    artistName: z.string().trim().min(2, 'Escribe el nombre del artista o banda.').max(80, 'Máximo 80 caracteres.'),
    genre: z.enum(DEMO_GENRES, { message: 'Elige un género.' }),
    contactEmail: z.string().email('Ingresa un correo válido.'),
    source: z.enum(['link', 'file']),
    link: z.string().optional(),
    file: z.custom<FileList | undefined>().optional(),
    socials: z.string().max(500, 'Máximo 500 caracteres.').optional(),
    rights: z.boolean().refine((v) => v, 'Confirma que tienes los derechos de esta música.'),
  })
  .superRefine((v, ctx) => {
    if (v.source === 'link' && !LINK_RE.test(v.link?.trim() ?? '')) {
      ctx.addIssue({ code: 'custom', path: ['link'], message: 'Pega un enlace de Spotify o SoundCloud.' });
    }
    if (v.source === 'file') {
      const f = v.file?.[0];
      if (!f) ctx.addIssue({ code: 'custom', path: ['file'], message: 'Adjunta un archivo MP3 o WAV.' });
      else if (!FILE_RE.test(f.name)) ctx.addIssue({ code: 'custom', path: ['file'], message: 'Solo se aceptan archivos MP3 o WAV.' });
      else if (f.size > MAX_MB * 1024 * 1024) ctx.addIssue({ code: 'custom', path: ['file'], message: `El archivo supera los ${MAX_MB} MB.` });
    }
  });

type Values = z.infer<typeof schema>;

export function DemoForm({ onDone }: { onDone?: () => void }) {
  const create = useCreateDemo();
  const {
    register, handleSubmit, watch, reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { artistName: '', contactEmail: '', source: 'link', link: '', socials: '', rights: false },
  });
  const source = watch('source');

  async function onSubmit(v: Values) {
    try {
      await create.mutateAsync({
        artistName: v.artistName,
        genre: v.genre,
        contactEmail: v.contactEmail,
        link: v.source === 'link' ? v.link?.trim() : undefined,
        file: v.source === 'file' ? v.file?.[0] : undefined,
        socials: v.socials?.trim(),
      });
      toast.success('¡Demo recibido! Sigue su estado desde “Mis demos”.');
      reset();
      onDone?.();
    } catch (e) {
      toast.error(friendlyError(e));
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field label="Artista o banda" error={errors.artistName?.message}>
        <input className={inputClass} {...register('artistName')} />
      </Field>

      <Field label="Género" error={errors.genre?.message}>
        <select className={inputClass} defaultValue="" {...register('genre')}>
          <option value="" disabled>Selecciona uno</option>
          {DEMO_GENRES.map((g) => <option key={g} value={g}>{GENRES[g].label}</option>)}
        </select>
      </Field>

      <div className="sm:col-span-2">
        <Field label="Correo de contacto" error={errors.contactEmail?.message}>
          <input type="email" autoComplete="email" className={inputClass} {...register('contactEmail')} />
        </Field>
      </div>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-semibold">¿Cómo compartes tu música?</legend>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2"><input type="radio" value="link" className="accent-dial" {...register('source')} /> Enlace de Spotify o SoundCloud</label>
          <label className="flex items-center gap-2"><input type="radio" value="file" className="accent-dial" {...register('source')} /> Subir MP3 o WAV</label>
        </div>
        <div className="mt-3">
          {source === 'link' ? (
            <Field label="Enlace" error={errors.link?.message}>
              <input type="url" inputMode="url" placeholder="https://open.spotify.com/…" className={inputClass} {...register('link')} />
            </Field>
          ) : (
            <Field label="Archivo de audio" hint={`MP3 o WAV, máximo ${MAX_MB} MB.`} error={errors.file?.message}>
              <input type="file" accept=".mp3,.wav,audio/mpeg,audio/wav" className={`${inputClass} file:mr-4 file:rounded-sm file:border-0 file:bg-dial file:px-3 file:py-1 file:font-semibold file:text-carbon`} {...register('file')} />
            </Field>
          )}
        </div>
      </fieldset>

      <div className="sm:col-span-2">
        <Field label="Redes sociales" error={errors.socials?.message}>
          <textarea rows={3} placeholder="Instagram, YouTube, TikTok… un enlace por línea" className={inputClass} {...register('socials')} />
        </Field>
      </div>

      <div className="sm:col-span-2">
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 size-4 accent-dial" {...register('rights')} />
          <span>Tengo los derechos de esta música y autorizo a la radio a escucharla para evaluarla.</span>
        </label>
        {errors.rights && <p role="alert" className="mt-1 text-sm text-death">{errors.rights.message}</p>}
      </div>

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={isSubmitting}>{isSubmitting ? 'Enviando…' : 'Enviar demo'}</Button>
      </div>
    </form>
  );
}
