import * as Accordion from '@radix-ui/react-accordion';
import { Check, ChevronDown, Clock, Heart, ListChecks, Mic, RadioTower, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GENRES } from '../../data/genres';
import { FAQ } from '../../data/faq';
import { PLANS } from '../../data/plans';
import { cn } from '../../lib/cn';
import { RadioPlayer } from '../player/RadioPlayer';
import { ScheduleGrid } from '../schedule/ScheduleGrid';
import { buttonStyles } from '../ui/Button';
import { Reveal } from '../ui/Reveal';

const wrap = 'mx-auto max-w-6xl px-5';
const h2 = 'font-display text-4xl font-black uppercase leading-none sm:text-6xl';

export function Hero() {
  return (
    <section className={cn(wrap, 'pb-14 pt-10 sm:pt-16')}>
      <Reveal>
        <p className="font-vfd text-2xl text-dial">● Transmitiendo 24 horas, todo el año</p>
        <h1 className="mt-3 max-w-4xl font-display text-6xl font-black uppercase leading-[0.9] [text-shadow:4px_4px_0_var(--color-ember)] sm:text-8xl">
          Tu escena suena las 24 horas
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Heavy metal, death metal, rap, trap, reggae y música en español, programados en cápsulas de dos horas.
          Y cada semana, un espacio para artistas independientes.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/registro" className={buttonStyles({ size: 'lg' })}>Enviar mi demo</Link>
          <Link to="/#parrilla" className={buttonStyles({ size: 'lg', variant: 'ghost' })}>Ver la parrilla</Link>
        </div>
        <dl className="mt-10 flex flex-wrap gap-4">
          {[['24/7', 'en el aire'], ['12', 'cápsulas al día'], ['7', 'géneros']].map(([n, l]) => (
            <div key={l} className="screen px-5 py-2">
              <dt className="sr-only">{l}</dt>
              <dd className="vfd text-4xl leading-none">{n} <span className="text-lg text-muted">{l}</span></dd>
            </div>
          ))}
        </dl>
      </Reveal>
      <Reveal className="mt-12" delay={0.1}><RadioPlayer /></Reveal>
    </section>
  );
}

export function GenreTicker() {
  const items = Object.values(GENRES).map((g) => g.label.toUpperCase());
  const row = items.map((t) => `${t} ★`).join(' ');
  return (
    <div className="overflow-hidden border-y-2 border-black bg-dial py-2 text-carbon" aria-hidden="true">
      <div className="inline-flex w-max whitespace-nowrap font-display text-3xl font-black motion-safe:animate-[marquee_30s_linear_infinite]">
        <span className="pr-6">{row}</span><span className="pr-6">{row}</span>
        <span className="pr-6">{row}</span><span className="pr-6">{row}</span>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: RadioTower, title: 'Emisión automatizada 24/7', text: 'La señal nunca se corta: la programación corre sola, con bloques por género todos los días.' },
  { icon: Clock, title: 'Cápsulas de dos horas', text: 'Cada bloque tiene identidad propia, así sabes qué suena y cuándo, a cualquier hora.' },
  { icon: Mic, title: 'Espacio independiente', text: 'Bloques reservados para artistas emergentes, con un proceso de envío claro.' },
  { icon: ListChecks, title: 'Estado de tu demo', text: 'Sigue tu envío: en revisión, aprobado o programado, sin escribir correos de seguimiento.' },
  { icon: Zap, title: 'Metadata en tiempo real', text: 'Canción, artista y carátula se actualizan al instante, sin recargar la página.' },
  { icon: Heart, title: 'Tus favoritas', text: 'Guarda lo que suena con un toque y encuéntralo después en tu panel.' },
];

export function Features() {
  return (
    <section id="artistas" className={cn(wrap, 'scroll-mt-20 py-16')}>
      <Reveal>
        <h2 className={h2}>Hecha para oyentes y artistas</h2>
        <p className="mt-3 max-w-2xl text-muted">Una radio que se escucha bien y un proceso que respeta el tiempo de quien envía su música.</p>
      </Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.05}>
            <article className="panel h-full p-5">
              <Icon className="size-8 text-dial" aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl font-bold uppercase">{title}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function ScheduleSection() {
  return (
    <section id="parrilla" aria-labelledby="parrilla-title" className={cn(wrap, 'scroll-mt-20 py-16')}>
      <Reveal>
        <h2 id="parrilla-title" className={h2}>Parrilla de 24 horas</h2>
        <p className="mt-3 text-muted">Bloques de dos horas, en horario de Chile.</p>
        <div className="mt-6"><ScheduleGrid /></div>
      </Reveal>
    </section>
  );
}

export function Steps() {
  const steps = [
    ['01', 'Crea tu cuenta', 'Con tu correo o con Google. Elige el plan que te sirva.'],
    ['02', 'Envía tu demo', 'Sube un MP3/WAV o pega tu enlace de Spotify o SoundCloud.'],
    ['03', 'Sigue el estado', 'Te mostramos si está en revisión, aprobado o programado.'],
  ];
  return (
    <section className="border-y-2 border-black bg-surface py-16">
      <div className={wrap}>
        <Reveal><h2 className={h2}>Del estudio al aire en 3 pasos</h2></Reveal>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {steps.map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 0.08}>
              <li className="screen h-full p-5">
                <span className="vfd text-5xl">{n}</span>
                <h3 className="mt-2 font-display text-2xl font-bold uppercase">{t}</h3>
                <p className="mt-1 text-muted">{d}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Pricing() {
  return (
    <section id="planes" className={cn(wrap, 'scroll-mt-20 py-16')}>
      <Reveal>
        <h2 className={h2}>Planes para artistas</h2>
        <p className="mt-3 text-muted">Escuchar es gratis. Los planes definen cuántos demos puedes enviar y la prioridad de revisión.</p>
      </Reveal>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {PLANS.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.06}>
            <article className={cn('panel flex h-full flex-col p-6', p.featured && 'outline-2 outline-offset-4 outline-dial')}>
              {p.featured && <span className="mb-2 w-fit rounded-sm bg-dial px-2 font-vfd text-lg text-carbon">MÁS ELEGIDO</span>}
              <h3 className="font-display text-3xl font-black uppercase">{p.name}</h3>
              <p className="text-muted">{p.blurb}</p>
              <p className="vfd mt-4 text-5xl leading-none">{p.price} <span className="text-lg text-muted">{p.period}</span></p>
              <ul className="mt-5 flex-1 space-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-reggae" aria-hidden="true" />{f}</li>
                ))}
              </ul>
              <Link to={`/registro?plan=${p.id}`} className={buttonStyles({ variant: p.featured ? 'primary' : 'ghost', className: 'mt-6' })}>
                {p.cta}
              </Link>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className={cn(wrap, 'scroll-mt-20 py-16')}>
      <Reveal><h2 className={h2}>Preguntas frecuentes</h2></Reveal>
      <Accordion.Root type="single" collapsible className="mt-8 max-w-3xl space-y-3">
        {FAQ.map((item) => (
          <Accordion.Item key={item.q} value={item.q} className="panel">
            <Accordion.Header>
              <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
                {item.q}
                <ChevronDown className="size-5 shrink-0 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="px-5 pb-4 text-muted">{item.a}</Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="border-t-2 border-black bg-ember py-16 text-bone">
      <div className={cn(wrap, 'flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between')}>
        <h2 className={cn(h2, '[text-shadow:3px_3px_0_#000]')}>¿Tu música merece sonar?</h2>
        <Link to="/registro" className={buttonStyles({ size: 'lg', variant: 'primary' })}>Crear cuenta gratis</Link>
      </div>
    </section>
  );
}
