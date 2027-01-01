import { type LocalDate, type Op, type QuickLogOp, type Reminder, applyOps, buildStreak, todayIn } from "@nyawit/core";
import type { SupabaseClient } from "@supabase/supabase-js";
import { type AppData, type HabitRow, type Profile, loadAppData } from "./load.ts";

type OpBody = Op extends infer T ? (T extends Op ? Omit<T, "id"> : never) : never;
type Timer = { habitId: string; date: LocalDate; startedAt: number };
type Message = { text: string; animation?: string; key: number };
export type HabitPatch = Partial<Omit<HabitRow, "id" | "created_at">>;
export type ReminderPatch = Partial<Omit<Reminder, "id">>;
export type StoreState = AppData & { message: Message | null; timer: Timer | null };
export type Store = ReturnType<typeof createStore>;

export const TIMER_KEY = "nyawit-timer";
const FAILED = "Belum kesimpan. Cek internetmu, lalu coba lagi.";

/** Data pengguna yang login dan semua aksinya, dipakai web dan Android. Tidak bergantung pada React. */
export function createStore({
  db,
  initial,
  uuid,
  storage,
}: {
  db: SupabaseClient;
  initial: AppData;
  uuid: () => string;
  /** Fungsi, karena `localStorage` belum ada saat web dirender di server. */
  storage: () => Pick<Storage, "getItem" | "setItem" | "removeItem">;
}) {
  let state: StoreState = { ...initial, message: null, timer: null };
  const listeners = new Set<() => void>();
  // Aksi dikirim satu per satu sesuai urutan. `version` mencegah hasil muat ulang yang basi menimpa aksi baru.
  let queue: Promise<unknown> = Promise.resolve();
  let version = 0;
  let messageTimeout: ReturnType<typeof setTimeout> | undefined;

  const set = (patch: Partial<StoreState>) => {
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  };

  const toast = (text: string, animation?: string) => {
    clearTimeout(messageTimeout);
    set({ message: { text, animation, key: Date.now() } });
    messageTimeout = setTimeout(() => set({ message: null }), animation ? 5000 : 3500);
  };

  const reload = async () => {
    await queue;
    const started = version;
    const fresh = await loadAppData(db).catch(() => null);
    if (fresh && version === started) set(fresh);
  };

  /** Mengirim aksi ke server. ID unik membuat satu kali coba ulang aman. */
  const push = (op: Op | QuickLogOp): Promise<boolean> => {
    version++;
    const result = queue
      .then(async () => {
        let response = await db.rpc("apply_ops", { ops: [op] });
        if (response.error) response = await db.rpc("apply_ops", { ops: [op] });
        return !response.error && response.data.length === 0;
      })
      .catch(() => false);
    queue = result;
    return result;
  };

  const send = (body: OpBody) => {
    const op = { ...body, id: uuid() } as Op;
    const { habits, logs, today } = state;
    const next = applyOps(logs, [op]).logs;
    const habit = habits.find((h) => h.id === op.habit_id);
    if (habit && buildStreak(habit, next, today).tokens > buildStreak(habit, logs, today).tokens) {
      toast("Dapat 1 Hari Bebas. Simpan buat hari yang berat.", "hari-bebas");
    }
    set({ logs: next });
    void push(op).then((ok) => {
      if (ok) return;
      toast(FAILED);
      void reload();
    });
  };

  const quickLog = async (name: string) => {
    const ok = await push({ id: uuid(), habit_id: uuid(), date: state.today, kind: "quick_log", name });
    toast(ok ? "Tercatat. Nggak apa-apa, hari bersihnya mulai lagi dari sini." : FAILED);
    if (ok) void reload();
    return ok;
  };

  const freeze = async (habitId: string) => {
    await queue;
    const { error } = await db.functions.invoke("hari-bebas", { body: { habit_id: habitId } });
    await reload();
    toast(error ? "Hari Bebasnya belum bisa dipakai. Coba lagi sebentar lagi." : "Hari Bebas dipakai. Selamat istirahat.", error ? undefined : "hari-bebas");
    return !error;
  };

  /** Mengembalikan pesan kesalahan, atau `null` kalau tersimpan. */
  const saveHabit = async (id: string | null, patch: HabitPatch): Promise<string | null> => {
    const last = Math.max(0, ...state.habits.map((h) => h.sort_order));
    const { error } = id
      ? await db.from("habits").update(patch).eq("id", id)
      : await db.from("habits").insert({ ...patch, sort_order: last + 1 });
    if (error) return error.code === "23505" ? "Nama ini sudah dipakai habit lain yang lagi kamu kurangi." : FAILED;
    await reload();
    return null;
  };

  const reorder = async (ids: string[]) => {
    const order = new Map(ids.map((id, i) => [id, i + 1]));
    const changed = state.habits.filter((h) => order.has(h.id) && order.get(h.id) !== h.sort_order);
    version++;
    set({
      habits: state.habits.map((h) => ({ ...h, sort_order: order.get(h.id) ?? h.sort_order })).sort((a, b) => a.sort_order - b.sort_order),
    });
    const results = await Promise.all(changed.map((h) => db.from("habits").update({ sort_order: order.get(h.id)! }).eq("id", h.id)));
    if (results.some((r) => r.error)) {
      toast(FAILED);
      await reload();
    }
  };

  const saveProfile = async (patch: Partial<Profile>) => {
    const { error } = await db.from("profiles").update(patch).eq("user_id", state.profile.user_id);
    toast(error ? FAILED : "Tersimpan.");
    if (!error) await reload();
    return !error;
  };

  /** Mengubah pengingat langsung tampil. Yang baru menunggu server, karena ID-nya dibuat di sana. */
  const saveReminder = async (id: string | null, patch: ReminderPatch) => {
    version++;
    if (id) set({ reminders: state.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
    const { error } = id ? await db.from("habit_reminders").update(patch).eq("id", id) : await db.from("habit_reminders").insert(patch);
    if (error) toast(FAILED);
    await reload();
    return !error;
  };

  const deleteReminder = async (id: string) => {
    version++;
    set({ reminders: state.reminders.filter((r) => r.id !== id) });
    const { error } = await db.from("habit_reminders").delete().eq("id", id);
    toast(error ? FAILED : "Pengingat dihapus.");
    await reload();
  };

  const keepTimer = (timer: Timer | null) => {
    set({ timer });
    if (timer) storage().setItem(TIMER_KEY, JSON.stringify(timer));
    else storage().removeItem(TIMER_KEY);
  };

  const stopTimer = () => {
    const { timer } = state;
    if (!timer) return;
    const delta = Math.floor((Date.now() - timer.startedAt) / 60_000);
    keepTimer(null);
    if (delta < 1) return toast("Belum semenit, jadi belum dicatat.");
    send({ kind: "add", habit_id: timer.habitId, date: timer.date, delta });
    toast(`${delta} menit dicatat.`);
  };

  const startTimer = (habitId: string) => {
    stopTimer();
    keepTimer({ habitId, date: state.today, startedAt: Date.now() });
  };

  /** Layar yang dibiarkan terbuka harus ikut ganti hari. */
  const checkDay = () => {
    const today = todayIn(state.profile.timezone);
    if (today !== state.today) set({ today });
  };

  /** Dipanggil setelah layar tampil. Mengembalikan fungsi untuk berhenti. */
  const start = () => {
    try {
      const timer = JSON.parse(storage().getItem(TIMER_KEY) ?? "null") as Timer | null;
      if (timer) set({ timer });
    } catch {
      storage().removeItem(TIMER_KEY);
    }
    const tick = setInterval(checkDay, 30_000);
    return () => clearInterval(tick);
  };

  return {
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    start,
    actions: { toast, reload, send, quickLog, freeze, saveHabit, reorder, saveProfile, saveReminder, deleteReminder, startTimer, stopTimer },
  };
}
