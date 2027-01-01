"use client";

import { type HabitInput, validateHabit } from "@nyawit/core";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useData } from "@/components/data";
import { HABIT_ICONS, Icon, type IconName, TONES } from "@/components/icon";
import { BackHeader, Segmented } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { NumberField } from "@/components/ui/number-field";
import { TextField } from "@/components/ui/text-field";
import { dayName } from "@/lib/format";
import type { HabitRow } from "@/lib/load";

const TONE_NAMES = { hijau: "Hijau", biru: "Biru", kuning: "Kuning", merah: "Merah", ungu: "Ungu" };

export function HabitForm({ habit, initialName = "" }: { habit?: HabitRow; initialName?: string }) {
  const router = useRouter();
  const { saveHabit, toast } = useData();
  const avoid = habit?.polarity === "avoid";
  const back = habit ? `/habit/${habit.id}` : "/habit";

  const [name, setName] = useState(habit?.name ?? initialName);
  const [icon, setIcon] = useState(habit?.icon ?? "leaf");
  const [color, setColor] = useState(habit?.color ?? "hijau");
  const [type, setType] = useState(habit?.type ?? "boolean");
  const [target, setTarget] = useState<number | undefined>(habit?.target_value ?? undefined);
  const [unit, setUnit] = useState(habit?.type === "count" ? (habit.unit ?? "") : "");
  const [frequency, setFrequency] = useState(habit?.frequency ?? "daily");
  const [days, setDays] = useState(habit?.frequency_days ?? [1, 2, 3, 4, 5]);
  const [errors, setErrors] = useState<Partial<Record<keyof HabitInput | "form", string>>>({});
  const [busy, setBusy] = useState(false);

  async function save(patch: Parameters<typeof saveHabit>[1], message: string, to: string) {
    setBusy(true);
    const error = await saveHabit(habit?.id ?? null, patch);
    setBusy(false);
    if (error) return setErrors({ form: error });
    toast(message);
    router.push(to);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const input: HabitInput = {
      name: name.trim(),
      type,
      polarity: habit?.polarity ?? "build",
      target_value: type === "boolean" ? null : (target ?? null),
      unit: type === "boolean" ? null : type === "duration" ? "menit" : unit.trim(),
      frequency,
      frequency_days: frequency === "custom" ? [...days].sort() : null,
    };
    const problems = validateHabit(input);
    setErrors(problems);
    if (Object.keys(problems).length) return;
    void save({ ...input, icon, color }, habit ? "Tersimpan." : "Habit baru ditanam.", habit ? back : "/");
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto flex max-w-xl flex-col gap-5">
      <BackHeader href={back} icon="close">
        {habit ? "Edit Habit" : "Habit Baru"}
      </BackHeader>
      <TextField label="Nama habit" placeholder="mis. Minum air putih" maxLength={80} value={name} error={errors.name} onChange={(event) => setName(event.target.value)} />

      <fieldset>
        <legend className="mb-2 text-sm font-bold">Ikon</legend>
        <div className="grid grid-cols-6 justify-items-center gap-2">
          {Object.entries(HABIT_ICONS).map(([key, label]) => (
            <label
              key={key}
              title={label}
              className="flex size-12 cursor-pointer items-center justify-center rounded-[14px] border-2 bg-card text-muted-foreground has-checked:border-primary has-checked:bg-tint has-checked:text-primary-dark has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input type="radio" name="ikon" className="sr-only" aria-label={label} checked={icon === key} onChange={() => setIcon(key)} />
              <Icon name={key as IconName} className="size-[22px]" />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-bold">Warna</legend>
        <div className="flex gap-3">
          {TONES.map((tone) => (
            <label
              key={tone}
              data-tone={tone}
              title={TONE_NAMES[tone]}
              className="group flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-transparent has-checked:border-tone-dot has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
            >
              <input type="radio" name="warna" className="peer sr-only" aria-label={TONE_NAMES[tone]} checked={color === tone} onChange={() => setColor(tone)} />
              <span className="flex size-8.5 items-center justify-center rounded-full bg-tone-dot text-[#232620] *:opacity-0 peer-checked:*:opacity-100">
                <Icon name="check" className="size-5" />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {!avoid && (
        <>
          <Segmented label="Tipe habit" name="tipe" value={type} onChange={setType} options={[["boolean", "Ya/tidak"], ["count", "Hitungan"], ["duration", "Durasi"]]} />
          {type !== "boolean" && (
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-3">
              <NumberField label="Target" decimal={false} min={1} max={100000} clampOnBlur={false} value={target} onValueChange={setTarget} error={errors.target_value} />
              <TextField label="Satuan" placeholder="mis. gelas" maxLength={20} disabled={type === "duration"} value={type === "duration" ? "menit" : unit} error={errors.unit} onChange={(event) => setUnit(event.target.value)} />
            </div>
          )}
          <Segmented label="Frekuensi" name="frekuensi" value={frequency} onChange={setFrequency} options={[["daily", "Harian"], ["custom", "Hari tertentu"]]} />
          {frequency === "custom" && (
            <fieldset>
              <legend className="sr-only">Hari</legend>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                  <label
                    key={day}
                    className="flex size-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] bg-card text-[13px] font-semibold has-checked:border-primary has-checked:bg-tint has-checked:font-bold has-checked:text-primary-dark has-focus-visible:outline-2 has-focus-visible:outline-primary"
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={days.includes(day)}
                      onChange={() => setDays(days.includes(day) ? days.filter((d) => d !== day) : [...days, day])}
                    />
                    {dayName(day)}
                  </label>
                ))}
              </div>
              {errors.frequency_days && (
                <p role="alert" className="mt-2 text-sm text-danger-text">
                  {errors.frequency_days}
                </p>
              )}
            </fieldset>
          )}
          {habit && <p className="text-[13px] leading-[18px] font-normal text-muted-foreground">Mengubah tipe, target, atau jadwal ikut menghitung ulang streak dari riwayat lama.</p>}
        </>
      )}

      {errors.form && (
        <p role="alert" className="rounded-button border border-destructive px-4 py-3">
          {errors.form}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Sebentar…" : "Simpan Habit"}
      </Button>
      {habit && !habit.archived_at && (
        <Button
          type="button"
          variant="destructive"
          disabled={busy}
          onClick={() => save({ archived_at: new Date().toISOString() }, "Diarsipkan. Riwayatnya tetap ada.", "/habit")}
        >
          <Icon name="archive" />
          Arsipkan Habit
        </Button>
      )}
    </form>
  );
}
