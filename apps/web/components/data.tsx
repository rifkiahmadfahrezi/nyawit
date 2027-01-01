"use client";

import {
  type HabitLog,
  type LocalDate,
  type Op,
  type QuickLogOp,
  applyOps,
  buildStreak,
  countActiveDays,
  isReached,
  isScheduled,
  isWaiting,
  todayIn,
  treeStage,
} from "@nyawit/core";
import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Animasi } from "@/components/sawit";
import { type AppData, type HabitRow, type Profile, loadAppData } from "@/lib/load";
import { supabaseBrowser } from "@/lib/supabase-browser";

type OpBody = Op extends infer T ? (T extends Op ? Omit<T, "id"> : never) : never;
type Timer = { habitId: string; date: LocalDate; startedAt: number };
type HabitPatch = Partial<Omit<HabitRow, "id" | "created_at">>;
type Store = AppData & {
  send: (op: OpBody) => void;
  quickLog: (name: string) => Promise<boolean>;
  freeze: (habitId: string) => Promise<boolean>;
  /** Mengembalikan pesan kesalahan, atau `null` kalau tersimpan. */
  saveHabit: (id: string | null, patch: HabitPatch) => Promise<string | null>;
  reorder: (ids: string[]) => Promise<void>;
  saveProfile: (patch: Partial<Profile>) => Promise<boolean>;
  toast: (text: string, animation?: string) => void;
  timer: Timer | null;
  startTimer: (habitId: string) => void;
  stopTimer: () => void;
};

const TIMER_KEY = "nyawit-timer";
const FAILED = "Belum kesimpan. Cek internetmu, lalu coba lagi.";
const Context = createContext<Store | null>(null);

export function useData(): Store {
  const store = useContext(Context);
  if (!store) throw new Error("useData dipakai di luar DataProvider");
  return store;
}

export function DataProvider({ initial, children }: { initial: AppData; children: ReactNode }) {
  const [db] = useState(supabaseBrowser);
  const [data, setData] = useState(initial);
  const [message, setMessage] = useState<{ text: string; animation?: string; key: number } | null>(null);
  const [timer, setTimer] = useState<Timer | null>(null);
  const latest = useRef(data);
  latest.current = data;
  // Aksi dikirim satu per satu sesuai urutan. `version` mencegah hasil muat ulang yang basi menimpa aksi baru.
  const queue = useRef(Promise.resolve());
  const version = useRef(0);

  const toast = useCallback((text: string, animation?: string) => setMessage({ text, animation, key: Date.now() }), []);
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), message.animation ? 5000 : 3500);
    return () => clearTimeout(id);
  }, [message]);

  const reload = useCallback(async () => {
    await queue.current;
    const started = version.current;
    const fresh = await loadAppData(db).catch(() => null);
    if (fresh && version.current === started) setData(fresh);
  }, [db]);

  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    // Halaman yang dibiarkan terbuka harus ikut ganti hari.
    const tick = setInterval(
      () => setData((d) => (todayIn(d.profile.timezone) === d.today ? d : { ...d, today: todayIn(d.profile.timezone) })),
      30_000,
    );
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(tick);
    };
  }, [reload]);

  /** Mengirim aksi ke server. ID unik membuat satu kali coba ulang aman. */
  const push = useCallback(
    (op: Op | QuickLogOp): Promise<boolean> => {
      version.current++;
      const result = queue.current.then(async () => {
        let response = await db.rpc("apply_ops", { ops: [op] });
        if (response.error) response = await db.rpc("apply_ops", { ops: [op] });
        return !response.error && response.data.length === 0;
      }).catch(() => false);
      queue.current = result.then(() => undefined);
      return result;
    },
    [db],
  );

  const send = useCallback(
    (body: OpBody) => {
      const op = { ...body, id: crypto.randomUUID() } as Op;
      const { habits, logs, today } = latest.current;
      const next = applyOps(logs, [op]).logs;
      const habit = habits.find((h) => h.id === op.habit_id);
      if (habit && buildStreak(habit, next, today).tokens > buildStreak(habit, logs, today).tokens) {
        toast("Dapat 1 Hari Bebas. Simpan buat hari yang berat.", "hari-bebas");
      }
      latest.current = { ...latest.current, logs: next };
      setData((d) => ({ ...d, logs: applyOps(d.logs, [op]).logs }));
      void push(op).then((ok) => {
        if (ok) return;
        toast(FAILED);
        void reload();
      });
    },
    [push, reload, toast],
  );

  const quickLog = useCallback(
    async (name: string) => {
      const ok = await push({
        id: crypto.randomUUID(),
        habit_id: crypto.randomUUID(),
        date: latest.current.today,
        kind: "quick_log",
        name,
      });
      toast(ok ? "Tercatat. Nggak apa-apa, hari bersihnya mulai lagi dari sini." : FAILED);
      if (ok) await reload();
      return ok;
    },
    [push, reload, toast],
  );

  const freeze = useCallback(
    async (habitId: string) => {
      await queue.current;
      const { error } = await db.functions.invoke("hari-bebas", { body: { habit_id: habitId } });
      await reload();
      toast(error ? "Hari Bebasnya belum bisa dipakai. Coba lagi sebentar lagi." : "Hari Bebas dipakai. Selamat istirahat.", error ? undefined : "hari-bebas");
      return !error;
    },
    [db, reload, toast],
  );

  const saveHabit = useCallback(
    async (id: string | null, patch: HabitPatch) => {
      const last = Math.max(0, ...latest.current.habits.map((h) => h.sort_order));
      const { error } = id
        ? await db.from("habits").update(patch).eq("id", id)
        : await db.from("habits").insert({ ...patch, sort_order: last + 1 });
      if (error) return error.code === "23505" ? "Nama ini sudah dipakai habit lain yang lagi kamu kurangi." : FAILED;
      await reload();
      return null;
    },
    [db, reload],
  );

  const reorder = useCallback(
    async (ids: string[]) => {
      const order = new Map(ids.map((id, i) => [id, i + 1]));
      const changed = latest.current.habits.filter((h) => order.has(h.id) && order.get(h.id) !== h.sort_order);
      version.current++;
      setData((d) => ({
        ...d,
        habits: d.habits.map((h) => ({ ...h, sort_order: order.get(h.id) ?? h.sort_order })).sort((a, b) => a.sort_order - b.sort_order),
      }));
      const results = await Promise.all(changed.map((h) => db.from("habits").update({ sort_order: order.get(h.id)! }).eq("id", h.id)));
      if (results.some((r) => r.error)) {
        toast(FAILED);
        await reload();
      }
    },
    [db, reload, toast],
  );

  const saveProfile = useCallback(
    async (patch: Partial<Profile>) => {
      const { error } = await db.from("profiles").update(patch).eq("user_id", latest.current.profile.user_id);
      toast(error ? FAILED : "Tersimpan.");
      if (!error) await reload();
      return !error;
    },
    [db, reload, toast],
  );

  useEffect(() => {
    try {
      setTimer(JSON.parse(localStorage.getItem(TIMER_KEY) ?? "null"));
    } catch {
      localStorage.removeItem(TIMER_KEY);
    }
  }, []);
  const keepTimer = useCallback((next: Timer | null) => {
    setTimer(next);
    if (next) localStorage.setItem(TIMER_KEY, JSON.stringify(next));
    else localStorage.removeItem(TIMER_KEY);
  }, []);
  const stopTimer = useCallback(() => {
    if (!timer) return;
    const delta = Math.floor((Date.now() - timer.startedAt) / 60_000);
    keepTimer(null);
    if (delta < 1) return toast("Belum semenit, jadi belum dicatat.");
    send({ kind: "add", habit_id: timer.habitId, date: timer.date, delta });
    toast(`${delta} menit dicatat.`);
  }, [timer, keepTimer, send, toast]);
  const startTimer = useCallback(
    (habitId: string) => {
      stopTimer();
      keepTimer({ habitId, date: latest.current.today, startedAt: Date.now() });
    },
    [stopTimer, keepTimer],
  );

  const store = useMemo<Store>(
    () => ({ ...data, send, quickLog, freeze, saveHabit, reorder, saveProfile, toast, timer, startTimer, stopTimer }),
    [data, send, quickLog, freeze, saveHabit, reorder, saveProfile, toast, timer, startTimer, stopTimer],
  );
  return (
    <Context.Provider value={store}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-28 z-[60] flex justify-center lg:bottom-8">
        {message && (
          <p
            key={message.key}
            className="flex max-w-md animate-in items-center gap-3 rounded-card border bg-card px-5 py-3 font-semibold shadow-lg fade-in-0 slide-in-from-bottom-4"
          >
            {message.animation && <Animasi id={message.animation} pot={data.profile.pot} className="-my-1 size-16 shrink-0" />}
            {message.text}
          </p>
        )}
      </div>
    </Context.Provider>
  );
}

export const findLog = (logs: HabitLog[], habitId: string, date: LocalDate) =>
  logs.find((l) => l.habit_id === habitId && l.date === date);

/** Ringkasan pohon dan hari ini, dipakai kartu pohon di beberapa layar. */
export function useTree() {
  const { habits, logs, today, profile } = useData();
  return useMemo(() => {
    const active = habits.filter((h) => h.polarity === "build" && !h.archived_at);
    const due = active.filter((h) => isScheduled(h, today));
    const counted = due.filter((h) => findLog(logs, h.id, today)?.status !== "freeze");
    const reached = counted.filter((h) => isReached(h, findLog(logs, h.id, today))).length;
    const activeDays = countActiveDays(habits, logs);
    const allDone = counted.length > 0 && reached === counted.length;
    const mood = allDone ? "merayakan" : isWaiting(active, logs, today, profile.timezone) ? "menunggu" : "diam";
    return { active, due, total: counted.length, reached, allDone, activeDays, mood, ...treeStage(activeDays) } as const;
  }, [habits, logs, today, profile.timezone]);
}
