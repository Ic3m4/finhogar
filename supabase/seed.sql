-- Seed opcional — cargar DESPUÉS de que los dos usuarios ya se hayan registrado
-- (Auth > Users en el dashboard de Supabase, o desde /login en la app).
--
-- Reemplazá los dos emails de abajo por los reales antes de ejecutar este script
-- en el SQL Editor de Supabase.

do $$
declare
  v_household_id uuid;
  v_user_a uuid;
  v_user_b uuid;
  v_cat_casa uuid;
  v_cat_auto uuid;
  v_cat_tarjetas uuid;
  v_cat_extras uuid;
begin
  select id into v_user_a from auth.users where email = 'persona1@ejemplo.com';
  select id into v_user_b from auth.users where email = 'persona2@ejemplo.com';

  if v_user_a is null or v_user_b is null then
    raise notice 'Actualizá los emails en supabase/seed.sql antes de correr este script.';
    return;
  end if;

  insert into households (name, currency_default)
  values ('Casa', 'ARS')
  returning id into v_household_id;

  insert into household_members (household_id, user_id, role)
  values
    (v_household_id, v_user_a, 'administrador'),
    (v_household_id, v_user_b, 'pareja');

  -- Categorías con regla de reparto FIJA POR CATEGORÍA (elegido por el usuario)
  insert into categories (household_id, name, icon, type, default_split_user_id, default_split_percentage)
  values (v_household_id, 'Casa', 'home', 'service', null, 50)
  returning id into v_cat_casa;

  insert into categories (household_id, name, icon, type, default_split_user_id, default_split_percentage)
  values (v_household_id, 'Auto', 'car', 'service', v_user_a, 100)
  returning id into v_cat_auto;

  insert into categories (household_id, name, icon, type, default_split_user_id, default_split_percentage)
  values (v_household_id, 'Tarjetas', 'credit-card', 'expense', null, 50)
  returning id into v_cat_tarjetas;

  insert into categories (household_id, name, icon, type, default_split_user_id, default_split_percentage)
  values (v_household_id, 'Extras', 'shopping-cart', 'extra', null, 50)
  returning id into v_cat_extras;

  -- Servicios reales detectados en "Gastos Mensuales Fijos"
  insert into services (household_id, name, category_id, due_day) values
    (v_household_id, 'Aysa', v_cat_casa, 10),
    (v_household_id, 'Metrogas', v_cat_casa, 15),
    (v_household_id, 'Arba Casa', v_cat_casa, 5),
    (v_household_id, 'Municipal', v_cat_casa, 20),
    (v_household_id, 'Edesur', v_cat_casa, 25),
    (v_household_id, 'Movistar', v_cat_casa, 12),
    (v_household_id, 'Netflix', v_cat_casa, 8),
    (v_household_id, 'Seguro Auto', v_cat_auto, 1),
    (v_household_id, 'Patente', v_cat_auto, 15);

  -- Préstamo casa (USD 49.000, detectado en "Prestamo Casa")
  insert into loans (household_id, name, principal_amount, currency, term_months, start_date)
  values (v_household_id, 'Préstamo Casa', 49000, 'USD', 49, '2025-07-01');

  -- Refacciones reales detectadas en "ReFacciones Casa"
  insert into home_projects (household_id, name, budget, actual_cost, status, due_date) values
    (v_household_id, 'Pintado de Rejas Frente', 250000, 250000, 'finalizado', '2026-04-11'),
    (v_household_id, 'Resto', 100000, 100000, 'finalizado', '2026-05-08');

  raise notice 'Seed cargado para household %', v_household_id;
end $$;
