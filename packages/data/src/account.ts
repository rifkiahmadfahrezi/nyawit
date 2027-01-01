import { habitCsv } from "@nyawit/core";
import type { SupabaseClient } from "@supabase/supabase-js";
import { type Pot, loadAppData } from "./load.ts";

/** Zona waktu perangkat, misalnya `Asia/Jakarta`. */
export const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta";

export const zoneCity = (zone: string) => zone.split("/").at(-1)!.replaceAll("_", " ");

/** Langkah terakhir onboarding. Mengembalikan pesan kesalahan, atau `null` kalau profilnya sudah ada. */
export async function createProfile(db: SupabaseClient, name: string, pot: Pot): Promise<string | null> {
  if (!name.trim()) return "Kasih tahu namamu dulu, ya.";
  const { data } = await db.auth.getUser();
  const { error } = await db.from("profiles").insert({ user_id: data.user?.id, name: name.trim(), pot, timezone: deviceTimeZone() });
  // 23505: profil sudah dibuat dari tab atau perangkat lain.
  return !error || error.code === "23505" ? null : "Belum kesimpan. Cek internetmu, lalu coba lagi.";
}

/** File export: semua data sebagai JSON, atau riwayat satu habit sebagai CSV kalau `habitId` diisi. */
export async function exportFile(db: SupabaseClient, habitId?: string): Promise<{ name: string; type: string; content: string }> {
  const [data, reminders] = await Promise.all([loadAppData(db), db.from("habit_reminders").select("*")]);
  if (!data || reminders.error) throw new Error("gagal memuat");
  if (habitId === undefined) {
    const content = {
      versi: 1,
      diekspor: new Date().toISOString(),
      profil: data.profile,
      habit: data.habits,
      riwayat: data.logs,
      pengingat: reminders.data,
    };
    return { name: `nyawit-${data.today}.json`, type: "application/json", content: JSON.stringify(content, null, 2) };
  }
  const habit = data.habits.find((h) => h.id === habitId);
  if (!habit) throw new Error("habit tidak ada");
  const slug = habit.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "habit";
  // BOM supaya Excel membaca UTF-8 dengan benar.
  return { name: `nyawit-${slug}-${data.today}.csv`, type: "text/csv", content: `\uFEFF${habitCsv(habit, data.logs)}` };
}
