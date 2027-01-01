import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppData, HabitRow } from "./index.ts";
import { createStore, findLog, treeSummary } from "./index.ts";

const habit: HabitRow = {
  id: "h", name: "Minum", type: "count", polarity: "build", target_value: 2, unit: "gelas", frequency: "daily",
  frequency_days: null, created_at: "2027-01-01T00:00:00Z", icon: null, color: null, sort_order: 1, archived_at: null,
};
const initial: AppData = {
  profile: { user_id: "u", name: "Uji", pot: "biru", timezone: "Asia/Jakarta" }, habits: [habit], logs: [], reminders: [], today: "2027-01-01",
};

/** Server tiruan: mencatat aksi yang diterima, dan `rpc` bisa dibuat gagal. */
function setup(failures = 0) {
  const received: { id: string }[] = [];
  const saved = new Map<string, string>();
  const reply = (data: unknown) => {
    const query: Record<string, unknown> = { then: (ok: (r: unknown) => void) => ok({ data, error: null }), maybeSingle: () => Promise.resolve({ data: initial.profile, error: null }) };
    for (const name of ["select", "order", "range"]) query[name] = () => query;
    return query;
  };
  const db = {
    rpc: async (_: string, { ops }: { ops: { id: string }[] }) => {
      received.push(...ops);
      await new Promise((r) => setTimeout(r, 5));
      return failures-- > 0 ? { data: null, error: { message: "putus" } } : { data: [], error: null };
    },
    from: (table: string) => reply(table === "habits" ? initial.habits : []),
  };
  let n = 0;
  const store = createStore({
    db: db as never, initial, uuid: () => `id-${++n}`,
    storage: () => ({ getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => void saved.set(k, v), removeItem: (k) => void saved.delete(k) }),
  });
  const add = () => store.actions.send({ kind: "add", habit_id: "h", date: "2027-01-01", delta: 1 });
  const value = () => findLog(store.getState().logs, "h", "2027-01-01")?.value ?? 0;
  return { store, received, saved, add, value };
}
const settle = () => new Promise((r) => setTimeout(r, 60));

test("check-in langsung tampil dan dikirim berurutan", async () => {
  const { store, received, add, value } = setup();
  add();
  add();
  assert.equal(value(), 2);
  assert.equal(treeSummary(store.getState()).mood, "merayakan");
  await settle();
  assert.deepEqual(received.map((op) => op.id), ["id-1", "id-2"]);
});

test("gagal sekali dicoba ulang dengan ID yang sama", async () => {
  const { received, add, value } = setup(1);
  add();
  await settle();
  assert.deepEqual(received.map((op) => op.id), ["id-1", "id-1"]);
  assert.equal(value(), 1);
});

test("gagal terus: pesan muncul dan data kembali ke isi server", async () => {
  const { store, add, value } = setup(2);
  add();
  await settle();
  assert.equal(value(), 0);
  assert.match(store.getState().message?.text ?? "", /Belum kesimpan/);
});

test("timer tersimpan, dan di bawah semenit tidak dicatat", async () => {
  const { store, received, saved } = setup();
  store.actions.startTimer("h");
  assert.equal(saved.size, 1);
  store.actions.stopTimer();
  await settle();
  assert.equal(saved.size + received.length, 0);
});
