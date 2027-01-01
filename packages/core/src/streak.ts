import { type LocalDate, addDays, daysBetween } from "./date.ts";
import { type Habit, type HabitLog, habitStart, isReached, isScheduled } from "./habit.ts";

const STREAK_PER_TOKEN = 7;
export const MAX_TOKENS = 2;

/**
 * Streak, streak terbaik, dan sisa token Hari Bebas untuk habit `build`. Keduanya dihitung ulang dari
 * riwayat, jadi check-in yang telat masuk tidak bisa memberi token yang sama dua kali.
 */
export function buildStreak(
  habit: Habit,
  logs: HabitLog[],
  today: LocalDate,
): { streak: number; best: number; tokens: number } {
  const byDate = new Map(logs.filter((l) => l.habit_id === habit.id).map((l) => [l.date, l]));
  let streak = 0;
  let best = 0;
  let tokens = 0;
  if (habit.polarity !== "build" || !byDate.size) return { streak, best, tokens };

  const first = [...byDate.keys()].reduce((a, b) => (a < b ? a : b));
  for (let date = first; date <= today; date = addDays(date, 1)) {
    const log = byDate.get(date);
    if (log?.status === "freeze") {
      tokens = Math.max(0, tokens - 1);
    } else if (!isScheduled(habit, date)) {
      continue;
    } else if (isReached(habit, log)) {
      streak++;
      best = Math.max(best, streak);
      if (streak % STREAK_PER_TOKEN === 0) tokens = Math.min(MAX_TOKENS, tokens + 1);
    } else if (date !== today) {
      streak = 0;
    }
  }
  return { streak, best, tokens };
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

/** Persentase hari terjadwal yang tercapai dalam 30 hari terakhir, untuk satu atau beberapa habit. `null` kalau belum ada harinya. */
export function consistency(habits: Habit[], logs: HabitLog[], today: LocalDate, timeZone: string): number | null {
  const byKey = new Map(logs.map((l) => [`${l.habit_id}|${l.date}`, l]));
  let scheduled = 0;
  let reached = 0;
  for (const habit of habits) {
    if (habit.polarity !== "build") continue;
    const start = habitStart(habit, logs, timeZone);
    for (let i = 0; i < 30; i++) {
      const date = addDays(today, -i);
      const log = byKey.get(`${habit.id}|${date}`);
      const ok = isReached(habit, log);
      if (date < start || !isScheduled(habit, date) || log?.status === "freeze" || (date === today && !ok)) continue;
      scheduled++;
      if (ok) reached++;
    }
  }
  return scheduled ? Math.round((reached / scheduled) * 100) : null;
}

/**
 * Maskot menunggu kalau 2 hari terjadwal terakhir lewat tanpa satu pun habit tercapai.
 * Hari Bebas dihitung istirahat, jadi harinya dilewati. Sertakan hanya habit yang masih aktif.
 */
export function isWaiting(habits: Habit[], logs: HabitLog[], today: LocalDate, timeZone: string): boolean {
  const build = habits.filter((h) => h.polarity === "build");
  const byKey = new Map(logs.map((l) => [`${l.habit_id}|${l.date}`, l]));
  const reachedOn = (date: LocalDate) => build.some((h) => isReached(h, byKey.get(`${h.id}|${date}`)));
  if (reachedOn(today)) return false;

  const starts = new Map(build.map((h) => [h.id, habitStart(h, logs, timeZone)]));
  let missed = 0;
  // Jadwal paling jarang adalah sekali seminggu, jadi dua hari terjadwal selalu ada dalam 14 hari,
  // kecuali kalau diselingi Hari Bebas. Dalam kasus itu maskot tidak perlu menunggu.
  for (let i = 1; i <= 14 && missed < 2; i++) {
    const date = addDays(today, -i);
    if (reachedOn(date)) return false;
    const due = build.filter((h) => date >= starts.get(h.id)! && isScheduled(h, date));
    if (due.length && !due.some((h) => byKey.get(`${h.id}|${date}`)?.status === "freeze")) missed++;
  }
  return missed >= 2;
}
