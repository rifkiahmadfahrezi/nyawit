import { type LocalDate, addDays, isoWeekday } from "./date.ts";
import { type Habit, type HabitLog, isReached } from "./habit.ts";

export type Reminder = {
  id: string;
  habit_id: string;
  /** Jam di perangkat, `HH:MM`. */
  time: string;
  /** 1 = Senin sampai 7 = Minggu. `null` berarti tiap hari. */
  days: number[] | null;
  enabled: boolean;
};

/** Satu jadwal di perangkat. Berulang tiap `weekday`, atau sekali pada `date` kalau diisi. */
export type ReminderAlarm = { reminder: Reminder; habit: Habit; weekday: number; date: LocalDate | null };

/**
 * Jadwal semua pengingat yang menyala. `habits` hanya yang masih aktif.
 * Habit yang hari ini sudah tercapai atau Hari Bebas tidak diingatkan lagi: jadwal hari ini digeser ke minggu depan,
 * lalu kembali berulang saat jadwal dihitung ulang besoknya.
 */
export function reminderAlarms(reminders: Reminder[], habits: Habit[], logs: HabitLog[], today: LocalDate): ReminderAlarm[] {
  return reminders.flatMap((reminder) => {
    const habit = habits.find((h) => h.id === reminder.habit_id);
    if (!reminder.enabled || !habit) return [];
    const log = logs.find((l) => l.habit_id === habit.id && l.date === today);
    const settled = isReached(habit, log) || log?.status === "freeze";
    return (reminder.days ?? [1, 2, 3, 4, 5, 6, 7]).map((weekday) => ({
      reminder,
      habit,
      weekday,
      date: settled && weekday === isoWeekday(today) ? addDays(today, 7) : null,
    }));
  });
}

/** `HH:MM` dari dua kolom isian, atau `null` kalau jamnya tidak ada. */
export function parseTime(hour: string, minute: string): string | null {
  if (!/^\d{1,2}$/.test(hour) || !/^\d{1,2}$/.test(minute) || Number(hour) > 23 || Number(minute) > 59) return null;
  return `${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`;
}
