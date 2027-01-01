"use client";

import type { IconName } from "@nyawit/data";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-card border bg-card p-4", className)}>{children}</section>;
}

/** Judul halaman dengan tombol kembali. */
export function BackHeader({ href, icon = "left", children, action }: { href: string; icon?: IconName; children: ReactNode; action?: ReactNode }) {
  return (
    <header className="-mx-2 flex min-h-16 items-center gap-1">
      <Link href={href} aria-label={icon === "close" ? "Tutup" : "Kembali"} className={buttonVariants({ variant: "ghost", size: "icon" })}>
        <Icon name={icon} className="size-6" />
      </Link>
      <h1 className="flex min-w-0 flex-1 items-center gap-2.5 text-xl font-bold break-words">{children}</h1>
      {action}
    </header>
  );
}

/** Pilihan berdampingan. Memakai radio bawaan, jadi tombol panah dan pembaca layar langsung jalan. */
export function Segmented<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string;
  name: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      <div className="flex rounded-button bg-track p-1">
        {options.map(([key, text]) => (
          <label
            key={key}
            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-[10px] px-2 text-center font-semibold text-muted-foreground has-checked:bg-card has-checked:font-bold has-checked:text-foreground has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-primary"
          >
            <input type="radio" name={name} className="sr-only" checked={value === key} onChange={() => onChange(key)} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Bar({ ratio, className, track = "h-1.5" }: { ratio: number; className?: string; track?: string }) {
  return (
    <span aria-hidden className={cn("block overflow-hidden rounded-full bg-track", track)}>
      <span
        className={cn("block h-full rounded-full transition-[width] duration-300", className)}
        style={{ width: `${Math.min(100, Math.round(ratio * 100))}%` }}
      />
    </span>
  );
}

export function StreakBadge({ streak }: { streak: number }) {
  const tone = streak >= 30 ? "bg-danger-tint text-danger-text" : streak >= 7 ? "bg-amber-tint text-amber-text" : "bg-track text-muted-foreground";
  return (
    <span aria-label={`Streak ${streak} hari`} className={cn("flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-bold tabular-nums", tone)}>
      <Icon name="flame" className="size-4" />
      {streak}
    </span>
  );
}
