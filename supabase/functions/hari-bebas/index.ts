// Memakai satu token Hari Bebas untuk hari ini. Aturannya dari packages/core, dihitung di server.
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { type Habit, type HabitLog, canFreeze, todayIn } from "../../../packages/core/src/index.ts";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
};
const reply = (status: number, body: object) => Response.json(body, { status, headers });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { headers });

  const url = Deno.env.get("SUPABASE_URL")!;
  // Membaca sebagai pengguna, jadi RLS yang memastikan habit ini miliknya.
  const db = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: request.headers.get("Authorization") ?? "" } },
  });
  const { habit_id } = await request.json().catch(() => ({}));
  const { data: auth } = await db.auth.getUser(request.headers.get("Authorization")?.replace(/^Bearer /i, ""));
  if (!auth.user) return reply(401, { error: "butuh login" });
  if (typeof habit_id !== "string") return reply(400, { error: "habit_id wajib diisi" });

  const [profile, habit] = await Promise.all([
    db.from("profiles").select("timezone").single(),
    db.from("habits").select("*").eq("id", habit_id).is("archived_at", null).maybeSingle(),
  ]);
  if (!profile.data || !habit.data) return reply(404, { error: "habit tidak ditemukan" });

  // API membatasi 1000 baris per permintaan.
  const logs: HabitLog[] = [];
  for (let from = 0; ; from += 1000) {
    const page = await db.from("habit_logs").select("*").eq("habit_id", habit_id).order("date").range(from, from + 999);
    if (page.error) return reply(500, { error: "gagal membaca riwayat" });
    logs.push(...page.data);
    if (page.data.length < 1000) break;
  }

  const date = todayIn(profile.data.timezone);
  if (!canFreeze(habit.data as Habit, logs, date)) return reply(409, { error: "Hari Bebas tidak bisa dipakai" });

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await admin.rpc("use_freeze", { p_user: auth.user.id, p_habit: habit_id, p_date: date });
  return error ? reply(500, { error: "gagal menyimpan" }) : reply(200, { date });
});
