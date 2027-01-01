// Butuh `pnpm supabase start`. Memakai dua akun sungguhan lewat API, bukan lewat SQL.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import { type SupabaseClient, createClient } from "@supabase/supabase-js";

const env = JSON.parse(
  execFileSync("pnpm", ["exec", "supabase", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }),
) as Record<string, string>;
const connect = (key: string) =>
  createClient(env.API_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });

const admin = connect(env.SERVICE_ROLE_KEY!);
const anon = connect(env.ANON_KEY!);
const TABLES = ["profiles", "habits", "habit_logs", "habit_reminders", "sync_ops"];
type User = { id: string; db: SupabaseClient };
let a: User, b: User, habitB: string;

async function createUser(): Promise<User> {
  const email = `${randomUUID()}@example.com`;
  const password = randomUUID();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ifError(error);
  const db = connect(env.ANON_KEY!);
  assert.ifError((await db.auth.signInWithPassword({ email, password })).error);
  return { id: data.user!.id, db };
}

const habit = { name: "Minum air", type: "count", target_value: 8, unit: "gelas", frequency: "daily" };

before(async () => {
  [a, b] = await Promise.all([createUser(), createUser()]);
  // B mengisi sendiri yang boleh ditulis klien; sisanya ditulis server.
  assert.ifError((await b.db.from("profiles").insert({ user_id: b.id, name: "B" })).error);
  const made = await b.db.from("habits").insert(habit).select("id").single();
  assert.ifError(made.error);
  habitB = made.data!.id;
  assert.ifError((await b.db.from("habit_reminders").insert({ habit_id: habitB, time: "07:00" })).error);
  assert.ifError((await admin.from("habit_logs").insert({ user_id: b.id, habit_id: habitB, date: "2027-01-01" })).error);
  assert.ifError((await admin.from("sync_ops").insert({ user_id: b.id, op_id: randomUUID() })).error);
});

after(async () => {
  await Promise.all([a, b].filter(Boolean).map((u) => admin.auth.admin.deleteUser(u.id)));
});

for (const table of TABLES) {
  test(`${table}: B melihat datanya, A dan anon tidak`, async () => {
    const own = await b.db.from(table).select("*");
    assert.ifError(own.error);
    assert.equal(own.data!.length, 1);
    const other = await a.db.from(table).select("*");
    assert.ifError(other.error);
    assert.deepEqual(other.data, []);
    assert.equal((await anon.from(table).select("*")).error?.code, "42501");
  });
}

test("A tidak bisa mengubah atau menitipkan data ke B", async () => {
  assert.deepEqual((await a.db.from("habits").update({ name: "dibajak" }).eq("id", habitB).select()).data, []);
  assert.deepEqual((await a.db.from("profiles").update({ name: "dibajak" }).eq("user_id", b.id).select()).data, []);
  assert.deepEqual((await a.db.from("habit_reminders").delete().eq("habit_id", habitB).select()).data, []);
  assert.equal((await a.db.from("habits").insert({ ...habit, user_id: b.id })).error?.code, "42501");
  // Reminder milik A tidak boleh menempel ke habit B.
  assert.equal((await a.db.from("habit_reminders").insert({ habit_id: habitB, time: "07:00" })).error?.code, "23503");
});

test("klien tidak bisa menulis habit_logs dan sync_ops langsung", async () => {
  const row = { user_id: b.id, habit_id: habitB, date: "2027-01-02", status: "freeze" };
  assert.equal((await b.db.from("habit_logs").insert(row)).error?.code, "42501");
  assert.equal((await b.db.from("habit_logs").update({ value: 99 }).eq("habit_id", habitB)).error?.code, "42501");
  assert.equal((await b.db.from("sync_ops").insert({ user_id: b.id, op_id: randomUUID() })).error?.code, "42501");
});
