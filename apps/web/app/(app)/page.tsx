"use client";

import { STAGE_NAMES } from "@nyawit/core";
import { formatDate, stageHint } from "@nyawit/data";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useData, useTree } from "@/components/data";
import { TreeDialog } from "@/components/dialogs";
import { HabitCard } from "@/components/habit-card";
import { Icon } from "@/components/icon";
import { Sawit } from "@/components/sawit";
import { Bar, Card } from "@/components/ui-bits";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const IDEAS = ["Minum air putih", "Jalan 15 menit", "Tidur lebih awal"];

export default function HariIni() {
  const { profile, today } = useData();
  const tree = useTree();
  const heading = (
    <header>
      <p className="text-[13px] leading-[18px] font-normal text-muted-foreground">
        {formatDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </p>
      <h1 className="text-[28px] leading-[34px] font-extrabold break-words">Halo, {profile.name}</h1>
    </header>
  );

  if (!tree.active.length) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        {heading}
        <div className="flex flex-col items-center gap-4 text-center">
          <Sawit stage={tree.stage} pot={profile.pot} label="Maskot pohon sawit" className="w-56" />
          <h2 className="text-2xl font-extrabold">Belum ada habit</h2>
          <p className="max-w-sm text-muted-foreground">Tanam kebiasaan pertamamu. Mulai dari satu yang ringan, biar pohonmu ikut tumbuh.</p>
          <ul className="flex flex-wrap justify-center gap-2">
            {IDEAS.map((idea) => (
              <li key={idea}>
                <Link href={`/habit/baru?nama=${encodeURIComponent(idea)}`} className="flex min-h-11 items-center rounded-full border bg-card px-4 font-semibold">
                  {idea}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/habit/baru" className={cn(buttonVariants(), "w-full")}>
            <Icon name="plus" />
            Tambah Habit Pertama
          </Link>
        </div>
        <QuickLog />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)] lg:items-start lg:gap-x-8 lg:gap-y-6">
      <div className="lg:col-span-2">{heading}</div>
      <div className="lg:col-start-2 lg:row-start-2">
        <TreeCard />
      </div>

      <section aria-labelledby="hari-ini" className="flex flex-col gap-3.5 lg:col-start-1 lg:row-span-2 lg:row-start-2">
        <div>
          <div className="mb-2 flex items-baseline justify-between font-bold">
            <h2 id="hari-ini">Hari ini</h2>
            <span className="text-primary-dark tabular-nums">
              {tree.reached}/{tree.total} habit selesai
            </span>
          </div>
          <Bar ratio={tree.total ? tree.reached / tree.total : 0} track="h-2" className="bg-bar" />
        </div>
        {tree.due.length ? (
          <ul className="flex flex-col gap-2">
            {tree.due.map((habit) => (
              <HabitCard key={habit.id} habit={habit} />
            ))}
          </ul>
        ) : (
          <Card className="text-muted-foreground">Nggak ada jadwal hari ini. Nikmati liburnya.</Card>
        )}
        <Link href="/habit/baru" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
          <Icon name="plus" />
          Tambah habit
        </Link>
      </section>

      <div className="lg:col-start-2 lg:row-start-3">
        <QuickLog />
      </div>
    </div>
  );
}

function TreeCard() {
  const { profile } = useData();
  const tree = useTree();
  const [open, setOpen] = useState(false);
  const name = STAGE_NAMES[tree.stage - 1]!;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "flex w-full items-center gap-2 rounded-[20px] border border-tint-border bg-tint py-1.5 pr-3 pl-1.5 text-left lg:flex-col lg:px-6 lg:pt-4 lg:pb-6 lg:text-center",
          tree.allDone && "border-amber-border bg-amber-tint",
        )}
      >
        <Sawit stage={tree.stage} pot={profile.pot} mood={tree.mood} reached={tree.reached} label={`Maskot pohon sawit, ${name}`} className="w-26 shrink-0 lg:w-60" />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 lg:items-center">
          <span className="text-lg leading-6 font-extrabold lg:text-xl">{tree.allDone ? "Selesai semua!" : name}</span>
          <span aria-hidden className="flex gap-1">
            {STAGE_NAMES.map((stage, i) => (
              <span key={stage} className={cn("h-1.5 w-5 rounded-full lg:w-8", i >= tree.stage ? "bg-foreground/12" : tree.allDone ? "bg-amber" : "bg-bar")} />
            ))}
          </span>
          <span className="text-[13px] leading-[18px] font-normal text-muted-foreground">
            {tree.allDone
              ? `Pohonmu lagi senang. Sampai besok, ${profile.name}.`
              : tree.mood === "menunggu"
                ? "Pohonmu nungguin, tapi santai aja. Satu habit juga cukup."
                : stageHint(tree.stage, tree.daysToNext)}
          </span>
        </span>
        <Icon name="right" className="size-5 text-muted-foreground lg:hidden" />
      </button>
      {open && <TreeDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function QuickLog() {
  const { habits, quickLog } = useData();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("nama") as HTMLInputElement;
    const name = input.value.trim();
    if (!name) return;
    setBusy(true);
    // Dikosongkan sebelum menunggu server, supaya ketikan berikutnya tidak ikut terhapus.
    input.value = "";
    const ok = await quickLog(name);
    if (!ok && !input.value) input.value = name;
    setBusy(false);
  }

  return (
    <Card>
      <h2 className="font-bold">Quick Log</h2>
      <p id="quick-log-hint" className="mt-0.5 mb-3 text-[13px] leading-[18px] font-normal text-muted-foreground">
        Buat kebiasaan yang mau kamu kurangi. Catat aja, nggak ada yang marah.
      </p>
      <form onSubmit={submit} className="flex gap-2">
        <Input name="nama" aria-label="Kebiasaan yang kejadian" aria-describedby="quick-log-hint" placeholder="mis. makan junk food" list="habit-avoid" maxLength={80} required autoComplete="off" />
        <datalist id="habit-avoid">
          {habits
            .filter((h) => h.polarity === "avoid")
            .map((h) => (
              <option key={h.id} value={h.name} />
            ))}
        </datalist>
        <Button type="submit" variant="outline" disabled={busy}>
          Catat
        </Button>
      </form>
    </Card>
  );
}
