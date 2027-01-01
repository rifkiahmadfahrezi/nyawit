import { HugeiconsIcon } from "@hugeicons/react";
import { HABIT_ICONS, ICONS, type IconName } from "@nyawit/data";
import { cn } from "@/lib/utils";

export function Icon({ name, className, strokeWidth = 2 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return <HugeiconsIcon icon={ICONS[name]} strokeWidth={strokeWidth} aria-hidden className={cn("size-6 shrink-0", className)} />;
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
