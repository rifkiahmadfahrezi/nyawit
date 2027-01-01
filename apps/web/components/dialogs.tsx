"use client";

import { MAX_TOKENS, STAGE_NAMES, consistency } from "@nyawit/core";
import { useState } from "react";
import { findLog, useData, useTree } from "@/components/data";
import { Icon } from "@/components/icon";
import { Sawit } from "@/components/sawit";
import { Button } from "@/components/ui/button";
import { DialogModal as Modal } from "@/components/ui/dialog-modal";
import { NumberField } from "@/components/ui/number-field";
import { TextareaField } from "@/components/ui/textarea-field";
import type { HabitRow } from "@/lib/load";
import { cn } from "@/lib/utils";

/** Mengubah jumlah hari ini. Yang dikirim selisihnya, supaya input dari perangkat lain tidak tertimpa. */
export function AmountDialog({ habit, onClose }: { habit: HabitRow; onClose: () => void }) {
  const { logs, today, send } = useData();
  const current = findLog(logs, habit.id, today)?.value ?? 0;
  const [value, setValue] = useState<number | undefined>(current);
  return (
    <Modal open setOpen={onClose} title={habit.name}>
      <form
        className="flex flex-col gap-4 p-1"
        onSubmit={(event) => {
          event.preventDefault();
          const delta = (value ?? 0) - current;
          if (delta) send({ kind: "add", habit_id: habit.id, date: today, delta });
          onClose();
        }}
      >
        <NumberField label={`Jumlah hari ini${habit.unit ? ` (${habit.unit})` : ""}`} decimal={false} min={0} max={100000} value={value} onValueChange={setValue} autoFocus />
        <Button type="submit">Simpan</Button>
      </form>
    </Modal>
  );
}

export function NoteDialog({ habit, onClose }: { habit: HabitRow; onClose: () => void }) {
  const { logs, today, send } = useData();
  const [note, setNote] = useState(findLog(logs, habit.id, today)?.note ?? "");
  return (
    <Modal open setOpen={onClose} title="Catatan hari ini">
      <form
        className="flex flex-col gap-4 p-1"
        onSubmit={(event) => {
          event.preventDefault();
          send({ kind: "note", habit_id: habit.id, date: today, note: note.trim() || null });
          onClose();
        }}
      >
        <TextareaField label="Gimana tadi?" maxLength={500} showCount rows={4} value={note} onChange={(event) => setNote(event.target.value)} autoFocus />
        <Button type="submit">Simpan</Button>
      </form>
    </Modal>
  );
}

export function FreezeDialog({ habit, tokens, onClose }: { habit: HabitRow; tokens: number; onClose: () => void }) {
  const { freeze } = useData();
  const [busy, setBusy] = useState(false);
  return (
    <Modal open setOpen={onClose} title="Pakai Hari Bebas untuk hari ini?">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-18 items-center justify-center rounded-full bg-freeze text-freeze-text">
          <Icon name="snow" className="size-9" />
        </span>
        <p className="text-[15px] text-muted-foreground">Streak-mu tetap aman, kamu boleh istirahat hari ini.</p>
        <p className="flex w-full justify-between rounded-button bg-freeze px-4 py-3 text-[15px] font-bold text-freeze-text tabular-nums">
          <span>Hari Bebas tersisa</span>
          <span>
            {tokens} dari {MAX_TOKENS}, nanti jadi {tokens - 1}
          </span>
        </p>
        <p className="text-[13px] text-muted-foreground">Di kalender, hari ini ditandai Hari Bebas, bukan selesai.</p>
        <Button
          className="w-full"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await freeze(habit.id);
            onClose();
          }}
        >
          {busy ? "Sebentar…" : "Pakai"}
        </Button>
        <Button variant="ghost" className="w-full" onClick={onClose}>
          Batal
        </Button>
      </div>
    </Modal>
  );
}

const STAGE_TEXT = [
  "Masih bibit, masih lucu-lucunya. Satu hari aktif sudah bikin dia senang.",
  "Mulai berdaun. Nggak usah buru-buru, sawit juga nggak buru-buru.",
  "Pelan-pelan tapi stabil. Terus begini, pohonmu bisa mulai berbuah.",
  "Sudah berbuah. Ternyata telaten ada hasilnya.",
  "Rimbun dan lebat. Tetangga mulai nanya pupuknya apa.",
  "Sudah dewasa. Potnya mulai sesak, tapi dia nggak ngeluh.",
  "Sudah jadi sawit besar. Duduk dulu di bawahnya, kamu pantas ngadem.",
];

export function stageHint(stage: number, daysToNext: number | null): string {
  return daysToNext === null ? "Tahap paling tinggi. Mantap." : `${daysToNext} hari aktif lagi jadi ${STAGE_NAMES[stage]!.toLowerCase()}`;
}

export function TreeDialog({ onClose }: { onClose: () => void }) {
  const { profile, logs, today } = useData();
  const tree = useTree();
  const percent = consistency(tree.active, logs, today, profile.timezone);
  const name = STAGE_NAMES[tree.stage - 1]!;
  return (
    <Modal open setOpen={onClose} title={name}>
      <div className="flex flex-col items-center gap-4 text-center">
        <Sawit stage={tree.stage} pot={profile.pot} mood={tree.mood} label={`Maskot pohon sawit, ${name}`} className="w-56" />
        <p>
          <span className="text-4xl font-extrabold text-primary-dark tabular-nums">{tree.activeDays}</span>{" "}
          <span className="text-[15px] text-muted-foreground">hari aktif</span>
        </p>
        <ol className="grid w-full grid-cols-7 gap-1">
          {STAGE_NAMES.map((stageName, i) => (
            <li key={stageName} aria-current={i + 1 === tree.stage ? "step" : undefined}>
              <span className={cn("block h-2 rounded-full", i < tree.stage ? "bg-bar" : "bg-track")} />
              <span className={cn("mt-1.5 flex justify-center text-[11px] leading-[14px] whitespace-nowrap text-muted-foreground", i + 1 === tree.stage ? "font-bold text-primary-dark" : "max-sm:sr-only")}>
                {stageName.replace(/^(Pohon|Sawit) /, "").replace(/^./, (c) => c.toUpperCase())}
              </span>
            </li>
          ))}
        </ol>
        <p className="w-full rounded-card bg-tint px-5 py-4 text-left text-[15px] font-semibold">
          {STAGE_TEXT[tree.stage - 1]} {tree.daysToNext !== null && `${stageHint(tree.stage, tree.daysToNext)}.`}
        </p>
        <p className="text-[13px] text-muted-foreground">
          {percent !== null && `Konsistensi 30 hari terakhir ${percent}%. `}Hari aktif adalah hari dengan minimal satu habit tercapai. Bolong sehari nggak bikin pohonmu
          mengecil.
        </p>
      </div>
    </Modal>
  );
}
