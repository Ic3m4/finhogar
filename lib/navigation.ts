import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  TrendingUp,
  Receipt,
  Zap,
  CreditCard,
  Landmark,
  PiggyBank,
  Target,
  Hammer,
  Calendar,
  BarChart3,
  Settings,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Ingresos", href: "/ingresos", icon: TrendingUp },
  { title: "Gastos mensuales", href: "/gastos", icon: Receipt },
  { title: "Servicios", href: "/servicios", icon: Zap },
  { title: "Tarjetas", href: "/tarjetas", icon: CreditCard },
  { title: "Préstamos", href: "/prestamos", icon: Landmark },
  { title: "Ahorros", href: "/ahorros", icon: PiggyBank },
  { title: "Objetivos", href: "/objetivos", icon: Target },
  { title: "Refacciones", href: "/refacciones", icon: Hammer },
  { title: "Calendario", href: "/calendario", icon: Calendar },
  { title: "Reportes", href: "/reportes", icon: BarChart3 },
];

export const SETTINGS_ITEM: NavItem = {
  title: "Configuración",
  href: "/configuracion",
  icon: Settings,
};
