import { type HabitLog, type LocalDate, type Reminder, parseTime, reminderAlarms } from "@nyawit/core";
import { dayName } from "./format.ts";
import type { AppData, HabitRow } from "./load.ts";

/** Kalimat notifikasi. Huruf pertama dikecilkan, kecuali singkatan seperti "PR". */
export const reminderText = (habit: string, name: string) => `Waktunya ${/^\p{Lu}\p{Lu}/u.test(habit) ? habit : habit.charAt(0).toLowerCase() + habit.slice(1)}, ${name}.`;

export const reminderDays = (days: number[] | null) => (days === null || days.length === 7 ? "Setiap hari" : [...days].sort().map(dayName).join(", "));

/** Hari bawaan pengingat baru, mengikuti jadwal habitnya. */
export const defaultDays = (habit: HabitRow) => (habit.frequency === "custom" ? (habit.frequency_days ?? []) : [1, 2, 3, 4, 5, 6, 7]);

/** Notifikasi yang harus terpasang di perangkat. `id` memuat seluruh isinya, jadi perubahan apa pun menghasilkan `id` baru. */
export type PlannedNotification = { id: string; title: string; weekday: number; hour: number; minute: number; date: LocalDate | null };

/** `deviceToday` bisa berbeda dari hari di profil saat kamu bepergian. Selama berbeda, pengingat tidak dilewati. */
export function planNotifications({ reminders, habits, logs, today, profile }: Pick<AppData, "reminders" | "habits" | "logs" | "today" | "profile">, deviceToday: LocalDate): PlannedNotification[] {
  const known: HabitLog[] = today === deviceToday ? logs : [];
  const active = habits.filter((h) => !h.archived_at);
  return reminderAlarms(reminders, active, known, deviceToday).map(({ reminder, habit, weekday, date }) => {
    const title = reminderText(habit.name, profile.name);
    const [hour, minute] = reminder.time.split(":").map(Number) as [number, number];
    return { id: [reminder.id, weekday, reminder.time, date ?? "", title].join("|"), title, weekday, hour, minute, date };
  });
}

/** Memeriksa form pengingat. Hasilnya siap disimpan, atau pesan kesalahan. */
export function checkReminder(
  form: { hour: string; minute: string; days: number[] },
  others: Reminder[],
): { time: string; days: number[] | null } | { error: string } {
  const time = parseTime(form.hour, form.minute);
  if (!time) return { error: "Jamnya dari 00:00 sampai 23:59, ya." };
  if (!form.days.length) return { error: "Pilih minimal satu hari." };
  if (others.some((r) => r.time === time)) return { error: `Sudah ada pengingat jam ${time}. Ubah yang itu saja.` };
  return { time, days: form.days.length === 7 ? null : [...form.days].sort() };
}
