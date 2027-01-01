"use client";

import { useState } from "react";
import { useData, useTree } from "@/components/data";
import { Icon } from "@/components/icon";
import { Sawit } from "@/components/sawit";
import { BackHeader } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { FieldRadio } from "@/components/ui/field-radio";
import { SelectField } from "@/components/ui/select-field";
import { EXPORT_OPTIONS, exportFile } from "@nyawit/data";
import { supabaseBrowser } from "@/lib/supabase-browser";

function download(name: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ExportData() {
  const { profile, habits, toast } = useData();
  const tree = useTree();
  const [format, setFormat] = useState("json");
  const [habitId, setHabitId] = useState(habits[0]?.id ?? "");
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const file = await exportFile(supabaseBrowser(), format === "csv" ? habitId : undefined);
      download(file.name, `${file.type};charset=utf-8`, file.content);
      toast("Datamu sudah diunduh.");
    } catch {
      toast("Belum bisa export. Cek internetmu, lalu coba lagi.");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5">
      <BackHeader href="/pengaturan">Export Data</BackHeader>
      <div className="flex items-center gap-4 rounded-[20px] border border-tint-border bg-tint p-3">
        <Sawit stage={tree.stage} pot={profile.pot} label="Maskot pohon sawit" className="w-24 shrink-0" />
        <p className="text-base font-semibold text-primary-dark">Unduh salinan datamu kapan saja.</p>
      </div>
      <FieldRadio
        label="Format"
        asCard
        legendClassName="text-sm! font-bold"
        value={format}
        onValueChange={(value) => setFormat(String(value))}
        options={[
          { value: "json", label: "JSON", description: EXPORT_OPTIONS.json },
          { value: "csv", label: "CSV per habit", description: EXPORT_OPTIONS.csv, disabled: !habits.length },
        ]}
      />
      {format === "csv" && <SelectField label="Habit" value={habitId} onValueChange={setHabitId} options={habits.map((h) => ({ value: h.id, label: h.name }))} />}
      <Button onClick={run} disabled={busy}>
        <Icon name="export" />
        {busy ? "Menyiapkan…" : "Unduh"}
      </Button>
    </div>
  );
}
