import { type Habit, type HabitLog, isReached } from "./habit.ts";

// Awalan ' mencegah spreadsheet menjalankan catatan yang mirip rumus.
const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** Riwayat satu habit sebagai CSV, dari tanggal terlama. */
export function habitCsv(habit: Habit, logs: HabitLog[]): string {
  const rows = logs
    .filter((l) => l.habit_id === habit.id)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((l) => {
      const status =
        habit.polarity === "avoid" ? "kejadian" : l.status === "freeze" ? "hari bebas" : isReached(habit, l) ? "selesai" : "sebagian";
      return [l.date, String(l.value), cell(habit.unit ?? ""), status, cell(l.note ?? "")].join(",");
    });
  return ["tanggal,nilai,satuan,status,catatan", ...rows].join("\r\n") + "\r\n";
}
