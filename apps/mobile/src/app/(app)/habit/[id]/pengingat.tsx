import type { Reminder } from "@nyawit/core";
import { type HabitRow, checkReminder, defaultDays, reminderDays } from "@nyawit/data";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Switch, View } from "react-native";
import { useData } from "../../../../data";
import { HabitMissing } from "../../../../habit-form";
import { FadeIn, Tap } from "../../../../motion";
import { useNotificationPermission } from "../../../../reminders";
import { useTheme } from "../../../../theme";
import { BackHeader, Button, Card, DayPicker, ErrorText, Field, HabitIcon, Screen, Txt } from "../../../../ui";

export default function Pengingat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = useData().habits.find((h) => h.id === id);
  return habit ? <Reminders habit={habit} /> : <HabitMissing />;
}

function Reminders({ habit }: { habit: HabitRow }) {
  const theme = useTheme();
  const { reminders, saveReminder, toast } = useData();
  const { permission, allow, allowExact } = useNotificationPermission();
  const own = reminders.filter((r) => r.habit_id === habit.id).sort((a, b) => a.time.localeCompare(b.time));
  // ID pengingat yang sedang diubah, atau "baru".
  const [editing, setEditing] = useState<string | null>(own.length ? null : "baru");

  const close = () => setEditing(null);
  /** Izin ditanyakan saat pengingat pertama disimpan, ketika gunanya sudah jelas. */
  const saved = () => {
    close();
    if (permission?.granted) toast("Pengingatnya disimpan.");
    else void allow({ settings: false });
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Screen>
        <BackHeader>
          <HabitIcon habit={habit} size={36} />
          <View style={{ flex: 1 }}>
            <Txt size="title" accessibilityRole="header">
              Pengingat
            </Txt>
            <Txt size="caption" color={theme.muted}>
              {habit.name}
            </Txt>
          </View>
        </BackHeader>

        {own.length > 0 && permission && !permission.granted && (
          <Card style={{ gap: 12, backgroundColor: theme.accentTint, borderColor: theme.accentBorder }}>
            <Txt>Notifikasi NYAWIT belum diizinkan, jadi pengingatnya belum bisa muncul.</Txt>
            <Button icon="bell" label="Izinkan Notifikasi" onPress={() => void allow()} />
          </Card>
        )}

        {own.map((reminder) =>
          editing === reminder.id ? (
            <Form key={reminder.id} habit={habit} reminder={reminder} others={own.filter((r) => r !== reminder)} onClose={close} onSaved={saved} />
          ) : (
            <Card key={reminder.id} style={{ flexDirection: "row", alignItems: "center", padding: 0, paddingRight: 12 }}>
              <Tap accessibilityRole="button" accessibilityLabel={`Ubah pengingat ${reminder.time}, ${reminderDays(reminder.days)}`} onPress={() => setEditing(reminder.id)} style={{ flex: 1, padding: 16 }}>
                <Txt color={reminder.enabled ? theme.text : theme.muted} style={{ fontSize: 26, lineHeight: 32, fontWeight: 800, fontVariant: ["tabular-nums"] }}>
                  {reminder.time}
                </Txt>
                <Txt size="caption" color={theme.muted}>
                  {reminderDays(reminder.days)}
                  {!reminder.enabled && ", mati"}
                </Txt>
              </Tap>
              <Switch
                accessibilityLabel={`Pengingat ${reminder.time}`}
                value={reminder.enabled}
                onValueChange={(enabled) => void saveReminder(reminder.id, { enabled })}
                trackColor={{ true: theme.primary, false: theme.ring }}
                thumbColor="#FFFFFF"
                style={{ minWidth: 48, minHeight: 48 }}
              />
            </Card>
          ),
        )}

        {editing === "baru" ? (
          <Form habit={habit} others={own} onClose={close} onSaved={saved} />
        ) : (
          <Button variant="outline" icon="plus" label="Tambah pengingat" onPress={() => setEditing("baru")} />
        )}

        {permission?.granted && !permission.exact && own.length > 0 && (
          <View style={{ gap: 4 }}>
            <Txt size="caption" color={theme.muted}>
              Biar baterai hemat, HP bisa menunda pengingat, kadang sampai NYAWIT dibuka lagi. Izinkan alarm supaya muncul pas di jamnya. Nanti ada ikon alarm kecil di atas layar.
            </Txt>
            <Button variant="ghost" icon="clock" label="Biar tepat waktu" onPress={() => void allowExact()} />
          </View>
        )}
        <Txt size="caption" color={theme.muted}>
          Kalau habitnya sudah beres, pengingat hari itu nggak muncul lagi.
        </Txt>
      </Screen>
    </KeyboardAvoidingView>
  );
}

function Form({ habit, reminder, others, onClose, onSaved }: { habit: HabitRow; reminder?: Reminder; others: Reminder[]; onClose: () => void; onSaved: () => void }) {
  const theme = useTheme();
  const { saveReminder, deleteReminder } = useData();
  const [hour, setHour] = useState(reminder?.time.slice(0, 2) ?? "08");
  const [minute, setMinute] = useState(reminder?.time.slice(3) ?? "00");
  const [days, setDays] = useState(() => (reminder ? (reminder.days ?? [1, 2, 3, 4, 5, 6, 7]) : defaultDays(habit)));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    const checked = checkReminder({ hour, minute, days }, others);
    if ("error" in checked) return setError(checked.error);
    setBusy(true);
    const ok = await saveReminder(reminder?.id ?? null, { ...checked, habit_id: habit.id, enabled: true });
    setBusy(false);
    if (ok) onSaved();
  }

  const box = { width: 76, minHeight: 64, textAlign: "center", fontSize: 30, fontWeight: 800, fontVariant: ["tabular-nums"] } as const;
  const digits = (set: (text: string) => void) => (text: string) => set(text.replace(/\D/g, ""));
  return (
    <FadeIn>
      <Card style={{ gap: 16, borderColor: theme.primary }}>
        <Txt size="strong" accessibilityRole="header" style={{ fontSize: 17 }}>
          {reminder ? "Ubah pengingat" : "Pengingat baru"}
        </Txt>
        <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 12 }}>
          <Field label="Jam" hideLabel keyboardType="number-pad" maxLength={2} selectTextOnFocus value={hour} onChangeText={digits(setHour)} style={box} />
          <Txt style={{ fontSize: 28, lineHeight: 34, fontWeight: 800 }}>:</Txt>
          <Field label="Menit" hideLabel keyboardType="number-pad" maxLength={2} selectTextOnFocus value={minute} onChangeText={digits(setMinute)} style={box} />
        </View>
        <View style={{ gap: 8 }}>
          <Txt size="strong">Hari</Txt>
          <DayPicker value={days} onChange={setDays} />
        </View>
        {error !== "" && <ErrorText>{error}</ErrorText>}
        <Button label={busy ? "Sebentar…" : "Simpan"} disabled={busy} onPress={save} />
        {(reminder || others.length > 0) && <Button variant="ghost" label="Batal" onPress={onClose} />}
        {reminder && <Button variant="danger" label="Hapus pengingat" disabled={busy} onPress={() => void deleteReminder(reminder.id)} />}
      </Card>
    </FadeIn>
  );
}
