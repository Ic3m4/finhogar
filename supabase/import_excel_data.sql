-- FinHogar — Import de datos reales desde "Cuotas_a_pagar.xlsx"
-- ------------------------------------------------------------------------
-- ANTES DE CORRER ESTO: reemplazá 'TU_EMAIL_AQUI' por el email con el que
-- entrás a la app (el mismo que usaste para registrarte / loguearte con
-- Google). Después pegá todo este archivo en el SQL Editor de Supabase y
-- ejecutalo una sola vez.
--
-- Qué hace:
--   1. Busca tu usuario y tu hogar.
--   2. Crea (si no existen) las categorías "Casa", "Auto" y "Extras".
--   3. Carga los gastos de Enero a Junio 2026 que estaban en el Excel,
--      ya separados en Fijo/Variable:
--        - Casa (Aysa, Metrogas, Arba Casa, Municipal, Edesur, Movistar,
--          Plan de Pagos Municipal, Netflix)                -> FIJO
--        - Auto: Seguro, Patente, Deuda Patente              -> FIJO
--        - Auto: Combustible                                 -> VARIABLE
--        - Extraordinarios (Tatoo, mecánico, norauto,
--          supermercado, TTO pulido auto, VISA)               -> VARIABLE
--
-- Nota: los 6 gastos "extraordinarios" no tenían una fecha exacta en el
-- Excel (solo se sabía que eran de mayo/junio), así que quedaron cargados
-- con fecha 15/06/2026 — después de importar, podés editar la fecha real
-- de cada uno desde la sección Gastos de la app si querés más precisión.
-- ------------------------------------------------------------------------

do $$
declare
  v_user_id uuid;
  v_household_id uuid;
  v_cat_casa uuid;
  v_cat_auto uuid;
  v_cat_extras uuid;
begin
  select id into v_user_id from auth.users where email = 'TU_EMAIL_AQUI';
  if v_user_id is null then
    raise exception 'No se encontró un usuario con ese email. Reemplazá TU_EMAIL_AQUI por tu email real.';
  end if;

  select household_id into v_household_id from household_members where user_id = v_user_id limit 1;
  if v_household_id is null then
    raise exception 'Ese usuario todavía no pertenece a ningún hogar.';
  end if;

  select id into v_cat_casa from categories where household_id = v_household_id and name = 'Casa';
  if v_cat_casa is null then
    insert into categories (household_id, name, icon, type, default_split_percentage)
    values (v_household_id, 'Casa', 'home', 'service', 50)
    returning id into v_cat_casa;
  end if;

  select id into v_cat_auto from categories where household_id = v_household_id and name = 'Auto';
  if v_cat_auto is null then
    insert into categories (household_id, name, icon, type, default_split_percentage)
    values (v_household_id, 'Auto', 'car', 'service', 50)
    returning id into v_cat_auto;
  end if;

  select id into v_cat_extras from categories where household_id = v_household_id and name = 'Extras';
  if v_cat_extras is null then
    insert into categories (household_id, name, icon, type, default_split_percentage)
    values (v_household_id, 'Extras', 'shopping-cart', 'extra', 50)
    returning id into v_cat_extras;
  end if;

  -- CASA (servicios fijos) ---------------------------------------------
  insert into expenses (household_id, category_id, concept, amount, currency, expense_date, status, is_fixed) values
    (v_household_id, v_cat_casa, 'Aysa', 230000.00, 'ARS', '2026-01-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Aysa', 31179.53, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Aysa', 16998.43, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Aysa', 17355.00, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Aysa', 34897.91, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Aysa', 18068.37, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Metrogas', 22849.00, 'ARS', '2026-01-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Metrogas', 22849.00, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Metrogas', 20695.00, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Metrogas', 24759.00, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Metrogas', 24759.00, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Metrogas', 42472.52, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Arba Casa', 37000.00, 'ARS', '2026-01-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Arba Casa', 40000.00, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Arba Casa', 2795.81, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Arba Casa', 2795.81, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Arba Casa', 2795.81, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Arba Casa', 2795.81, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Municipal', 18751.54, 'ARS', '2026-01-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Municipal', 18751.00, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Municipal', 18751.54, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Municipal', 21191.65, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Municipal', 21191.65, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Municipal', 21191.65, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Edesur', 102127.78, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Edesur', 30886.45, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Edesur', 45553.96, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Edesur', 45553.96, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Edesur', 31755.37, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Movistar', 72000.00, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Movistar', 47000.00, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Movistar', 47000.00, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Movistar', 47000.00, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Plan de Pagos Municipal', 96379.32, 'ARS', '2026-01-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Plan de Pagos Municipal', 94284.12, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Plan de Pagos Municipal', 92188.92, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Plan de Pagos Municipal', 90093.71, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Plan de Pagos Municipal', 87998.51, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Plan de Pagos Municipal', 85903.31, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Netflix', 13588.49, 'ARS', '2026-01-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Netflix', 13588.49, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Netflix', 13588.49, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Netflix', 13588.49, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Netflix', 13588.49, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_casa, 'Netflix', 13588.49, 'ARS', '2026-06-01', 'pagado', true);

  -- AUTO (Seguro, Patente y Deuda Patente = fijo; Combustible = variable) --
  insert into expenses (household_id, category_id, concept, amount, currency, expense_date, status, is_fixed) values
    (v_household_id, v_cat_auto, 'Seguro', 153239.00, 'ARS', '2026-01-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Seguro', 153239.00, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Seguro', 153239.00, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Seguro', 153239.00, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Seguro', 153239.00, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Seguro', 153239.00, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Patente', 30328.70, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Patente', 31126.90, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Patente', 35000.00, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Patente', 32864.00, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Deuda Patente', 178159.40, 'ARS', '2026-02-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Deuda Patente', 178159.40, 'ARS', '2026-03-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Deuda Patente', 178159.40, 'ARS', '2026-04-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Deuda Patente', 178159.40, 'ARS', '2026-05-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Deuda Patente', 178159.40, 'ARS', '2026-06-01', 'pagado', true),
    (v_household_id, v_cat_auto, 'Combustible', 76800.00, 'ARS', '2026-02-01', 'pagado', false),
    (v_household_id, v_cat_auto, 'Combustible', 90000.00, 'ARS', '2026-04-01', 'pagado', false),
    (v_household_id, v_cat_auto, 'Combustible', 90000.00, 'ARS', '2026-05-01', 'pagado', false),
    (v_household_id, v_cat_auto, 'Combustible', 110000.00, 'ARS', '2026-06-01', 'pagado', false);

  -- GASTOS EXTRAORDINARIOS (variables, sin fecha exacta -> se les puso mediados de junio) --
  insert into expenses (household_id, category_id, concept, amount, currency, expense_date, status, is_fixed) values
    (v_household_id, v_cat_extras, 'Tatoo', 240000.00, 'ARS', '2026-06-15', 'pagado', false),
    (v_household_id, v_cat_extras, 'mecanico', 160000.00, 'ARS', '2026-06-15', 'pagado', false),
    (v_household_id, v_cat_extras, 'norauto', 215000.00, 'ARS', '2026-06-15', 'pagado', false),
    (v_household_id, v_cat_extras, 'supermercado', 186000.00, 'ARS', '2026-06-15', 'pagado', false),
    (v_household_id, v_cat_extras, 'TTO pulido auto', 790000.00, 'ARS', '2026-06-15', 'pagado', false),
    (v_household_id, v_cat_extras, 'VISA', 185.00, 'ARS', '2026-06-15', 'pagado', false);

  raise notice 'Importación completa para el hogar %', v_household_id;
end $$;
