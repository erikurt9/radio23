// Recibe el webhook de AzuraCast (o tu automatizador) y actualiza public.now_playing.
// Despliegue:  supabase functions deploy now-playing-webhook --no-verify-jwt
//              supabase secrets set WEBHOOK_SECRET=algo-largo-y-aleatorio
// En AzuraCast: Web Hooks → Generic Webhook → header  x-webhook-secret: <WEBHOOK_SECRET>
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== Deno.env.get('WEBHOOK_SECRET')) {
    return new Response('forbidden', { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const song = body?.now_playing?.song;
  if (!song?.title) return new Response('missing song', { status: 400 });

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { error } = await sb.from('now_playing').upsert({
    id: 1,
    title: song.title,
    artist: song.artist ?? 'Artista desconocido',
    artwork_url: song.art ?? null,
    updated_at: new Date().toISOString(),
  });

  return new Response(error ? error.message : 'ok', { status: error ? 500 : 200 });
});
