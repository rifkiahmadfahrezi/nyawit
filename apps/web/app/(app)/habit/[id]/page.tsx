"use client";

import { MAX_TOKENS, buildStreak, canFreeze, cleanDays, consistency, isReached, isScheduled } from "@nyawit/core";
import { findLog, formatDate, scheduleText } from "@nyawit/data";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useData } from "@/components/data";
import { AmountDialog, FreezeDialog, NoteDialog } from "@/components/dialogs";
import { Elapsed } from "@/components/habit-card";
import { HabitMissing } from "@/components/habit-missing";
import { Heatmap } from "@/components/heatmap";
import { HabitIcon, Icon } from "@/components/icon";
import { BackHeader, Bar, Card } from "@/components/ui-bits";
import { Button, buttonVariants } from "@/components/ui/button";

export default function DetailHabit() {
  const { id } = useParams<{ id: string }>();
  const { habits, logs, today, profile, send, timer, startTimer, stopTimer } = useData();
  const [dialog, setDialog] = useState<"jumlah" | "catatan" | "bebas" | null>(null);
  const habit = habits.find((h) => h.id === id);
  if (!habit) return <HabitMissing />;

  const own = logs.filter((l) => l.habit_id === id);
  const log = findLog(own, id, today);
  const value = log?.value ?? 0;
  const unit = habit.unit ?? (habit.polarity === "avoid" ? "kali" : "");
  const avoid = habit.polarity === "avoid";
  const frozen = log?.status === "freeze";
  const running = timer?.habitId === id;
  const { streak, best, tokens } = buildStreak(habit, own, today);
  const clean = cleanDays(habit, own, today);
  const percent = consistency([habit], own, today, profile.timezone);
  const freezable = !habit.archived_at && canFreeze(habit, own, today);
  const freezeReason = !tokens
    ? "Streak 7 hari dapat 1 Hari Bebas."
    : frozen
      ? "Sudah dipakai untuk hari ini."
      : isReached(habit, log)
        ? "Hari ini sudah tercapai, simpan saja."
        : !isScheduled(habit, today)
          ? "Hari ini memang nggak ada jadwal."
          : null;
  const add = (delta: number) => send({ kind: "add", habit_id: id, date: today, delta });
  const recent = own.filter((l) => l.value > 0 || l.note || l.status === "freeze").sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 7);
  const close = () => setDialog(null);

  return (
    <div data-tone={habit.color ?? "hijau"} className="flex flex-col gap-4">
      <BackHeader
        href="/habit"
        action={
          <Link href={`/habit/${id}/edit`} aria-label="Edit habit" className={buttonVariants({ variant: "ghost", size: "icon" })}>
            <Icon name="pencil" className="size-[22px]" />
          </Link>
        }
      >
        <HabitIcon habit={habit} className="size-9 rounded-[11px]" />
        <span className="min-w-0">
          {habit.name}
          <span className="block text-[13px] leading-[18px] font-normal text-muted-foreground">{habit.archived_at ? "Diarsipkan" : scheduleText(habit)}</span>
        </span>
      </BackHeader>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex items-center gap-3.5">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-amber-tint text-amber-text">
            <Icon name={avoid ? "leaf" : "flame"} className="size-7" />
          </span>
          <p className="min-w-0 flex-1 text-[13px] leading-[18px] font-normal text-muted-foreground">
            <span className="block text-[40px] leading-11 font-extrabold text-foreground tabular-nums">{avoid ? (clean ?? 0) : streak}</span>
            {avoid ? "hari bersih" : "hari beruntun"}
            {!avoid && <span className="block font-semibold text-amber-text">Terbaik: {best} hari</span>}
          </p>
          {!avoid && (
            <div className="flex max-w-36 flex-col items-center gap-1.5 text-center text-xs leading-4 text-muted-foreground">
              <div className="flex gap-1.5">
                {Array.from({ length: MAX_TOKENS }, (_, i) =>
                  i < tokens ? (
                    <button
                      key={i}
                      type="button"
                      aria-label="Pakai Hari Bebas"
                      disabled={!freezable}
                      onClick={() => setDialog("bebas")}
                      className="flex size-11 items-center justify-center rounded-full bg-freeze text-freeze-text disabled:opacity-60"
                    >
                      <Icon name="snow" />
                    </button>
                  ) : (
                    <span key={i} role="img" aria-label="Hari Bebas belum didapat" className="flex size-11 items-center justify-center rounded-full border-2 border-dashed border-muted-ring text-muted-foreground">
                      <Icon name="snow" className="size-5" />
                    </span>
                  ),
                )}
              </div>
              <span className="font-semibold">
                Hari Bebas {tokens}/{MAX_TOKENS}
              </span>
              {freezeReason && <span className="font-normal">{freezeReason}</span>}
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-center gap-3">
          <div>
            <h2 className="font-bold">Hari ini</h2>
            <p className="text-[13px] leading-[18px] font-normal text-muted-foreground tabular-nums">
              {frozen
                ? "Lagi Hari Bebas. Kalau berubah pikiran, tokennya balik lagi."
                : avoid
                  ? value
                    ? `Kejadian ${value} kali.`
                    : "Masih bersih."
                  : habit.type === "boolean"
                    ? value
                      ? "Selesai."
                      : "Belum selesai."
                    : `${value} dari ${habit.target_value} ${unit}.${value < habit.target_value! ? ` Sisa ${habit.target_value! - value} ${unit}.` : " Target tercapai."}`}
            </p>
          </div>
          {habit.type !== "boolean" && !frozen && <Bar ratio={value / habit.target_value!} track="h-2" className="bg-tone" />}
          <div className="flex flex-wrap gap-2">
            {frozen ? (
              <Button size="sm" variant="outline" onClick={() => send({ kind: "set", habit_id: id, date: today, value })}>
                Batalkan Hari Bebas
              </Button>
            ) : avoid ? (
              <>
                <Button size="sm" variant="outline" onClick={() => add(1)}>
                  Kejadian lagi
                </Button>
                {value > 0 && (
                  <Button size="sm" variant="ghost" onClick={() => add(-1)}>
                    Salah catat, kurangi 1
                  </Button>
                )}
              </>
            ) : habit.type === "boolean" ? (
              <Button size="sm" variant={value ? "outline" : "default"} onClick={() => send({ kind: "set", habit_id: id, date: today, value: value ? 0 : 1 })}>
                {value ? "Batalkan selesai" : "Tandai selesai"}
              </Button>
            ) : (
              <>
                {habit.type === "duration" ? (
                  <Button size="sm" className="bg-tone-bg text-tone hover:bg-tone-bg/80" onClick={() => (running ? stopTimer() : startTimer(id))}>
                    <Icon name={running ? "stop" : "play"} />
                    {running ? (
                      <span className="tabular-nums">
                        Stop <Elapsed since={timer.startedAt} />
                      </span>
                    ) : (
                      "Mulai Timer"
                    )}
                  </Button>
                ) : (
                  <Button size="sm" className="bg-tone-bg text-tone hover:bg-tone-bg/80" onClick={() => add(1)}>
                    +1 {unit}
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => setDialog("jumlah")}>
                  Ubah jumlah
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-bold">Setahun terakhir</h2>
        <Heatmap habit={habit} logs={own} today={today} timeZone={profile.timezone} />
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:gap-4">
        <Stat value={String(avoid ? own.reduce((sum, l) => sum + l.value, 0) : own.filter((l) => isReached(habit, l)).length)} label={avoid ? "total kejadian" : "total hari tercapai"} />
        {avoid ? (
          <Stat value={String(own.filter((l) => l.value > 0).length)} label="hari dengan kejadian" />
        ) : (
          <Stat value={percent === null ? "–" : `${percent}%`} label="konsistensi 30 hari" />
        )}
      </div>

      <Card className="pb-2">
        <h2 className="mb-1 font-bold">Catatan terbaru</h2>
        {recent.length ? (
          <ul className="divide-y">
            {recent.map((l) => (
              <li key={l.date} className="flex min-h-14 items-center gap-3 py-2">
                <span className="w-14 shrink-0 text-sm font-bold tabular-nums">{formatDate(l.date, { day: "numeric", month: "short" })}</span>
                <span className="min-w-0 flex-1">
                  <span className="block leading-5 font-semibold">
                    {l.status === "freeze" ? "Istirahat" : habit.type === "boolean" && !avoid ? (l.value ? "Selesai" : "Belum selesai") : `${l.value} ${unit}`}
                  </span>
                  <span className="block text-[13px] leading-[18px] font-normal break-words text-muted-foreground">
                    {l.note ?? (l.status === "freeze" ? "Streak dilindungi" : !avoid && !isReached(habit, l) ? "Belum sampai target" : null)}
                  </span>
                </span>
                {l.status === "freeze" && (
                  <span className="flex h-7 items-center gap-1 rounded-full bg-freeze px-2.5 text-xs font-bold text-freeze-text">
                    <Icon name="snow" className="size-3.5" />
                    Hari Bebas
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-3 text-muted-foreground">Masih kosong. Nanti juga keisi.</p>
        )}
      </Card>
      <Button variant="outline" onClick={() => setDialog("catatan")}>
        <Icon name={log?.note ? "pencil" : "plus"} />
        {log?.note ? "Ubah catatan hari ini" : "Tambah catatan hari ini"}
      </Button>

      {dialog === "jumlah" && <AmountDialog habit={habit} onClose={close} />}
      {dialog === "catatan" && <NoteDialog habit={habit} onClose={close} />}
      {dialog === "bebas" && <FreezeDialog habit={habit} tokens={tokens} onClose={close} />}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card className="py-3.5">
      <p className="text-2xl leading-7.5 font-extrabold tabular-nums">{value}</p>
      <p className="text-[13px] leading-[18px] font-normal text-muted-foreground">{label}</p>
    </Card>
  );
}
