import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Habit,
  type HabitLog,
  type Op,
  addDays,
  addMonths,
  applyOps,
  buildStreak,
  canFreeze,
  cleanDays,
  consistency,
  countActiveDays,
  dayStatus,
  habitCsv,
  isWaiting,
  isLocalDate,
  isoWeekday,
  monthWeeks,
  normalizeName,
  todayIn,
  treeStage,
  validateHabit,
} from "./index.ts";

const TODAY = "2027-01-05"; // Selasa
const daily: Habit = {
  id: "h", name: "Olahraga", type: "boolean", polarity: "build",
  target_value: 1, unit: null, frequency: "daily", frequency_days: null,
  created_at: "2026-12-01T00:00:00Z",
};
const log = (date: string, over: Partial<HabitLog> = {}): HabitLog => ({
  habit_id: "h", date, value: 1, status: "done", note: null, ...over,
});
/** "x" tercapai, "." bolong, "f" Hari Bebas; karakter terakhir adalah hari ini. */
const history = (pattern: string): HabitLog[] =>
  [...pattern].flatMap((c, i) =>
    c === "." ? [] : [log(addDays(TODAY, i - pattern.length + 1), c === "f" ? { status: "freeze", value: 0 } : {})],
  );
const run = (pattern: string, habit = daily) => buildStreak(habit, history(pattern), TODAY);

test("streak: contoh di docs/03", () => {
  assert.equal(run("xxx.").streak, 3);
  assert.equal(run("xxxx").streak, 4);
  assert.equal(run("xxx.x").streak, 1);
  assert.equal(run("xxxfx").streak, 4);
  const mwf: Habit = { ...daily, frequency: "custom", frequency_days: [1, 3, 5] };
  assert.equal(buildStreak(mwf, [log("2027-01-01"), log("2027-01-04")], TODAY).streak, 2);
});

test("streak: nilai di bawah target tidak dihitung", () => {
  const count: Habit = { ...daily, type: "count", target_value: 8, unit: "gelas" };
  assert.equal(buildStreak(count, [log("2027-01-04", { value: 8 }), log(TODAY, { value: 5 })], TODAY).streak, 1);
});

test("streak: check-in kemarin yang telat masuk memperbaiki streak", () => {
  const before = history("xxx.x");
  const { logs } = applyOps(before, [{ id: "a", kind: "set", value: 1, habit_id: "h", date: "2027-01-04" }]);
  assert.equal(buildStreak(daily, before, TODAY).streak, 1);
  assert.equal(buildStreak(daily, logs, TODAY).streak, 5);
});

test("token: satu per 7 hari, maksimal 2, berkurang saat dipakai", () => {
  assert.equal(run("x".repeat(6)).tokens, 0);
  assert.equal(run("x".repeat(7)).tokens, 1);
  assert.equal(run("x".repeat(28)).tokens, 2);
  assert.deepEqual(run("x".repeat(7) + "f"), { streak: 7, best: 7, tokens: 0 });
  assert.equal(run("x".repeat(7) + ".." + "x".repeat(7)).tokens, 2);
});

test("token: check-in telat tidak memberi token yang sama dua kali", () => {
  const gap = history("x".repeat(7) + "..x");
  assert.equal(buildStreak(daily, gap, TODAY).tokens, 1);
  const late = [1, 2].map((n): Op => ({ id: `${n}`, kind: "set", value: 1, habit_id: "h", date: addDays(TODAY, -n) }));
  assert.deepEqual(buildStreak(daily, applyOps(gap, late).logs, TODAY), { streak: 10, best: 10, tokens: 1 });
});

test("Hari Bebas: hanya kalau ada token dan hari ini belum tercapai", () => {
  const week = "x".repeat(7);
  assert.equal(canFreeze(daily, history(week + "."), TODAY), true);
  assert.equal(canFreeze(daily, history(week), TODAY), false);
  assert.equal(canFreeze(daily, history(week + "f"), TODAY), false);
  assert.equal(canFreeze(daily, history("xxx."), TODAY), false);
  assert.equal(canFreeze({ ...daily, polarity: "avoid", frequency: "adhoc" }, history(week + "."), TODAY), false);
});

test("avoid: hari bersih sejak kejadian terakhir", () => {
  const avoid: Habit = { ...daily, polarity: "avoid", frequency: "adhoc" };
  assert.equal(cleanDays(avoid, history("x.."), TODAY), 2);
  assert.equal(cleanDays(avoid, history("x"), TODAY), 0);
  assert.equal(cleanDays(avoid, [], TODAY), null);
});

test("aksi dengan ID sama hanya dihitung sekali", () => {
  const add: Op = { id: "a", kind: "add", delta: 1, habit_id: "h", date: TODAY };
  const first = applyOps([], [add, add]);
  assert.equal(first.logs[0]?.value, 1);
  const again = applyOps(first.logs, [add, { ...add, id: "b" }], first.processed);
  assert.equal(again.logs[0]?.value, 2);
});

test("pohon: hari aktif dan ambang tahap", () => {
  const avoid: Habit = { ...daily, id: "a", polarity: "avoid", frequency: "adhoc" };
  const other: Habit = { ...daily, id: "b" };
  const logs = [...history("xfx"), log(TODAY, { habit_id: "b" }), log("2026-12-01", { habit_id: "a" })];
  assert.equal(countActiveDays([daily, other, avoid], logs), 2);
  const stages = [0, 2, 3, 9, 10, 25, 50, 100, 199, 200, 999].map((n) => treeStage(n).stage);
  assert.deepEqual(stages, [1, 1, 2, 2, 3, 4, 5, 6, 6, 7, 7]);
  assert.equal(treeStage(2).daysToNext, 1);
  assert.equal(treeStage(200).daysToNext, null);
});

test("tanggal mengikuti zona waktu pengguna", () => {
  const now = new Date("2027-01-04T18:00:00Z");
  assert.equal(todayIn("Asia/Jakarta", now), "2027-01-05");
  assert.equal(todayIn("America/New_York", now), "2027-01-04");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(isoWeekday("2027-01-03"), 7);
  assert.equal(isLocalDate("2027-02-30"), false);
  assert.equal(isLocalDate("2027-02-28"), true);
});

test("validasi habit dan nama Quick Log", () => {
  assert.deepEqual(validateHabit(daily), {});
  assert.deepEqual(
    Object.keys(validateHabit({ ...daily, name: " ", type: "count", target_value: 0, frequency: "custom", frequency_days: [] })),
    ["name", "target_value", "unit", "frequency_days"],
  );
  assert.ok(validateHabit({ ...daily, polarity: "avoid" }).frequency);
  assert.equal(normalizeName("  Makan   Junk food "), "makan junk food");
});

const TZ = "Asia/Jakarta";

test("konsistensi 30 hari: hari ini yang belum selesai dan Hari Bebas tidak dihitung", () => {
  const fresh = { ...daily, created_at: "2027-01-01T05:00:00Z" };
  assert.equal(consistency([fresh], history("xx.."), TODAY, TZ), 50); // 1-4 Jan, mulai 1 Jan: . x x . lalu hari ini
  assert.equal(consistency([fresh], history("xxxfx"), TODAY, TZ), 100);
  assert.equal(consistency([{ ...daily, created_at: "2027-01-05T05:00:00Z" }], [], TODAY, TZ), null);
});

test("maskot menunggu setelah 2 hari terjadwal tanpa habit tercapai", () => {
  const wait = (pattern: string, habit = daily) => isWaiting([habit], history(pattern), TODAY, TZ);
  assert.equal(wait("x..."), true);
  assert.equal(wait("x.."), false);
  assert.equal(wait("x..x"), false);
  assert.equal(wait("xf.."), false);
  assert.equal(wait("", { ...daily, created_at: "2027-01-04T05:00:00Z" }), false);
  const mwf: Habit = { ...daily, frequency: "custom", frequency_days: [1, 3, 5] };
  assert.equal(isWaiting([mwf], [log("2027-01-01")], TODAY, TZ), false);
  assert.equal(isWaiting([mwf], [log("2026-12-30")], TODAY, TZ), true);
  assert.equal(isWaiting([], [], TODAY, TZ), false);
});

test("status sel kalender", () => {
  const range = { start: "2027-01-01", today: TODAY };
  const status = (date: string, l?: HabitLog, habit = daily) => dayStatus(habit, l, date, range);
  assert.equal(status("2026-12-31"), "none");
  assert.equal(status("2027-01-02"), "missed");
  assert.equal(status(TODAY), "none");
  assert.equal(status(TODAY, log(TODAY)), "done");
  assert.equal(status(TODAY, log(TODAY, { value: 0, note: "capek" })), "none");
  assert.equal(status(TODAY, log(TODAY, { value: 1 }), { ...daily, type: "count", target_value: 8 }), "partial");
  const avoid: Habit = { ...daily, polarity: "avoid", frequency: "adhoc" };
  assert.equal(status("2027-01-02", undefined, avoid), "clean");
  assert.equal(status("2027-01-02", log("2027-01-02"), avoid), "slip");
});

test("CSV: urut tanggal, tanda kutip dan rumus aman", () => {
  const csv = habitCsv(daily, [log("2027-01-02", { note: '=1+1, "x"' }), log("2027-01-01")]);
  assert.equal(csv, "tanggal,nilai,satuan,status,catatan\r\n2027-01-01,1,,selesai,\r\n2027-01-02,1,,selesai,\"'=1+1, \"\"x\"\"\"\r\n");
});

test("kalender bulan: mulai Senin, lengkap, dan melewati pergantian tahun", () => {
  const january = monthWeeks("2027-01"); // 1 Januari 2027 hari Jumat
  assert.deepEqual(january[0], [null, null, null, null, "2027-01-01", "2027-01-02", "2027-01-03"]);
  assert.equal(january.flat().filter(Boolean).length, 31);
  assert.equal(monthWeeks("2027-02").length, 4); // tepat 28 hari mulai Senin
  assert.equal(monthWeeks("2028-02").flat().filter(Boolean).at(-1), "2028-02-29");
  assert.equal(addMonths("2027-01", -1), "2026-12");
  assert.equal(addMonths("2026-12", 1), "2027-01");
});
