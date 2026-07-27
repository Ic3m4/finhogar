-- FinHogar — 0003: ingresos + monto por defecto de servicios fijos
-- Ejecutar en el SQL Editor de Supabase DESPUÉS de la 0001 y la 0002.

-- ========================================================================
-- 1. INGRESOS
-- ========================================================================
create table if not exists incomes (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid references auth.users(id),
  source text not null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'ARS',
  income_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_incomes_household on incomes(household_id, income_date);

alter table incomes enable row level security;

create policy "member crud incomes" on incomes
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

alter publication supabase_realtime add table incomes;

-- ========================================================================
-- 2. MONTO POR DEFECTO EN SERVICIOS (para generar los gastos mensuales)
-- ========================================================================
alter table services
  add column if not exists default_amount numeric(14,2);
