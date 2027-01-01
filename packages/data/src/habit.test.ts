import assert from "node:assert/strict";
import { test } from "node:test";
import { type HabitRow, cleanText, draftInput, habitDetail, habitDraft, habitGroups } from "./index.ts";

const today = "2027-01-08";
const profile = { user_id: "u", name: "Uji", pot: "biru", timezone: "Asia/Jakarta" } as const;
const habit: HabitRow = {
  id: "h", name: "Minum", type: "count", polarity: "build", target_value: 2, unit: "gelas", frequency: "daily",
  frequency_days: null, created_at: "2027-01-01T00:00:00Z", icon: null, color: null, sort_order: 1, archived_at: null,
};
const log = (date: string, value: number) => ({ habit_id: "h", date, value, status: "done" as const, note: null });
const week = Array.from({ length: 7 }, (_, i) => log(`2027-01-0${i + 1}`, 2));

test("form: bolak-balik dari habit ke input tidak mengubah isinya", () => {
  const { name, type, polarity, target_value, unit, frequency, frequency_days } = habit;
  assert.deepEqual(draftInput(habitDraft(habit)), { name, type, polarity, target_value, unit, frequency, frequency_days });
  assert.deepEqual(draftInput({ ...habitDraft(habit), type: "boolean" }).target_value, null);
  assert.equal(draftInput({ ...habitDraft(habit), type: "duration" }).unit, "menit");
});

test("detail: streak, sisa target, dan alasan Hari Bebas", () => {
  const partial = habitDetail(habit, { logs: [...week, log(today, 1)], today, profile });
  assert.equal(partial.streak, 7);
  assert.equal(partial.freezable, true);
  assert.equal(partial.freezeReason, null);
  assert.equal(partial.todayText, "1 dari 2 gelas. Sisa 1 gelas.");
  assert.equal(partial.recent[0]!.detail, "Belum sampai target");
  assert.equal(habitDetail(habit, { logs: [...week, log(today, 2)], today, profile }).freezable, false);
  assert.equal(habitDetail({ ...habit, archived_at: "x" }, { logs: week, today, profile }).freezable, false);
});

test("daftar: habit dikurangi dan arsip dipisah, pencarian tidak peka huruf besar", () => {
  const avoid: HabitRow = { ...habit, id: "a", name: "Junk food", polarity: "avoid", frequency: "adhoc" };
  const groups = habitGroups([habit, avoid, { ...habit, id: "z", archived_at: "x" }], " JUNK ");
  assert.deepEqual([groups.build.length, groups.avoid.length, groups.archived.length, groups.activeCount], [0, 1, 0, 2]);
  assert.equal(cleanText(avoid, [{ ...log(today, 1), habit_id: "a" }], today), "Kejadian hari ini");
});
