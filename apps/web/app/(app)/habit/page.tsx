"use client";

import { buildStreak, cleanDays } from "@nyawit/core";
import Link from "next/link";
import { useState } from "react";
import { useData } from "@/components/data";
import { HabitIcon, Icon } from "@/components/icon";
import { StreakBadge } from "@/components/ui-bits";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { scheduleText } from "@/lib/format";
import type { HabitRow } from "@/lib/load";
import { cn } from "@/lib/utils";

export default function SemuaHabit() {
  const { habits, logs, today, reorder, saveHabit, toast } = useData();
  const [query, setQuery] = useState("");
  const [sorting, setSorting] = useState(false);
  const shown = habits.filter((h) => h.name.toLowerCase().includes(query.trim().toLowerCase()));
  const build = shown.filter((h) => h.polarity === "build" && !h.archived_at);
  const avoid = shown.filter((h) => h.polarity === "avoid" && !h.archived_at);
  const archived = shown.filter((h) => h.archived_at);
  const activeCount = habits.filter((h) => !h.archived_at).length;

  function move(index: number, step: number) {
    const ids = build.map((h) => h.id);
    [ids[index], ids[index + step]] = [ids[index + step]!, ids[index]!];
    void reorder(ids);
  }

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] leading-[34px] font-extrabold">Semua Habit</h1>
        <span className="text-[13px] font-normal text-muted-foreground">{activeCount} aktif</span>
      </header>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input type="search" aria-label="Cari habit" placeholder="Cari habit" value={query} disabled={sorting} onChange={(event) => setQuery(event.target.value)} />
        <div className="flex gap-2">
          <Button
            variant="outline"
            aria-pressed={sorting}
            className="flex-1"
            onClick={() => {
              setQuery("");
              setSorting(!sorting);
            }}
          >
            {sorting ? "Selesai" : "Atur urutan"}
          </Button>
          <Link href="/habit/baru" className={cn(buttonVariants(), "flex-1")}>
            <Icon name="plus" />
            Tambah
          </Link>
        </div>
      </div>

      {build.length > 0 && (
        <ul className={cn("grid gap-2", !sorting && "lg:grid-cols-2")}>
          {build.map((habit, i) => (
            <Row key={habit.id} habit={habit} detail={scheduleText(habit)}>
              {sorting ? (
                <>
                  <Button variant="ghost" size="icon" aria-label={`Naikkan ${habit.name}`} disabled={i === 0} onClick={() => move(i, -1)}>
                    <Icon name="up" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Turunkan ${habit.name}`} disabled={i === build.length - 1} onClick={() => move(i, 1)}>
                    <Icon name="down" />
                  </Button>
                </>
              ) : (
                <StreakBadge streak={buildStreak(habit, logs, today).streak} />
              )}
            </Row>
          ))}
        </ul>
      )}
      {!shown.length && <p className="py-8 text-center text-muted-foreground">{query ? "Nggak ketemu. Coba kata lain." : "Belum ada habit di sini."}</p>}

      {avoid.length > 0 && (
        <section>
          <h2 className="mb-2 font-bold">Yang lagi dikurangi</h2>
          <ul className="grid gap-2 lg:grid-cols-2">
            {avoid.map((habit) => {
              const clean = cleanDays(habit, logs, today);
              return <Row key={habit.id} habit={habit} detail={clean === null ? "Belum pernah kejadian" : clean ? `${clean} hari bersih` : "Kejadian hari ini"} />;
            })}
          </ul>
        </section>
      )}

      {archived.length > 0 && (
        <details className="group rounded-card border border-dashed">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 font-semibold">
            <Icon name="archive" className="size-5 text-muted-foreground" />
            <span className="flex-1">Habit Diarsipkan</span>
            <span className="rounded-full bg-track px-2.5 text-[13px] text-muted-foreground tabular-nums">{archived.length}</span>
            <Icon name="down" className="size-5 text-muted-foreground group-open:rotate-180" />
          </summary>
          <ul className="grid gap-2 p-2 pt-0">
            {archived.map((habit) => (
              <Row key={habit.id} habit={habit} detail="Riwayatnya tetap ada">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`Aktifkan lagi ${habit.name}`}
                  onClick={async () => toast((await saveHabit(habit.id, { archived_at: null })) ?? `${habit.name} aktif lagi.`)}
                >
                  Aktifkan
                </Button>
              </Row>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Row({ habit, detail, children }: { habit: HabitRow; detail: string; children?: React.ReactNode }) {
  return (
    <li className="flex min-h-17 items-center gap-2 rounded-card border bg-card px-3 py-2.5">
      <Link href={`/habit/${habit.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-button">
        <HabitIcon habit={habit} />
        <span className="min-w-0">
          <span className="block leading-5 font-bold break-words">{habit.name}</span>
          <span className="block text-[13px] leading-[18px] font-normal text-muted-foreground">{detail}</span>
        </span>
      </Link>
      {children}
    </li>
  );
}
