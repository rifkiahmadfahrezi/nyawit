import { cn } from "@/lib/utils";

// Path dari desain/html, kotak 24 x 24.
const PATHS = {
  drop: "M12 3.5c3 3.8 5.5 6.6 5.5 9.7a5.5 5.5 0 0 1-11 0c0-3.1 2.5-5.9 5.5-9.7z",
  book: "M5 5.5A2 2 0 0 1 7 4h12v14H7a2 2 0 0 0-2 2V5.5zM5 20a2 2 0 0 1 2-2h12",
  dumbbell: "M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11",
  moon: "M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4",
  leaf: "M5 19c0-8 5-13 14-14 0 9-5 14-13 14zM5 19l8-8",
  pencil: "M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1z",
  clock: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0zM12 7.5V12l3 2",
  heart: "M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.5 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z",
  cup: "M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 4v1.5M12 4v1.5",
  bell: "M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15L6 16.5zM10 20a2 2 0 0 0 4 0",
  flame: "M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 1.2.9 2 1.7 2.3C10.3 8.5 10.8 5.5 12 3z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  play: "M8.5 5.5l10 6.5-10 6.5z",
  stop: "M7 7h10v10H7z",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  up: "M5 15l7-7 7 7",
  down: "M5 9l7 7 7-7",
  snow: "M12 3v18M4.6 7.5l14.8 9M19.4 7.5L4.6 16.5M9.5 4.5L12 6.5l2.5-2M9.5 19.5L12 17.5l2.5 2",
  today: "M7 4.5h10a3.5 3.5 0 0 1 3.5 3.5v9a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V8A3.5 3.5 0 0 1 7 4.5zM8 3v3M16 3v3M3.5 9.5h17M8.5 15l2.5 2.5 4.5-5",
  list: "M9 7h11M9 12h11M9 17h11M4.8 7h.01M4.8 12h.01M4.8 17h.01",
  settings: "M4 7h8.8M17.2 7H20M4 17h2.8M11.2 17H20M17.2 7a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0zM11.2 17a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0z",
  archive: "M4 5h16v4H4zM5.5 9v10h13V9M10 13h4",
  export: "M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5",
} as const;

export type IconName = keyof typeof PATHS;

export const HABIT_ICONS = {
  drop: "Tetes air", book: "Buku", dumbbell: "Barbel", moon: "Bulan", sun: "Matahari", leaf: "Daun",
  pencil: "Pensil", clock: "Jam", heart: "Hati", cup: "Cangkir", bell: "Lonceng", flame: "Api",
} as const satisfies Partial<Record<IconName, string>>;

export const TONES = ["hijau", "biru", "kuning", "merah", "ungu"] as const;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-6 shrink-0", className)}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Kotak ikon habit. Warnanya dari `data-tone` di elemen ini. */
export function HabitIcon({ habit, className }: { habit: { icon: string | null; color: string | null }; className?: string }) {
  const name = habit.icon && habit.icon in HABIT_ICONS ? (habit.icon as IconName) : "leaf";
  return (
    <span
      data-tone={habit.color ?? "hijau"}
      className={cn("flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-tone-bg text-tone", className)}
    >
      <Icon name={name} className="size-[22px]" />
    </span>
  );
}
