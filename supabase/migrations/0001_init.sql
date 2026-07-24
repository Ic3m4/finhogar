-- FinHogar — esquema inicial
-- Ejecutar en el SQL Editor de Supabase o vía `supabase db push`

create extension if not exists "uuid-ossp";

-- ========================================================================
-- HOGARES Y MIEMBROS
-- ========================================================================
create table households (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  currency_default text not null default 'ARS',
  created_at timestamptz not null default now()
);

create table household_members (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'pareja' check (role in ('administrador','pareja')),
  display_name text,
  created_at timestamptz not null default now(),
  unique (household_id, user_id)
);

create index idx_household_members_user on household_members(user_id);

-- Helper: hogares a los que pertenece el usuario autenticado
create or replace function my_household_ids()
returns setof uuid
language sql
security definer
stable
as $$
  select household_id from household_members where user_id = auth.uid();
$$;

-- ========================================================================
-- CATEGORÍAS  (con regla de reparto por defecto -> fija por categoría)
-- ========================================================================
create table categories (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  parent_id uuid references categories(id) on delete set null,
  name text not null,
  icon text,
  type text not null default 'expense' check (type in ('expense','service','extra')),
  -- Regla de reparto por defecto de la categoría:
  --   default_split_user_id = null  -> se divide entre todos los miembros (ver default_split_percentage)
  --   default_split_user_id = <uuid> -> esa categoría la paga 100% ese usuario
  default_split_user_id uuid references auth.users(id),
  default_split_percentage numeric(5,2) not null default 50,
  created_at timestamptz not null default now()
);

create index idx_categories_household on categories(household_id);

-- ========================================================================
-- GASTOS
-- ========================================================================
create table expenses (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  responsible_user_id uuid references auth.users(id),
  concept text not null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'ARS',
  expense_date date not null default current_date,
  due_date date,
  status text not null default 'pendiente' check (status in ('pendiente','pagado','vencido')),
  payment_method text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_expenses_household on expenses(household_id);
create index idx_expenses_due_date on expenses(due_date);
create index idx_expenses_category on expenses(category_id);

create table expense_splits (
  id uuid primary key default uuid_generate_v4(),
  expense_id uuid not null references expenses(id) on delete cascade,
  user_id uuid not null references auth.users(id),
  percentage numeric(5,2) not null default 50,
  amount numeric(14,2) not null,
  settled boolean not null default false
);

create table tags (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  unique (household_id, name)
);

create table expense_tags (
  expense_id uuid not null references expenses(id) on delete cascade,
  tag_id uuid not null references tags(id) on delete cascade,
  primary key (expense_id, tag_id)
);

create table attachments (
  id uuid primary key default uuid_generate_v4(),
  entity_type text not null,
  entity_id uuid not null,
  storage_path text not null,
  file_type text,
  created_at timestamptz not null default now()
);

create index idx_attachments_entity on attachments(entity_type, entity_id);

-- ========================================================================
-- SERVICIOS
-- ========================================================================
create table services (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  category_id uuid references categories(id) on delete set null,
  provider text,
  billing_cycle text not null default 'mensual',
  due_day integer check (due_day between 1 and 31),
  active boolean not null default true
);

create table service_payments (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid not null references services(id) on delete cascade,
  period_month date not null,
  amount numeric(14,2),
  paid_date date,
  status text not null default 'pendiente' check (status in ('pendiente','pagado','vencido')),
  unique (service_id, period_month)
);

-- ========================================================================
-- TARJETAS
-- ========================================================================
create table cards (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  bank text,
  closing_day integer check (closing_day between 1 and 31),
  due_day integer check (due_day between 1 and 31)
);

create table card_installments (
  id uuid primary key default uuid_generate_v4(),
  card_id uuid not null references cards(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  concept text not null,
  total_amount numeric(14,2) not null,
  installments_total integer not null default 1 check (installments_total >= 1),
  installments_paid integer not null default 0,
  first_due_date date
);

-- ========================================================================
-- PRÉSTAMOS
-- ========================================================================
create table loans (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  principal_amount numeric(14,2) not null,
  currency text not null default 'USD',
  interest_rate numeric(6,3) not null default 0,
  term_months integer not null,
  start_date date
);

create table loan_payments (
  id uuid primary key default uuid_generate_v4(),
  loan_id uuid not null references loans(id) on delete cascade,
  installment_number integer not null,
  due_date date,
  amount numeric(14,2),
  fx_rate numeric(10,2),
  paid_date date,
  status text not null default 'pendiente' check (status in ('pendiente','pagado','vencido')),
  unique (loan_id, installment_number)
);

-- ========================================================================
-- AHORROS / OBJETIVOS
-- ========================================================================
create table savings_goals (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  target_amount numeric(14,2) not null,
  target_date date,
  currency text not null default 'ARS',
  monthly_interest_rate numeric(6,3) not null default 0
);

create table savings_contributions (
  id uuid primary key default uuid_generate_v4(),
  goal_id uuid not null references savings_goals(id) on delete cascade,
  user_id uuid references auth.users(id),
  amount numeric(14,2) not null,
  contribution_date date not null default current_date
);

-- ========================================================================
-- REFACCIONES DEL HOGAR
-- ========================================================================
create table home_projects (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  name text not null,
  budget numeric(14,2),
  actual_cost numeric(14,2),
  provider text,
  status text not null default 'planificado' check (status in ('planificado','en_progreso','finalizado')),
  due_date date
);

create table project_history (
  id uuid primary key default uuid_generate_v4(),
  project_id uuid not null references home_projects(id) on delete cascade,
  event text not null,
  created_at timestamptz not null default now()
);

-- ========================================================================
-- AUDITORÍA
-- ========================================================================
create table audit_log (
  id uuid primary key default uuid_generate_v4(),
  household_id uuid not null references households(id) on delete cascade,
  user_id uuid references auth.users(id),
  entity_type text not null,
  entity_id uuid,
  action text not null,
  old_value jsonb,
  new_value jsonb,
  created_at timestamptz not null default now()
);

create index idx_audit_household on audit_log(household_id, created_at desc);

-- ========================================================================
-- TRIGGER genérico de auditoría + updated_at
-- ========================================================================
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_expenses_updated_at
  before update on expenses
  for each row execute function set_updated_at();

-- ========================================================================
-- ROW LEVEL SECURITY — mismo patrón para todas las tablas con household_id
-- ========================================================================
alter table households enable row level security;
alter table household_members enable row level security;
alter table categories enable row level security;
alter table expenses enable row level security;
alter table expense_splits enable row level security;
alter table tags enable row level security;
alter table expense_tags enable row level security;
alter table attachments enable row level security;
alter table services enable row level security;
alter table service_payments enable row level security;
alter table cards enable row level security;
alter table card_installments enable row level security;
alter table loans enable row level security;
alter table loan_payments enable row level security;
alter table savings_goals enable row level security;
alter table savings_contributions enable row level security;
alter table home_projects enable row level security;
alter table project_history enable row level security;
alter table audit_log enable row level security;

create policy "member reads own household" on households
  for select using (id in (select my_household_ids()));

create policy "member reads members of own household" on household_members
  for select using (household_id in (select my_household_ids()));
create policy "user can join a household by invite flow" on household_members
  for insert with check (user_id = auth.uid());

create policy "member crud categories" on categories
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud expenses" on expenses
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud expense_splits" on expense_splits
  for all using (expense_id in (select id from expenses where household_id in (select my_household_ids())))
  with check (expense_id in (select id from expenses where household_id in (select my_household_ids())));

create policy "member crud tags" on tags
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud expense_tags" on expense_tags
  for all using (expense_id in (select id from expenses where household_id in (select my_household_ids())))
  with check (expense_id in (select id from expenses where household_id in (select my_household_ids())));

create policy "member crud services" on services
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud service_payments" on service_payments
  for all using (service_id in (select id from services where household_id in (select my_household_ids())))
  with check (service_id in (select id from services where household_id in (select my_household_ids())));

create policy "member crud cards" on cards
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud card_installments" on card_installments
  for all using (card_id in (select id from cards where household_id in (select my_household_ids())))
  with check (card_id in (select id from cards where household_id in (select my_household_ids())));

create policy "member crud loans" on loans
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud loan_payments" on loan_payments
  for all using (loan_id in (select id from loans where household_id in (select my_household_ids())))
  with check (loan_id in (select id from loans where household_id in (select my_household_ids())));

create policy "member crud savings_goals" on savings_goals
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud savings_contributions" on savings_contributions
  for all using (goal_id in (select id from savings_goals where household_id in (select my_household_ids())))
  with check (goal_id in (select id from savings_goals where household_id in (select my_household_ids())));

create policy "member crud home_projects" on home_projects
  for all using (household_id in (select my_household_ids()))
  with check (household_id in (select my_household_ids()));

create policy "member crud project_history" on project_history
  for all using (project_id in (select id from home_projects where household_id in (select my_household_ids())))
  with check (project_id in (select id from home_projects where household_id in (select my_household_ids())));

create policy "member crud attachments" on attachments
  for all using (true) with check (true); -- refinar por entity_type en fase 2

create policy "member reads audit_log" on audit_log
  for select using (household_id in (select my_household_ids()));
create policy "system inserts audit_log" on audit_log
  for insert with check (household_id in (select my_household_ids()));

-- ========================================================================
-- REALTIME — habilitar broadcast de cambios para las tablas clave
-- ========================================================================
alter publication supabase_realtime add table expenses;
alter publication supabase_realtime add table expense_splits;
alter publication supabase_realtime add table service_payments;
alter publication supabase_realtime add table card_installments;
alter publication supabase_realtime add table loan_payments;
alter publication supabase_realtime add table savings_contributions;
alter publication supabase_realtime add table home_projects;
