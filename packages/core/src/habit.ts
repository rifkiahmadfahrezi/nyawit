import { type LocalDate, isoWeekday, todayIn } from "./date.ts";

// Nama field mengikuti kolom Postgres, jadi baris dari Supabase bisa langsung dipakai.
export type Habit = {
  id: string;
  name: string;
  type: "boolean" | "count" | "duration";
  polarity: "build" | "avoid";
  target_value: number | null;
  unit: string | null;
  frequency: "daily" | "custom" | "adhoc";
  /** 1 = Senin sampai 7 = Minggu. Hanya untuk `custom`. */
  frequency_days: number[] | null;
  created_at: string;
};

export type HabitLog = {
  habit_id: string;
  date: LocalDate;
  value: number;
  status: "done" | "freeze";
  note: string | null;
};

export type HabitInput = Omit<Habit, "id" | "created_at">;

/** Merapikan spasi dan mengecilkan huruf, untuk mencocokkan nama Quick Log. */
export const normalizeName = (name: string): string => name.trim().replace(/\s+/g, " ").toLowerCase();

/** Pesan kesalahan per field. Objek kosong berarti valid. */
export function validateHabit(input: HabitInput): Partial<Record<keyof HabitInput, string>> {
  const errors: Partial<Record<keyof HabitInput, string>> = {};
  const name = input.name.trim();
  if (!name) errors.name = "Habitnya dikasih nama dulu, ya.";
  else if (name.length > 80) errors.name = "Namanya kepanjangan, maksimal 80 huruf.";

  if (input.type !== "boolean") {
    const target = input.target_value;
    if (target === null || !Number.isInteger(target) || target < 1) {
      errors.target_value = "Target diisi angka bulat, minimal 1.";
    }
    if (!input.unit?.trim()) errors.unit = "Satuannya diisi dulu, misalnya gelas.";
  }

  if ((input.polarity === "avoid") !== (input.frequency === "adhoc")) {
    errors.frequency = "Jadwal ini tidak cocok untuk jenis habitnya.";
  } else if (input.frequency === "custom") {
    const days = input.frequency_days ?? [];
    if (!days.length || days.some((d) => !Number.isInteger(d) || d < 1 || d > 7)) {
      errors.frequency_days = "Pilih minimal satu hari.";
    }
  }
  return errors;
}

export function isScheduled(habit: Habit, date: LocalDate): boolean {
  if (habit.frequency === "daily") return true;
  return habit.frequency === "custom" && (habit.frequency_days ?? []).includes(isoWeekday(date));
}

/** Target tercapai. Nilai di bawah target tampil sebagai "Sebagian". */
export function isReached(habit: Habit, log: HabitLog | undefined): boolean {
  const target = habit.type === "boolean" ? 1 : (habit.target_value ?? 1);
  return log?.status === "done" && log.value >= target;
}

/** Hari pertama habit dihitung: tanggal dibuat, atau log pertama kalau lebih awal. */
export function habitStart(habit: Habit, logs: HabitLog[], timeZone: string): LocalDate {
  return logs.reduce(
    (first, l) => (l.habit_id === habit.id && l.date < first ? l.date : first),
    todayIn(timeZone, new Date(habit.created_at)),
  );
}

/** Isi sel kalender. `slip` dan `clean` untuk habit `avoid`; `none` berarti tidak ada yang perlu ditandai. */
export type DayStatus = "done" | "partial" | "freeze" | "missed" | "slip" | "clean" | "none";

export function dayStatus(
  habit: Habit,
  log: HabitLog | undefined,
  date: LocalDate,
  range: { start: LocalDate; today: LocalDate },
): DayStatus {
  if (date < range.start || date > range.today) return "none";
  if (habit.polarity === "avoid") return log && log.value > 0 ? "slip" : "clean";
  if (log?.status === "freeze") return "freeze";
  if (isReached(habit, log)) return "done";
  if (log && log.value > 0) return "partial";
  return date < range.today && isScheduled(habit, date) ? "missed" : "none";
}
