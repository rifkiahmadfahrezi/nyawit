"use client";

import { type DayStatus, type HabitLog, addDays, dayStatus, habitStart, isoWeekday } from "@nyawit/core";
import { useEffect, useMemo, useRef } from "react";
import { Icon } from "@/components/icon";
import { formatDate } from "@/lib/format";
import type { HabitRow } from "@/lib/load";
import { cn } from "@/lib/utils";

const LABELS: Record<Exclude<DayStatus, "none">, string> = {
  done: "Selesai", partial: "Sebagian", freeze: "Hari Bebas", missed: "Bolong", slip: "Kejadian", clean: "Bersih",
};

// Bentuk isinya juga beda, supaya status tidak hanya dibedakan dengan warna.
const STYLES: Record<DayStatus, string> = {
  done: "bg-[#3E7A4C] dark:bg-[#4C9A5E]",
  partial: "bg-linear-to-t from-partial from-50% to-track to-50%",
  freeze: "bg-freeze text-freeze-text",
  missed: "border-[1.5px] border-muted-ring/50 bg-transparent",
  slip: "bg-destructive text-card",
  clean: "bg-partial",
  none: "bg-track/50",
};

function Cell({ status, title }: { status: DayStatus; title?: string }) {
  return (
    <span title={title} className={cn("flex size-3.5 items-center justify-center rounded-[4px]", STYLES[status])}>
      {status === "freeze" && <Icon name="snow" className="size-2.5" strokeWidth={3} />}
      {status === "slip" && <Icon name="close" className="size-2.5" strokeWidth={3} />}
    </span>
  );
}

/** Riwayat setahun, satu kolom per minggu. */
export function Heatmap({ habit, logs, today, timeZone }: { habit: HabitRow; logs: HabitLog[]; today: string; timeZone: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ left: scroller.current.scrollWidth });
  }, []);

  const { weeks, counts } = useMemo(() => {
    const own = new Map(logs.filter((l) => l.habit_id === habit.id).map((l) => [l.date, l]));
    const range = { start: habitStart(habit, logs, timeZone), today };
    const monday = addDays(today, 1 - isoWeekday(today) - 52 * 7);
    const counts: Partial<Record<DayStatus, number>> = {};
    const weeks = Array.from({ length: 53 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => {
        const date = addDays(monday, week * 7 + day);
        const status = dayStatus(habit, own.get(date), date, range);
        counts[status] = (counts[status] ?? 0) + 1;
        return { date, status };
      }),
    );
    return { weeks, counts };
  }, [habit, logs, today, timeZone]);

  const legend = (habit.polarity === "avoid" ? ["clean", "slip"] : ["done", "partial", "freeze", "missed"]) as (keyof typeof LABELS)[];
  const summary = legend.map((s) => `${LABELS[s]} ${counts[s] ?? 0} hari`).join(", ");
  return (
    <div>
      <div ref={scroller} tabIndex={0} role="img" aria-label={`Riwayat setahun terakhir. ${summary}.`} className="overflow-x-auto pb-2">
        <div className="flex w-max gap-[3px]">
          {weeks.map((week, i) => {
            const first = week[0]!.date;
            const month = first.slice(0, 7);
            const newMonth = i === 0 ? weeks[2]![0]!.date.startsWith(month) : weeks[i - 1]![0]!.date.slice(0, 7) !== month;
            return (
              <div key={first} className="flex w-3.5 flex-col gap-[3px]">
                <span className="h-4 text-[11px] leading-4 font-normal whitespace-nowrap text-muted-foreground">{newMonth && formatDate(first, { month: "short" })}</span>
                {week.map(({ date, status }) =>
                  date > today ? (
                    <span key={date} className="size-3.5" />
                  ) : (
                    <Cell
                      key={date}
                      status={status}
                      title={`${formatDate(date, { day: "numeric", month: "long", year: "numeric" })}${status === "none" ? "" : `: ${LABELS[status]}`}`}
                    />
                  ),
                )}
              </div>
            );
          })}
        </div>
      </div>
      <ul aria-hidden className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
        {legend.map((status) => (
          <li key={status} className="flex items-center gap-1.5 text-xs font-normal text-muted-foreground">
            <Cell status={status} />
            {LABELS[status]}
          </li>
        ))}
      </ul>
    </div>
  );
}
