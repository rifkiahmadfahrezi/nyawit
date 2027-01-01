import type { Habit, HabitLog, LocalDate } from "@nyawit/core";
import { todayIn } from "@nyawit/core";
import type { SupabaseClient } from "@supabase/supabase-js";

export const POTS = ["kuning", "terakota", "biru", "pink", "hijau", "ungu"] as const;
export type Pot = (typeof POTS)[number];
export type Profile = { user_id: string; name: string; pot: Pot; timezone: string };
export type HabitRow = Habit & {
  icon: string | null;
  color: string | null;
  sort_order: number;
  archived_at: string | null;
};
export type AppData = { profile: Profile; habits: HabitRow[]; logs: HabitLog[]; today: LocalDate };

const PAGE = 1000; // batas baris per permintaan di API Supabase

/** Semua data pengguna yang login. `null` kalau belum onboarding. */
export async function loadAppData(db: SupabaseClient): Promise<AppData | null> {
  // ponytail: semua riwayat dimuat sekaligus, karena tahap pohon dihitung dari total hari aktif.
  // Kalau mulai terasa berat, hitung hari aktif di server dan muat setahun terakhir saja.
  const loadLogs = async () => {
    const logs: HabitLog[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await db
        .from("habit_logs")
        .select("habit_id,date,value,status,note")
        .order("date")
        .order("habit_id")
        .range(from, from + PAGE - 1);
      if (error) throw error;
      logs.push(...(data as HabitLog[]));
      if (data.length < PAGE) return logs;
    }
  };
  const [profile, habits, logs] = await Promise.all([
    db.from("profiles").select("user_id,name,pot,timezone").maybeSingle(),
    db.from("habits").select("*").order("sort_order").order("created_at"),
    loadLogs(),
  ]);
  if (profile.error) throw profile.error;
  if (habits.error) throw habits.error;
  if (!profile.data) return null;
  const mine = profile.data as Profile;
  return { profile: mine, habits: habits.data as HabitRow[], logs, today: todayIn(mine.timezone) };
}
