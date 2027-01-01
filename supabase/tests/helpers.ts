// Butuh `pnpm supabase start`. Test memakai akun sungguhan lewat API, bukan lewat SQL.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { type SupabaseClient, createClient } from "@supabase/supabase-js";

const env = JSON.parse(
  execFileSync("pnpm", ["exec", "supabase", "status", "-o", "json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }),
) as Record<string, string>;
const connect = (key: string) =>
  createClient(env.API_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } });

export const admin = connect(env.SERVICE_ROLE_KEY!);
export const anon = connect(env.ANON_KEY!);
export type User = { id: string; db: SupabaseClient };

export async function createUser(): Promise<User> {
  const email = `${randomUUID()}@example.com`;
  const password = randomUUID();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ifError(error);
  const db = connect(env.ANON_KEY!);
  assert.ifError((await db.auth.signInWithPassword({ email, password })).error);
  return { id: data.user!.id, db };
}

export const removeUsers = (...users: User[]) =>
  Promise.all(users.filter(Boolean).map((u) => admin.auth.admin.deleteUser(u.id)));
