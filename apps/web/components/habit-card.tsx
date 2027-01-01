"use client";

import { isReached } from "@nyawit/core";
import { type HabitRow, findLog } from "@nyawit/data";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AmountDialog } from "@/components/dialogs";
import { useData } from "@/components/data";
import { HabitIcon, Icon } from "@/components/icon";
import { Bar } from "@/components/ui-bits";
import { cn } from "@/lib/utils";

/** Waktu timer berjalan, `menit:detik`. */
export function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = Math.max(0, Math.floor((now - since) / 1000));
  return <>{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</>;
}

export function HabitCard({ habit }: { habit: HabitRow }) {
  const { logs, today, send, timer, startTimer, stopTimer } = useData();
  const [editing, setEditing] = useState(false);
  const log = findLog(logs, habit.id, today);
  const value = log?.value ?? 0;
  const target = habit.target_value ?? 1;
  const done = isReached(habit, log);
  const frozen = log?.status === "freeze";
  const running = timer?.habitId === habit.id;
  const measured = habit.type !== "boolean";
  const set = (next: number) => send({ kind: "set", habit_id: habit.id, date: today, value: next });

  return (
    <li
      data-tone={habit.color ?? "hijau"}
      className={cn("flex min-h-17 items-center gap-3 rounded-card border bg-card py-2.5 pr-2 pl-3", done && "border-tint-border bg-tint")}
    >
      <Link href={`/habit/${habit.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-button">
        <HabitIcon habit={habit} />
        <span className="min-w-0 flex-1">
          <span className="block leading-5 font-bold break-words">{habit.name}</span>
          <span className="block text-[13px] leading-[18px] font-normal text-muted-foreground tabular-nums">
            {running ? (
              <>
                Timer jalan, <Elapsed since={timer.startedAt} />
              </>
            ) : frozen ? (
              "Hari Bebas, istirahat dulu"
            ) : measured ? (
              `${value} / ${target} ${habit.unit ?? ""}`
            ) : done ? (
              "Selesai"
            ) : (
              "Belum selesai"
            )}
          </span>
          {measured && !frozen && (
            <span className="mt-1 block">
              <Bar ratio={value / target} className="bg-tone" />
            </span>
          )}
        </span>
      </Link>

      {frozen ? (
        <span className="flex size-11 items-center justify-center rounded-full bg-freeze text-freeze-text">
          <Icon name="snow" />
        </span>
      ) : running ? (
        <button type="button" aria-label={`Hentikan timer ${habit.name}`} onClick={stopTimer} className="flex size-11 items-center justify-center rounded-full bg-tone-bg text-tone">
          <Icon name="stop" className="size-5" />
        </button>
      ) : done ? (
        <button
          type="button"
          aria-label={measured ? `Ubah jumlah ${habit.name}` : `Batalkan selesai ${habit.name}`}
          onClick={() => (measured ? setEditing(true) : set(0))}
          className="flex size-11 items-center justify-center rounded-full"
        >
          <span className="flex size-7.5 items-center justify-center rounded-full bg-[#3E7A4C] text-white">
            <Icon name="check" className="size-[18px]" strokeWidth={2.6} />
          </span>
        </button>
      ) : habit.type === "count" ? (
        <button
          type="button"
          aria-label={`Tambah satu ${habit.name}`}
          onClick={() => send({ kind: "add", habit_id: habit.id, date: today, delta: 1 })}
          className="h-11 min-w-14 rounded-full bg-tone-bg px-3.5 font-extrabold text-tone"
        >
          +1
        </button>
      ) : habit.type === "duration" ? (
        <button type="button" aria-label={`Mulai timer ${habit.name}`} onClick={() => startTimer(habit.id)} className="flex size-11 items-center justify-center rounded-full bg-tone-bg text-tone">
          <Icon name="play" className="size-5" />
        </button>
      ) : (
        <button type="button" aria-label={`Tandai selesai ${habit.name}`} onClick={() => set(1)} className="flex size-11 items-center justify-center rounded-full">
          <span className="size-7.5 rounded-full border-2 border-muted-ring" />
        </button>
      )}
      {editing && <AmountDialog habit={habit} onClose={() => setEditing(false)} />}
    </li>
  );
}
