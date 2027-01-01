import { type HabitLog, type LocalDate, countActiveDays, isReached, isScheduled, isWaiting, treeStage } from "@nyawit/core";
import type { AppData } from "./load.ts";

export const findLog = (logs: HabitLog[], habitId: string, date: LocalDate) =>
  logs.find((l) => l.habit_id === habitId && l.date === date);

/** Ringkasan pohon dan hari ini, dipakai kartu pohon di beberapa layar. */
export function treeSummary({ habits, logs, today, profile }: Pick<AppData, "habits" | "logs" | "today" | "profile">) {
  const active = habits.filter((h) => h.polarity === "build" && !h.archived_at);
  const due = active.filter((h) => isScheduled(h, today));
  const counted = due.filter((h) => findLog(logs, h.id, today)?.status !== "freeze");
  const reached = counted.filter((h) => isReached(h, findLog(logs, h.id, today))).length;
  const activeDays = countActiveDays(habits, logs);
  const allDone = counted.length > 0 && reached === counted.length;
  const mood = allDone ? "merayakan" : isWaiting(active, logs, today, profile.timezone) ? "menunggu" : "diam";
  return { active, due, total: counted.length, reached, allDone, activeDays, mood, ...treeStage(activeDays) } as const;
}
