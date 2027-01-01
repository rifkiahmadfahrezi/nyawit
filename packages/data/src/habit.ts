import {
  type DayStatus,
  type HabitInput,
  type HabitLog,
  type LocalDate,
  buildStreak,
  canFreeze,
  cleanDays,
  consistency,
  isReached,
  isScheduled,
} from "@nyawit/core";
import type { AppData, HabitRow } from "./load.ts";
import { findLog } from "./tree.ts";

export const TYPE_OPTIONS = [["boolean", "Ya/tidak"], ["count", "Hitungan"], ["duration", "Durasi"]] as const;
export const FREQUENCY_OPTIONS = [["daily", "Harian"], ["custom", "Hari tertentu"]] as const;
export const TONE_NAMES = { hijau: "Hijau", biru: "Biru", kuning: "Kuning", merah: "Merah", ungu: "Ungu" } as const;

export const STATUS_NAMES: Record<Exclude<DayStatus, "none">, string> = {
  done: "Selesai", partial: "Sebagian", freeze: "Hari Bebas", missed: "Bolong", slip: "Kejadian", clean: "Bersih",
};
/** Status yang bisa muncul di kalender sebuah habit. */
export const legendFor = (habit: HabitRow) =>
  (habit.polarity === "avoid" ? ["clean", "slip"] : ["done", "partial", "freeze", "missed"]) as (keyof typeof STATUS_NAMES)[];

/** Isi form buat dan edit habit, sebelum divalidasi. */
export type HabitDraft = {
  name: string;
  icon: string;
  color: string;
  type: HabitRow["type"];
  target: number | undefined;
  unit: string;
  frequency: HabitRow["frequency"];
  days: number[];
};

export const habitDraft = (habit?: HabitRow, name = ""): HabitDraft => ({
  name: habit?.name ?? name,
  icon: habit?.icon ?? "leaf",
  color: habit?.color ?? "hijau",
  type: habit?.type ?? "boolean",
  target: habit?.target_value ?? undefined,
  unit: habit?.type === "count" ? (habit.unit ?? "") : "",
  frequency: habit?.frequency ?? "daily",
  days: habit?.frequency_days ?? [1, 2, 3, 4, 5],
});

export const draftInput = (draft: HabitDraft, polarity: HabitRow["polarity"] = "build"): HabitInput => ({
  name: draft.name.trim(),
  type: draft.type,
  polarity,
  target_value: draft.type === "boolean" ? null : (draft.target ?? null),
  unit: draft.type === "boolean" ? null : draft.type === "duration" ? "menit" : draft.unit.trim(),
  frequency: draft.frequency,
  frequency_days: draft.frequency === "custom" ? [...draft.days].sort() : null,
});

/** Isi layar Semua Habit. */
export function habitGroups(habits: HabitRow[], query = "") {
  const shown = habits.filter((h) => h.name.toLowerCase().includes(query.trim().toLowerCase()));
  return {
    build: shown.filter((h) => h.polarity === "build" && !h.archived_at),
    avoid: shown.filter((h) => h.polarity === "avoid" && !h.archived_at),
    archived: shown.filter((h) => h.archived_at),
    activeCount: habits.filter((h) => !h.archived_at).length,
  };
}

export function cleanText(habit: HabitRow, logs: HabitLog[], today: LocalDate): string {
  const clean = cleanDays(habit, logs, today);
  return clean === null ? "Belum pernah kejadian" : clean ? `${clean} hari bersih` : "Kejadian hari ini";
}

/** Angka dan kalimat di layar detail habit. */
export function habitDetail(habit: HabitRow, { logs, today, profile }: Pick<AppData, "logs" | "today" | "profile">) {
  const own = logs.filter((l) => l.habit_id === habit.id);
  const log = findLog(own, habit.id, today);
  const value = log?.value ?? 0;
  const target = habit.target_value ?? 1;
  const avoid = habit.polarity === "avoid";
  const unit = habit.unit ?? (avoid ? "kali" : "");
  const frozen = log?.status === "freeze";
  const { streak, best, tokens } = buildStreak(habit, own, today);
  const percent = consistency([habit], own, today, profile.timezone);

  const freezeReason = !tokens
    ? "Streak 7 hari dapat 1 Hari Bebas."
    : frozen
      ? "Sudah dipakai untuk hari ini."
      : isReached(habit, log)
        ? "Hari ini sudah tercapai, simpan saja."
        : !isScheduled(habit, today)
          ? "Hari ini memang nggak ada jadwal."
          : null;
  const todayText = frozen
    ? "Lagi Hari Bebas. Kalau berubah pikiran, tokennya balik lagi."
    : avoid
      ? value ? `Kejadian ${value} kali.` : "Masih bersih."
      : habit.type === "boolean"
        ? value ? "Selesai." : "Belum selesai."
        : `${value} dari ${target} ${unit}.${value < target ? ` Sisa ${target - value} ${unit}.` : " Target tercapai."}`;
  const stats = avoid
    ? [
        { value: String(own.reduce((sum, l) => sum + l.value, 0)), label: "total kejadian" },
        { value: String(own.filter((l) => l.value > 0).length), label: "hari dengan kejadian" },
      ]
    : [
        { value: String(own.filter((l) => isReached(habit, l)).length), label: "total hari tercapai" },
        { value: percent === null ? "–" : `${percent}%`, label: "konsistensi 30 hari" },
      ];
  const recent = own
    .filter((l) => l.value > 0 || l.note || l.status === "freeze")
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 7)
    .map((l) => ({
      date: l.date,
      freeze: l.status === "freeze",
      title: l.status === "freeze" ? "Istirahat" : habit.type === "boolean" && !avoid ? (l.value ? "Selesai" : "Belum selesai") : `${l.value} ${unit}`,
      detail: l.note ?? (l.status === "freeze" ? "Streak dilindungi" : !avoid && !isReached(habit, l) ? "Belum sampai target" : null),
    }));

  return {
    own, log, value, target, unit, avoid, frozen, streak, best, tokens, freezeReason, todayText, stats, recent,
    clean: cleanDays(habit, own, today) ?? 0,
    freezable: !habit.archived_at && canFreeze(habit, own, today),
  };
}
