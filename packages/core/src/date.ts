/** Tanggal lokal pengguna, `YYYY-MM-DD`. Jangan diturunkan dari timestamp UTC. */
export type LocalDate = string;

const DAY_MS = 86_400_000;

// Aritmetika kalender murni: UTC dipakai hanya supaya DST tidak ikut campur.
const toMs = (date: LocalDate) => Date.parse(`${date}T00:00:00Z`);
const fromMs = (ms: number): LocalDate => new Date(ms).toISOString().slice(0, 10);

export function isLocalDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = toMs(value);
  return !Number.isNaN(ms) && fromMs(ms) === value;
}

export const addDays = (date: LocalDate, days: number): LocalDate => fromMs(toMs(date) + days * DAY_MS);

export const daysBetween = (from: LocalDate, to: LocalDate): number => (toMs(to) - toMs(from)) / DAY_MS;

/** 1 = Senin sampai 7 = Minggu. */
export const isoWeekday = (date: LocalDate): number => new Date(toMs(date)).getUTCDay() || 7;

/** Tanggal hari ini di zona waktu pengguna, misalnya `Asia/Jakarta`. */
export function todayIn(timeZone: string, now: Date = new Date()): LocalDate {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Bulan sebelum atau sesudah `month`, format `YYYY-MM`. */
export function addMonths(month: string, months: number): string {
  const [year, index] = month.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(year, index - 1 + months, 1)).toISOString().slice(0, 7);
}

/** Kalender satu bulan, satu baris per minggu mulai Senin. `null` untuk sel di luar bulan itu. */
export function monthWeeks(month: string): (LocalDate | null)[][] {
  const first = `${month}-01`;
  const offset = isoWeekday(first) - 1;
  const length = daysBetween(first, `${addMonths(month, 1)}-01`);
  return Array.from({ length: Math.ceil((offset + length) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const index = week * 7 + day - offset;
      return index < 0 || index >= length ? null : addDays(first, index);
    }),
  );
}
