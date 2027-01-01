import { type Habit, type HabitLog, isReached } from "./habit.ts";

/** Total hari aktif minimal untuk tahap 1 sampai 7. */
export const STAGE_THRESHOLDS = [0, 3, 10, 25, 50, 100, 200] as const;

/** Hari aktif: minimal satu habit `build` mencapai target pada tanggal itu. Sertakan habit yang diarsipkan. */
export function countActiveDays(habits: Habit[], logs: HabitLog[]): number {
  const build = new Map(habits.filter((h) => h.polarity === "build").map((h) => [h.id, h]));
  const dates = new Set<string>();
  for (const log of logs) {
    const habit = build.get(log.habit_id);
    if (habit && isReached(habit, log)) dates.add(log.date);
  }
  return dates.size;
}

/** Tahap pohon 1 sampai 7 dan sisa hari aktif ke tahap berikutnya (`null` di tahap 7). */
export function treeStage(activeDays: number): { stage: number; daysToNext: number | null } {
  const stage = STAGE_THRESHOLDS.filter((min) => activeDays >= min).length;
  const next = STAGE_THRESHOLDS[stage];
  return { stage, daysToNext: next === undefined ? null : next - activeDays };
}

/** Nama tahap 1 sampai 7. */
export const STAGE_NAMES = ["Bibit", "Kecambah", "Pohon muda", "Pohon berbuah", "Pohon rimbun", "Sawit dewasa", "Sawit besar"] as const;
