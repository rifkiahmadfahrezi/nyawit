"use client";

import { type FormEvent, useState } from "react";
import { HabitIcon, Icon } from "@/components/icon";
import { PotPicker } from "@/components/pot-picker";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import type { Pot } from "@nyawit/data";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { cn } from "@/lib/utils";

const MINI = ["none", "done", "done", "partial", "done", "done", "none", "done", "done", "done", "done", "done", "done", "none", "done"];
const STEPS = [
  {
    title: "Buat habit apa saja",
    text: "Minum air, baca buku, olahraga, atau kebiasaan barumu sendiri.",
    art: (
      <span className="flex -space-x-1.5">
        <HabitIcon habit={{ icon: "drop", color: "biru" }} className="size-9 rounded-full" />
        <HabitIcon habit={{ icon: "book", color: "kuning" }} className="size-9 rounded-full" />
        <HabitIcon habit={{ icon: "dumbbell", color: "merah" }} className="size-9 rounded-full" />
      </span>
    ),
  },
  {
    title: "Tandai tiap hari",
    text: "Satu ketukan cukup. Lewat sehari pun tidak apa-apa.",
    art: (
      <span className="flex size-12 items-center justify-center rounded-full bg-[#3E7A4C] text-white">
        <Icon name="check" className="size-7" strokeWidth={2.6} />
      </span>
    ),
  },
  {
    title: "Lihat progresmu",
    text: "Kalender, streak, dan pohonmu menunjukkan seberapa jauh kamu sudah jalan.",
    art: (
      <span className="grid grid-cols-5 gap-1">
        {MINI.map((s, i) => (
          <span key={i} className={cn("size-3 rounded-[4px]", s === "done" ? "bg-bar" : s === "partial" ? "bg-partial" : "bg-track")} />
        ))}
      </span>
    ),
  },
];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [pot, setPot] = useState<Pot>("kuning");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return setError("Kasih tahu namamu dulu, ya.");
    setBusy(true);
    const db = supabaseBrowser();
    const { data } = await db.auth.getUser();
    const { error } = await db.from("profiles").insert({
      user_id: data.user?.id,
      name: name.trim(),
      pot,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Jakarta",
    });
    // 23505: profil sudah dibuat dari tab atau perangkat lain.
    if (!error || error.code === "23505") return location.assign("/");
    setError("Belum kesimpan. Cek internetmu, lalu coba lagi.");
    setBusy(false);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <p className="sr-only">Langkah {step + 1} dari 2</p>
      <div aria-hidden className="flex justify-center gap-1.5">
        {[0, 1].map((i) => (
          <span key={i} className={cn("h-2 rounded-full", i === step ? "w-6 bg-bar" : "w-2 bg-muted-ring/50")} />
        ))}
      </div>
      {step === 0 ? (
        <>
          <header>
            <h1 className="text-[28px] leading-[34px] font-extrabold">Tiga langkah, tanpa ribet</h1>
            <p className="mt-2 text-muted-foreground">Kamu cuma perlu tandai tiap hari. Sisanya kami urus.</p>
          </header>
          <ul className="flex flex-col gap-3">
            {STEPS.map(({ title, text, art }) => (
              <li key={title} className="flex items-center gap-4 rounded-card border bg-card p-3">
                <span aria-hidden className="flex h-20 w-24 shrink-0 items-center justify-center rounded-button bg-tint">
                  {art}
                </span>
                <span>
                  <span className="block text-base font-bold">{title}</span>
                  <span className="block text-sm leading-5 font-normal text-muted-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <Button onClick={() => setStep(1)}>Lanjut</Button>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="flex flex-col gap-6">
          <h1 className="text-[28px] leading-[34px] font-extrabold">Kenalan dulu, yuk</h1>
          <TextField label="Panggil kamu siapa?" placeholder="mis. Rifki" autoComplete="given-name" maxLength={80} autoFocus value={name} error={error} onChange={(event) => setName(event.target.value)} />
          <PotPicker value={pot} onChange={setPot} />
          <Button type="submit" disabled={busy}>
            {busy ? "Sebentar…" : "Mulai menanam"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setStep(0)}>
            Kembali
          </Button>
        </form>
      )}
    </main>
  );
}
