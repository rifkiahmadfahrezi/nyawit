import { type LocalDate, addDays, daysBetween } from "./date.ts";
import { type Habit, type HabitLog, isReached, isScheduled } from "./habit.ts";

const STREAK_PER_TOKEN = 7;
const MAX_TOKENS = 2;

/**
 * Streak dan sisa token Hari Bebas untuk habit `build`. Keduanya dihitung ulang dari
 * riwayat, jadi check-in yang telat masuk tidak bisa memberi token yang sama dua kali.
 */
export function buildStreak(habit: Habit, logs: HabitLog[], today: LocalDate): { streak: number; tokens: number } {
  const byDate = new Map(logs.filter((l) => l.habit_id === habit.id).map((l) => [l.date, l]));
  let streak = 0;
  let tokens = 0;
  if (habit.polarity !== "build" || !byDate.size) return { streak, tokens };

  const first = [...byDate.keys()].reduce((a, b) => (a < b ? a : b));
  for (let date = first; date <= today; date = addDays(date, 1)) {
    const log = byDate.get(date);
    if (log?.status === "freeze") {
      tokens = Math.max(0, tokens - 1);
    } else if (!isScheduled(habit, date)) {
      continue;
    } else if (isReached(habit, log)) {
      streak++;
      if (streak % STREAK_PER_TOKEN === 0) tokens = Math.min(MAX_TOKENS, tokens + 1);
    } else if (date !== today) {
      streak = 0;
    }
  }
  return { streak, tokens };
}

/** Hari Bebas hanya untuk hari ini, pada habit `build` yang terjadwal dan belum tercapai. */
export function canFreeze(habit: Habit, logs: HabitLog[], today: LocalDate): boolean {
  const log = logs.find((l) => l.habit_id === habit.id && l.date === today);
  return (
    isScheduled(habit, today) &&
    log?.status !== "freeze" &&
    !isReached(habit, log) &&
    buildStreak(habit, logs, today).tokens > 0
  );
}

/** Jumlah hari bersih habit `avoid` sejak kejadian terakhir. `null` kalau belum pernah terjadi. */
export function cleanDays(habit: Habit, logs: HabitLog[], today: LocalDate): number | null {
  const dates = logs.filter((l) => l.habit_id === habit.id && l.value > 0 && l.date <= today).map((l) => l.date);
  return dates.length ? daysBetween(dates.reduce((a, b) => (a > b ? a : b)), today) : null;
}
