"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import { NAV_ITEMS, SETTINGS_ITEM } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:w-60 md:flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shrink-0">
      <div className="flex items-center gap-2 px-5 h-14 border-b border-sidebar-border">
        <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
          <Home className="h-3.5 w-3.5 text-primary-foreground" />
        </div>
        <span className="text-sm font-medium">FinHogar</span>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.title}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-3 border-t border-sidebar-border">
        <Link
          href={SETTINGS_ITEM.href}
          className={cn(
            "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors",
            pathname.startsWith(SETTINGS_ITEM.href)
              ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
              : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
          )}
        >
          <SETTINGS_ITEM.icon className="h-4 w-4 shrink-0" />
          {SETTINGS_ITEM.title}
        </Link>
      </div>
    </aside>
  );
}
