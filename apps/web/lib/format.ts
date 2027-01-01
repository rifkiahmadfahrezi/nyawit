import type { Habit, LocalDate } from "@nyawit/core";

const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export const dayName = (isoDay: number) => DAYS[isoDay - 1]!;

// Tanggal lokal diformat sebagai UTC supaya zona waktu perangkat tidak menggesernya.
export const formatDate = (date: LocalDate, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export function scheduleText(habit: Habit): string {
  const days = habit.frequency_days ?? [];
  if (habit.frequency === "custom" && days.length < 7) return [...days].sort().map(dayName).join(", ");
  return habit.polarity === "build" ? "Setiap hari" : "Dicatat kalau kejadian";
}
