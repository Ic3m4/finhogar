-- FinHogar — 0002: hogar colaborativo + clasificación fijo/variable
-- Ejecutar en el SQL Editor de Supabase DESPUÉS de la 0001.

-- ========================================================================
-- 1. CÓDIGO DE INVITACIÓN DEL HOGAR (para sumar a tu pareja)
-- ========================================================================
alter table households
  add column if not exists invite_code text;

-- Genera un código corto único para los hogares que ya existían antes de esta migración
update households
  set invite_code = upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6))
  where invite_code is null;

alter table households
  alter column invite_code set default upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)),
  add constraint households_invite_code_unique unique (invite_code);

-- Función para unirse a un hogar existente por código de invitación.
-- Es "security definer" para poder buscar el hogar por código sin necesitar
-- ya ser miembro (algo que las políticas de RLS normales no permiten).
create or replace function join_household_by_invite_code(p_code text, p_display_name text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_household_id uuid;
begin
  select id into v_household_id
  from households
  where invite_code = upper(trim(p_code));

  if v_household_id is null then
    raise exception 'Código de invitación inválido';
  end if;

  insert into household_members (household_id, user_id, role, display_name)
  values (v_household_id, auth.uid(), 'pareja', p_display_name)
  on conflict (household_id, user_id) do nothing;

  return v_household_id;
end;
$$;

grant execute on function join_household_by_invite_code(text, text) to authenticated;

-- ========================================================================
-- 2. GASTO FIJO vs VARIABLE
-- ========================================================================
alter table expenses
  add column if not exists is_fixed boolean not null default false;

create index if not exists idx_expenses_is_fixed on expenses(household_id, is_fixed);
