import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '../components/ui/Button';
import { Field, inputClass } from '../components/ui/Field';
import { Panel } from '../components/ui/Panel';
import { isSupabaseConfigured, requireSupabase } from '../lib/supabase';

const loginSchema = z.object({
  email: z.string().email('Ingresa un correo válido.'),
  password: z.string().min(8, 'Mínimo 8 caracteres.'),
});
const registerSchema = loginSchema.extend({
  displayName: z.string().trim().min(2, 'Escribe tu nombre artístico o de usuario.').max(50),
});
type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

async function google() {
  const { error } = await requireSupabase().auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/panel` },
  });
  if (error) toast.error(error.message);
}

function LoginForm() {
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/panel';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        const { error } = await requireSupabase().auth.signInWithPassword(v);
        if (error) toast.error('Correo o contraseña incorrectos.');
        else navigate(from, { replace: true });
      })}
    >
      <Field label="Correo" error={errors.email?.message}><input type="email" autoComplete="email" className={inputClass} {...register('email')} /></Field>
      <Field label="Contraseña" error={errors.password?.message}><input type="password" autoComplete="current-password" className={inputClass} {...register('password')} /></Field>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Entrando…' : 'Entrar'}</Button>
    </form>
  );
}

function RegisterForm() {
  const navigate = useNavigate();
  const plan = useSearchParams()[0].get('plan');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        const { data, error } = await requireSupabase().auth.signUp({
          email: v.email,
          password: v.password,
          options: { data: { display_name: v.displayName, plan }, emailRedirectTo: `${window.location.origin}/panel` },
        });
        if (error) return void toast.error(error.message);
        if (data.session) navigate('/panel', { replace: true });
        else toast.success('Cuenta creada. Revisa tu correo para confirmarla.');
      })}
    >
      <Field label="Nombre artístico o de usuario" error={errors.displayName?.message}><input autoComplete="nickname" className={inputClass} {...register('displayName')} /></Field>
      <Field label="Correo" error={errors.email?.message}><input type="email" autoComplete="email" className={inputClass} {...register('email')} /></Field>
      <Field label="Contraseña" error={errors.password?.message}><input type="password" autoComplete="new-password" className={inputClass} {...register('password')} /></Field>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{isSubmitting ? 'Creando…' : 'Crear cuenta'}</Button>
    </form>
  );
}

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login';
  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <Panel title={isLogin ? 'Entrar' : 'Crear cuenta'}>
        {!isSupabaseConfigured && (
          <p role="alert" className="mb-4 rounded-sm border-2 border-dial bg-dial/10 px-3 py-2 text-sm">
            Supabase no está configurado. Completa <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> en <code>.env</code>.
          </p>
        )}
        {isLogin ? <LoginForm /> : <RegisterForm />}
        <div className="my-5 flex items-center gap-3 text-sm text-muted"><span className="h-px flex-1 bg-line" />o<span className="h-px flex-1 bg-line" /></div>
        <Button variant="ghost" className="w-full" onClick={() => void google()} disabled={!isSupabaseConfigured}>Continuar con Google</Button>
        <p className="mt-5 text-center text-sm text-muted">
          {isLogin ? <>¿No tienes cuenta? <Link to="/registro" className="text-dial underline">Regístrate</Link></> : <>¿Ya tienes cuenta? <Link to="/login" className="text-dial underline">Entra</Link></>}
        </p>
      </Panel>
    </div>
  );
}
