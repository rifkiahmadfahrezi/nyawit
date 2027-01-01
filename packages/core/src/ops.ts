import type { LocalDate } from "./date.ts";
import type { HabitLog } from "./habit.ts";

/** Aksi check-in. Jumlah dan durasi mengirim perubahannya (`add`), sisanya nilai terakhir menang. */
export type Op = { id: string; habit_id: string; date: LocalDate } & (
  | { kind: "add"; delta: number }
  | { kind: "set"; value: number }
  | { kind: "note"; note: string | null }
);

/** Quick Log. `habit_id` hanya dipakai server kalau namanya belum ada. */
export type QuickLogOp = { id: string; habit_id: string; date: LocalDate; kind: "quick_log"; name: string };

/** Menerapkan aksi sesuai urutan. Tiap ID diproses tepat satu kali; input tidak diubah. */
export function applyOps(
  logs: HabitLog[],
  ops: Op[],
  processed: Iterable<string> = [],
): { logs: HabitLog[]; processed: Set<string> } {
  const key = (x: { habit_id: string; date: LocalDate }) => `${x.habit_id}|${x.date}`;
  const byKey = new Map(logs.map((l) => [key(l), l]));
  const done = new Set(processed);

  for (const op of ops) {
    if (done.has(op.id)) continue;
    done.add(op.id);
    const log = byKey.get(key(op)) ?? { habit_id: op.habit_id, date: op.date, value: 0, status: "done" as const, note: null };
    if (op.kind === "note") byKey.set(key(op), { ...log, note: op.note });
    else {
      const value = op.kind === "add" ? log.value + op.delta : op.value;
      byKey.set(key(op), { ...log, value: Math.max(0, value), status: "done" });
    }
  }
  return { logs: [...byKey.values()], processed: done };
}
