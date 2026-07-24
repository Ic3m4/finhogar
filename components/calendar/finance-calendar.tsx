"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  color: string;
}

export function FinanceCalendar({ events }: { events: CalendarEvent[] }) {
  return (
    <div className="finance-calendar rounded-xl border border-border bg-card p-3 md:p-4 [&_.fc]:text-sm [&_.fc-toolbar-title]:text-base [&_.fc-toolbar-title]:font-medium [&_.fc-button]:bg-secondary! [&_.fc-button]:border-border! [&_.fc-button]:text-foreground! [&_.fc-button]:shadow-none! [&_.fc-daygrid-day-number]:text-muted-foreground [&_.fc-col-header-cell-cushion]:text-muted-foreground [&_.fc-col-header-cell-cushion]:font-normal [&_.fc-theme-standard_td]:border-border! [&_.fc-theme-standard_th]:border-border! [&_.fc-scrollgrid]:border-border!">
      <FullCalendar
        plugins={[dayGridPlugin, listPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locale="es"
        height="auto"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,listMonth",
        }}
        buttonText={{ today: "Hoy", month: "Mes", list: "Lista" }}
        events={events.map((e) => ({
          id: e.id,
          title: e.title,
          date: e.date,
          backgroundColor: e.color,
          borderColor: e.color,
        }))}
      />
    </div>
  );
}
