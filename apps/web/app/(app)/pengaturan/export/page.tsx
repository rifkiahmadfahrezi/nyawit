"use client";

import { habitCsv } from "@nyawit/core";
import { useState } from "react";
import { useData, useTree } from "@/components/data";
import { Icon } from "@/components/icon";
import { Sawit } from "@/components/sawit";
import { BackHeader } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { FieldRadio } from "@/components/ui/field-radio";
import { SelectField } from "@/components/ui/select-field";
import { loadAppData } from "@nyawit/data";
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
      const db = supabaseBrowser();
      const [data, reminders] = await Promise.all([loadAppData(db), db.from("habit_reminders").select("*")]);
      if (!data || reminders.error) throw new Error("gagal memuat");
      if (format === "json") {
        const content = {
          versi: 1,
          diekspor: new Date().toISOString(),
          profil: data.profile,
          habit: data.habits,
          riwayat: data.logs,
          pengingat: reminders.data,
        };
        download(`nyawit-${data.today}.json`, "application/json", JSON.stringify(content, null, 2));
      } else {
        const habit = data.habits.find((h) => h.id === habitId)!;
        const slug = habit.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "habit";
        // BOM supaya Excel membaca UTF-8 dengan benar.
        download(`nyawit-${slug}-${data.today}.csv`, "text/csv;charset=utf-8", `\uFEFF${habitCsv(habit, data.logs)}`);
      }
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
          { value: "json", label: "JSON", description: "Satu file berisi profil, semua habit, riwayat, dan pengingat." },
          { value: "csv", label: "CSV per habit", description: "Riwayat satu habit, untuk dilihat di spreadsheet.", disabled: !habits.length },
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
