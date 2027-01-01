"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

const LINKS = [
  ["/", "Hari Ini", "today"],
  ["/habit", "Semua Habit", "list"],
  ["/pengaturan", "Pengaturan", "settings"],
] as const;

export function Nav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-card px-2 pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-60 lg:flex-col lg:gap-1 lg:border-t-0 lg:border-r lg:px-4 lg:py-8"
    >
      <p className="mb-8 hidden px-3 font-extrabold tracking-[.34em] text-primary-dark lg:block">NYAWIT</p>
      {LINKS.map(([href, label, icon]) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 rounded-button text-xs font-semibold text-muted-foreground lg:min-h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-[15px] lg:hover:bg-tint",
              active && "font-bold text-primary-dark lg:bg-tint",
            )}
          >
            <span className={cn("flex h-7.5 w-14 items-center justify-center rounded-full lg:w-auto", active && "bg-tint lg:bg-transparent")}>
              <Icon name={icon} />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
