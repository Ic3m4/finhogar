-- FinHogar — 0005: vínculo directo entre gastos y servicios
-- Ejecutar en el SQL Editor de Supabase DESPUÉS de la 0001, 0002, 0003 y 0004.

alter table expenses
  add column if not exists service_id uuid references services(id) on delete set null;

create index if not exists idx_expenses_service on expenses(service_id);
