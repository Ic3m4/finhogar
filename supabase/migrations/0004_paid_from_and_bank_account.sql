-- FinHogar — 0004: cuenta de pago + cuenta bancaria de ahorro
-- Ejecutar en el SQL Editor de Supabase DESPUÉS de la 0001, 0002 y 0003.
--
-- IMPORTANTE: si todavía no corriste la 0003 (supabase/migrations/0003_incomes_and_service_amount.sql),
-- corré esa primero — sin ella la columna "default_amount" de servicios no existe
-- y da el error "Could not find the 'default_amount' column of 'services'".

-- ========================================================================
-- 1. DE QUÉ CUENTA SALIÓ EL PAGO (conjunta / individual)
-- ========================================================================
alter table expenses
  add column if not exists paid_from text check (paid_from in ('conjunta', 'individual'));

-- ========================================================================
-- 2. CUENTA BANCARIA DONDE ESTÁ EL AHORRO DE CADA OBJETIVO
-- ========================================================================
alter table savings_goals
  add column if not exists bank_account text;
