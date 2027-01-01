import { EXPORT_OPTIONS, exportFile } from "@nyawit/data";
import { useState } from "react";
import { View } from "react-native";
import { useData, useTree } from "../../data";
import { shareFile } from "../../export-file";
import { Sawit } from "../../sawit";
import { supabase } from "../../supabase";
import { useTheme } from "../../theme";
import { BackHeader, Button, RadioRow, Screen, Txt } from "../../ui";

export default function ExportData() {
  const theme = useTheme();
  const { profile, habits, toast } = useData();
  const tree = useTree();
  const [format, setFormat] = useState<keyof typeof EXPORT_OPTIONS>("json");
  const [habitId, setHabitId] = useState(habits[0]?.id);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      await shareFile(await exportFile(supabase, format === "csv" ? habitId : undefined));
    } catch {
      toast("Belum bisa export. Cek internetmu, lalu coba lagi.");
    }
    setBusy(false);
  }

  return (
    <Screen>
      <BackHeader>
        <Txt size="title" accessibilityRole="header">
          Export Data
        </Txt>
      </BackHeader>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 12, borderRadius: 20, borderWidth: 1, borderColor: theme.tintBorder, backgroundColor: theme.tint }}>
        <Sawit stage={tree.stage} pot={profile.pot} size={88} label="Maskot pohon sawit" />
        <Txt size="strong" color={theme.primaryDark} style={{ flex: 1 }}>
          Simpan salinan datamu kapan saja.
        </Txt>
      </View>
      <View accessibilityRole="radiogroup" accessibilityLabel="Format" style={{ gap: 8 }}>
        <Txt size="strong">Format</Txt>
        <RadioRow label="JSON" detail={EXPORT_OPTIONS.json} checked={format === "json"} onPress={() => setFormat("json")} />
        {habits.length > 0 && <RadioRow label="CSV per habit" detail={EXPORT_OPTIONS.csv} checked={format === "csv"} onPress={() => setFormat("csv")} />}
      </View>
      {format === "csv" && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Habit" style={{ gap: 8 }}>
          <Txt size="strong">Habit</Txt>
          {habits.map((habit) => (
            <RadioRow key={habit.id} label={habit.name} checked={habit.id === habitId} onPress={() => setHabitId(habit.id)} />
          ))}
        </View>
      )}
      <Button icon="export" label={busy ? "Menyiapkan…" : "Simpan atau bagikan"} disabled={busy} onPress={run} />
    </Screen>
  );
}
