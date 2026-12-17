-- Esquema de base de datos para ProfeLit 4.º
-- Ejecutar en Supabase -> SQL Editor

create table if not exists public.progreso_lecciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  leccion_id text not null,
  etapa_actual integer not null default 1 check (etapa_actual between 1 and 4),
  aprobada boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint progreso_lecciones_user_leccion_unique unique (user_id, leccion_id)
);

create index if not exists idx_progreso_lecciones_user_id
  on public.progreso_lecciones (user_id);

-- Seguridad a nivel de fila (RLS)
alter table public.progreso_lecciones enable row level security;

create policy "Los alumnos pueden ver su propio progreso"
  on public.progreso_lecciones
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Los alumnos pueden insertar su propio progreso"
  on public.progreso_lecciones
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Los alumnos pueden actualizar su propio progreso"
  on public.progreso_lecciones
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
