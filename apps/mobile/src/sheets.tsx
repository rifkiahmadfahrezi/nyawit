import { MAX_TOKENS } from "@nyawit/core";
import type { HabitRow } from "@nyawit/data";
import { type ComponentRef, useRef, useState } from "react";
import { TextInput, View } from "react-native";
import { useData } from "./data";
import { useSheet } from "./motion";
import { useTheme } from "./theme";
import { Button, Field, Icon, Sheet, Txt } from "./ui";

/** Mengubah jumlah hari ini. Yang dikirim selisihnya, supaya input dari perangkat lain tidak tertimpa. */
export function AmountSheet({ habit, current, onClose }: { habit: HabitRow; current: number; onClose: () => void }) {
  const sheet = useSheet(onClose);
  const { today, send } = useData();
  const [text, setText] = useState(String(current));
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  function save() {
    if (!sheet.close()) return;
    const delta = Math.min(100_000, Number(text || 0)) - current;
    if (delta) send({ kind: "add", habit_id: habit.id, date: today, delta });
  }
  return (
    <Sheet title={habit.name} sheet={sheet} onShow={() => input.current?.focus()}>
      <Field
        ref={input}
        label={`Jumlah hari ini${habit.unit ? ` (${habit.unit})` : ""}`}
        value={text}
        onChangeText={(next) => setText(next.replace(/\D/g, ""))}
        keyboardType="number-pad"
        maxLength={6}
        selectTextOnFocus
        onSubmitEditing={save}
      />
      <Button label="Simpan" onPress={save} />
    </Sheet>
  );
}

export function NoteSheet({ habit, current, onClose }: { habit: HabitRow; current: string; onClose: () => void }) {
  const sheet = useSheet(onClose);
  const theme = useTheme();
  const { today, send } = useData();
  const [note, setNote] = useState(current);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  function save() {
    if (!sheet.close()) return;
    send({ kind: "note", habit_id: habit.id, date: today, note: note.trim() || null });
  }
  return (
    <Sheet title="Catatan hari ini" sheet={sheet} onShow={() => input.current?.focus()}>
      <Field ref={input} label="Gimana tadi?" value={note} onChangeText={setNote} multiline maxLength={500} style={{ minHeight: 112, paddingVertical: 12, textAlignVertical: "top" }} />
      <Txt size="caption" color={theme.muted} style={{ marginTop: -8, textAlign: "right" }}>
        {note.length}/500
      </Txt>
      <Button label="Simpan" onPress={save} />
    </Sheet>
  );
}

export function FreezeSheet({ habit, tokens, onClose }: { habit: HabitRow; tokens: number; onClose: () => void }) {
  const sheet = useSheet(onClose);
  const theme = useTheme();
  const { freeze } = useData();
  const [busy, setBusy] = useState(false);
  async function use() {
    setBusy(true);
    await freeze(habit.id);
    sheet.close();
  }
  return (
    <Sheet title="Pakai Hari Bebas untuk hari ini?" sheet={sheet}>
      <View style={{ alignSelf: "center", width: 72, height: 72, alignItems: "center", justifyContent: "center", borderRadius: 36, backgroundColor: theme.freeze }}>
        <Icon name="snow" color={theme.freezeText} size={36} />
      </View>
      <Txt color={theme.muted} style={{ textAlign: "center" }}>
        Streak-mu tetap aman, kamu boleh istirahat hari ini.
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12, padding: 14, borderRadius: 12, backgroundColor: theme.freeze }}>
        <Txt size="strong" color={theme.freezeText}>
          Hari Bebas tersisa
        </Txt>
        <Txt size="strong" color={theme.freezeText}>
          {tokens} dari {MAX_TOKENS}, nanti jadi {tokens - 1}
        </Txt>
      </View>
      <Txt size="caption" color={theme.muted} style={{ textAlign: "center" }}>
        Di kalender, hari ini ditandai Hari Bebas, bukan selesai.
      </Txt>
      <Button label={busy ? "Sebentar…" : "Pakai"} disabled={busy} onPress={use} />
      <Button variant="ghost" label="Batal" onPress={sheet.close} />
    </Sheet>
  );
}
