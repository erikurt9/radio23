# Distorsión FM — plataforma web

React 19 · Vite · Tailwind v4 · Supabase · TanStack Query · Zustand · React Router · React Hook Form + Zod ·
Framer Motion · Radix UI (Accordion, Tabs) · Sonner · lucide-react · date-fns · hls.js

## Puesta en marcha

```bash
npm install
cp .env.example .env     # completa las variables
npm run dev              # http://localhost:5173
```

Sin variables de Supabase la landing, el reproductor y la parrilla funcionan igual (parrilla estática);
login, panel y envío de demos muestran un aviso.

## Supabase (5 pasos)

1. Crea un proyecto en supabase.com y copia **Project URL** y **anon key** a `.env`.
2. SQL Editor → pega y ejecuta `supabase/migrations/0001_init.sql` (tablas, RLS, cuotas, bucket `demos`, Realtime).
3. Authentication → Providers: activa **Email** (y **Google** si lo quieres). Añade `http://localhost:5173/panel` a *Redirect URLs*.
4. Regístrate en la app y vuélvete admin:
   `update public.profiles set role = 'admin' where id = '<tu uuid>';`
5. Metadata en tiempo real: despliega `supabase/functions/now-playing-webhook` y apunta el webhook de AzuraCast a ella
   (instrucciones en el archivo).

## Rutas

| Ruta | Acceso | Qué hace |
|---|---|---|
| `/` | público | Landing: reproductor, parrilla, planes, FAQ |
| `/login`, `/registro` | público | Email + contraseña, Google |
| `/panel` | sesión | Mis demos, enviar demo, favoritas, cuenta |
| `/admin` | rol admin | Revisar demos (cola por plan), escuchar, aprobar/programar/rechazar |

## Notas

- **Seguridad:** la protección real está en las políticas RLS del SQL; los guards de React son solo UX.
  Los usuarios no pueden cambiar su `role` ni su `plan`.
- **Pagos no incluidos:** `plan` solo cambia desde el backend. Para cobrar, añade Stripe con un webhook
  (Edge Function con service role) que actualice `profiles.plan`. Precios y textos de `src/data/plans.ts` son placeholders.
- **CORS del stream:** necesario para el visualizador real; si no puedes, `VITE_ENABLE_ANALYSER=false`.
- **Build:** `npm run build` → `dist/`.
