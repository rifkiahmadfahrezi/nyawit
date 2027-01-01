import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { addDays, todayIn } from "../../packages/core/src/index.ts";
import { type User, admin, anon, createUser, removeUsers } from "./helpers.ts";

const TODAY = todayIn("Asia/Jakarta");
let a: User, b: User;

before(async () => {
  [a, b] = await Promise.all([createUser(), createUser()]);
  assert.ifError((await a.db.from("profiles").insert({ user_id: a.id, name: "A" })).error);
});
after(() => removeUsers(a, b));

async function newHabit(user = a) {
  const { data, error } = await user.db
    .from("habits")
    .insert({ name: "Minum air", type: "count", target_value: 1, unit: "gelas", frequency: "daily" })
    .select("id")
    .single();
  assert.ifError(error);
  return data!.id as string;
}
const op = (habit_id: string, body: object) => ({ id: randomUUID(), habit_id, date: TODAY, ...body });
async function send(...ops: object[]) {
  const { data, error } = await a.db.rpc("apply_ops", { ops });
  assert.ifError(error);
  return data as string[];
}
const logOf = async (habit_id: string) =>
  (await a.db.from("habit_logs").select("value,status,note").eq("habit_id", habit_id).eq("date", TODAY).maybeSingle()).data;

test("ID yang sama hanya diproses sekali, termasuk saat dikirim bersamaan", async () => {
  const id = await newHabit();
  const add = op(id, { kind: "add", delta: 1 });
  await Promise.all([send(add), send(add), send(add, add)]);
  assert.equal((await logOf(id))?.value, 1);
});

test("jumlah dari dua perangkat dijumlahkan, catatan tidak mengubah nilai", async () => {
  const id = await newHabit();
  await Promise.all([send(op(id, { kind: "add", delta: 2 })), send(op(id, { kind: "add", delta: 3 }))]);
  await send(op(id, { kind: "note", note: "segar" }));
  assert.deepEqual(await logOf(id), { value: 5, status: "done", note: "segar" });
  await send(op(id, { kind: "add", delta: -9 }));
  assert.equal((await logOf(id))?.value, 0);
  await send(op(id, { kind: "set", value: 4 }));
  assert.equal((await logOf(id))?.value, 4);
});

test("check-in habit yang sudah diarsipkan tetap masuk", async () => {
  const id = await newHabit();
  assert.ifError((await a.db.from("habits").update({ archived_at: new Date().toISOString() }).eq("id", id)).error);
  await send(op(id, { kind: "add", delta: 1 }));
  assert.equal((await logOf(id))?.value, 1);
});

test("habit orang lain dan aksi rusak ditolak tanpa menahan aksi lain", async () => {
  const mine = await newHabit();
  const theirs = await newHabit(b);
  const bad = [
    op(theirs, { kind: "add", delta: 1 }),
    op(mine, { kind: "ngawur" }),
    op(mine, { kind: "set" }),
    op(mine, { kind: "add", delta: 1, date: addDays(TODAY, 3) }),
    op(randomUUID(), { kind: "quick_log", name: "  " }),
  ];
  assert.deepEqual(await send(...bad, op(mine, { kind: "add", delta: 1 })), bad.map((o) => o.id));
  assert.equal((await logOf(mine))?.value, 1);
  assert.deepEqual((await admin.from("habit_logs").select("*").eq("habit_id", theirs)).data, []);
});

test("Quick Log: nama sama digabung, kejadian kedua menambah jumlah, arsip diaktifkan lagi", async () => {
  const avoid = () => a.db.from("habits").select("id,name,archived_at").eq("polarity", "avoid");
  await send(op(randomUUID(), { kind: "quick_log", name: "Makan junk food" }));
  const first = (await avoid()).data!;
  await a.db.from("habits").update({ archived_at: new Date().toISOString() }).eq("id", first[0]!.id);
  await send(op(randomUUID(), { kind: "quick_log", name: "  makan   JUNK food " }));
  assert.deepEqual((await avoid()).data, first);
  assert.equal((await logOf(first[0]!.id))?.value, 2);
});

test("Hari Bebas: butuh token, sekali per hari, dan hanya untuk pemiliknya", async () => {
  const id = await newHabit();
  const freeze = async (user: User) => {
    const { error } = await user.db.functions.invoke("hari-bebas", { body: { habit_id: id } });
    return error ? ((error as { context?: Response }).context?.status ?? String(error)) : 200;
  };
  assert.equal(await freeze(a), 409);
  await send(...[1, 2, 3, 4, 5, 6, 7].map((n) => op(id, { kind: "add", delta: 1, date: addDays(TODAY, -n) })));
  assert.equal(await freeze(b), 404);
  assert.equal(await freeze(a), 200);
  assert.equal((await logOf(id))?.status, "freeze");
  assert.equal(await freeze(a), 409);
  const direct = { p_user: a.id, p_habit: id, p_date: TODAY };
  assert.equal((await a.db.rpc("use_freeze", direct)).error?.code, "42501");
  assert.equal((await anon.functions.invoke("hari-bebas", { body: { habit_id: id } })).data, null);
});

test("hapus akun menghapus semua data sendiri saja", async () => {
  const gone = await createUser();
  await newHabit(gone);
  assert.ifError((await gone.db.rpc("delete_account")).error);
  assert.deepEqual((await admin.from("habits").select("id").eq("user_id", gone.id)).data, []);
  assert.ok((await admin.auth.admin.getUserById(gone.id)).error);
  assert.ok((await admin.auth.admin.getUserById(b.id)).data.user);
  for (const fn of ["apply_ops", "delete_account"]) {
    assert.equal((await anon.rpc(fn, fn === "apply_ops" ? { ops: [] } : {})).error?.code, "42501");
  }
});
