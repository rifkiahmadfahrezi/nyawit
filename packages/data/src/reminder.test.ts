import assert from "node:assert/strict";
import { test } from "node:test";
import type { HabitLog, Reminder } from "@nyawit/core";
import { type HabitRow, checkReminder, planNotifications, reminderText } from "./index.ts";

const habit: HabitRow = {
  id: "h", name: "Minum air", type: "count", polarity: "build", target_value: 2, unit: "gelas", frequency: "daily",
  frequency_days: null, created_at: "2026-12-01T00:00:00Z", icon: null, color: null, sort_order: 1, archived_at: null,
};
const reminder: Reminder = { id: "r", habit_id: "h", time: "08:05", days: null, enabled: true };
const today = "2027-01-01"; // Jumat
const data = { reminders: [reminder], habits: [habit], logs: [] as HabitLog[], today, profile: { user_id: "u", name: "Uji", pot: "biru" as const, timezone: "Asia/Jakarta" } };
const log = (value: number, status: HabitLog["status"] = "done"): HabitLog => ({ habit_id: "h", date: today, value, status, note: null });
const dated = (patch: Partial<typeof data>, device = today) => planNotifications({ ...data, ...patch }, device).filter((n) => n.date).map((n) => [n.weekday, n.date]);

test("pengingat tiap hari jadi 7 jadwal berulang dengan ID yang tetap", () => {
  const plan = planNotifications(data, today);
  assert.deepEqual(plan.map((n) => n.weekday), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual([plan[0]!.hour, plan[0]!.minute, plan[0]!.title], [8, 5, "Waktunya minum air, Uji."]);
  assert.equal(new Set(plan.map((n) => n.id)).size, 7);
  assert.deepEqual(planNotifications(data, today), plan);
});

test("yang mati, diarsipkan, atau habitnya hilang tidak dijadwalkan", () => {
  assert.equal(planNotifications({ ...data, reminders: [{ ...reminder, enabled: false }] }, today).length, 0);
  assert.equal(planNotifications({ ...data, habits: [{ ...habit, archived_at: "x" }] }, today).length, 0);
  assert.equal(planNotifications({ ...data, habits: [] }, today).length, 0);
});

test("habit yang sudah beres hari ini baru diingatkan lagi minggu depan di hari itu", () => {
  assert.deepEqual(dated({ logs: [log(1)] }), []);
  assert.deepEqual(dated({ logs: [log(2)] }), [[5, "2027-01-08"]]);
  assert.deepEqual(dated({ logs: [log(0, "freeze")] }), [[5, "2027-01-08"]]);
  assert.deepEqual(dated({ logs: [log(2)], reminders: [{ ...reminder, days: [1, 2] }] }), []);
  // Tanggal di HP berbeda dari hari di profil: jangan sampai pengingat hari lain ikut terlewat.
  assert.deepEqual(dated({ logs: [log(2)] }, "2027-01-02"), []);
});

test("form: jam dan hari diperiksa", () => {
  const check = (hour: string, minute: string, days = [1, 2, 3, 4, 5, 6, 7]) => checkReminder({ hour, minute, days }, [reminder]);
  assert.deepEqual(check("7", "0"), { time: "07:00", days: null });
  assert.deepEqual(check("23", "59", [5, 1]), { time: "23:59", days: [1, 5] });
  for (const bad of [check("24", "00"), check("07", "60"), check("", "00"), check("7", "00", []), check("8", "5")]) assert.ok("error" in bad);
});

test("kalimat: huruf pertama dikecilkan kecuali singkatan", () => {
  assert.equal(reminderText("Baca Al-Quran", "Uji"), "Waktunya baca Al-Quran, Uji.");
  assert.equal(reminderText("PR matematika", "Uji"), "Waktunya PR matematika, Uji.");
});
