import { type HabitInput, validateHabit } from "@nyawit/core";
import {
  FREQUENCY_OPTIONS, HABIT_ICONS, type HabitPatch, type HabitRow, type IconName, TONES, TONE_NAMES, TYPE_OPTIONS, dayName, draftInput, habitDraft,
} from "@nyawit/data";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, View } from "react-native";
import { useData } from "./data";
import { FadeIn, Pop, Tap } from "./motion";
import { TONE_DOTS, useTheme } from "./theme";
import { BackHeader, Button, ErrorText, Field, Icon, Screen, Segmented, Txt } from "./ui";

export function HabitForm({ habit, initialName }: { habit?: HabitRow; initialName?: string }) {
  const theme = useTheme();
  const { saveHabit, toast } = useData();
  const [draft, setDraft] = useState(() => habitDraft(habit, initialName));
  const [errors, setErrors] = useState<Partial<Record<keyof HabitInput | "form", string>>>({});
  const [busy, setBusy] = useState(false);
  const { type, days } = draft;
  const change = (patch: Partial<typeof draft>) => setDraft((old) => ({ ...old, ...patch }));

  async function save(patch: HabitPatch, message: string, done: () => void) {
    setBusy(true);
    const error = await saveHabit(habit?.id ?? null, patch);
    setBusy(false);
    if (error) return setErrors({ form: error });
    toast(message);
    done();
  }

  function submit() {
    const input = draftInput(draft, habit?.polarity);
    const problems = validateHabit(input);
    setErrors(problems);
    if (Object.keys(problems).length) return;
    void save({ ...input, icon: draft.icon, color: draft.color }, habit ? "Tersimpan." : "Habit baru ditanam.", () => router.back());
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Screen contentContainerStyle={{ gap: 20 }}>
        <BackHeader icon="close">
          <Txt size="title" accessibilityRole="header">
            {habit ? "Edit Habit" : "Habit Baru"}
          </Txt>
        </BackHeader>
        <Field label="Nama habit" placeholder="mis. Minum air putih" maxLength={80} value={draft.name} error={errors.name} onChangeText={(name) => change({ name })} />

        <View style={{ gap: 8 }}>
          <Txt size="strong">Ikon</Txt>
          <View accessibilityRole="radiogroup" accessibilityLabel="Ikon" style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 8 }}>
            {(Object.entries(HABIT_ICONS) as [IconName, string][]).map(([key, label]) => {
              const checked = draft.icon === key;
              return (
                <View key={key} style={{ width: "16.66%", alignItems: "center" }}>
                  <Tap
                    accessibilityRole="radio"
                    accessibilityLabel={label}
                    accessibilityState={{ checked }}
                    onPress={() => change({ icon: key })}
                    style={{
                      width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 14, borderWidth: 2,
                      borderColor: checked ? theme.primary : theme.border, backgroundColor: checked ? theme.tint : theme.surface,
                    }}
                  >
                    <Icon name={key} color={checked ? theme.primaryDark : theme.muted} size={22} />
                  </Tap>
                </View>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <Txt size="strong">Warna</Txt>
          <View accessibilityRole="radiogroup" accessibilityLabel="Warna" style={{ flexDirection: "row", gap: 12 }}>
            {TONES.map((tone) => (
              <Tap
                key={tone}
                accessibilityRole="radio"
                accessibilityLabel={TONE_NAMES[tone]}
                accessibilityState={{ checked: draft.color === tone }}
                onPress={() => change({ color: tone })}
                style={{ width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 24, borderWidth: 2, borderColor: draft.color === tone ? TONE_DOTS[tone] : "transparent" }}
              >
                <View style={{ width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 18, backgroundColor: TONE_DOTS[tone] }}>
                  {draft.color === tone && (
                    <Pop>
                      <Icon name="check" color="#232620" size={20} />
                    </Pop>
                  )}
                </View>
              </Tap>
            ))}
          </View>
        </View>

        {habit?.polarity !== "avoid" && (
          <>
            <Segmented label="Tipe habit" value={type} onChange={(next) => change({ type: next })} options={TYPE_OPTIONS} />
            {type !== "boolean" && (
              <FadeIn style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Field
                    label="Target"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={draft.target === undefined ? "" : String(draft.target)}
                    error={errors.target_value}
                    onChangeText={(text) => {
                      const digits = text.replace(/\D/g, "");
                      change({ target: digits ? Math.min(100_000, Number(digits)) : undefined });
                    }}
                  />
                </View>
                <View style={{ flex: 2 }}>
                  <Field
                    label="Satuan"
                    placeholder="mis. gelas"
                    maxLength={20}
                    editable={type !== "duration"}
                    value={type === "duration" ? "menit" : draft.unit}
                    error={errors.unit}
                    onChangeText={(unit) => change({ unit })}
                    style={type === "duration" && { backgroundColor: theme.track, color: theme.muted }}
                  />
                </View>
              </FadeIn>
            )}
            <Segmented label="Frekuensi" value={draft.frequency} onChange={(next) => change({ frequency: next })} options={FREQUENCY_OPTIONS} />
            {draft.frequency === "custom" && (
              <FadeIn style={{ gap: 8 }}>
                <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 8 }}>
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                    const checked = days.includes(day);
                    return (
                      <Tap
                        key={day}
                        accessibilityRole="checkbox"
                        accessibilityLabel={dayName(day)}
                        accessibilityState={{ checked }}
                        onPress={() => change({ days: checked ? days.filter((d) => d !== day) : [...days, day] })}
                        style={{
                          width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, borderWidth: checked ? 2 : 1.5,
                          borderColor: checked ? theme.primary : theme.border, backgroundColor: checked ? theme.tint : theme.surface,
                        }}
                      >
                        <Txt size="caption" color={checked ? theme.primaryDark : theme.text} style={{ fontWeight: checked ? 700 : 500 }}>
                          {dayName(day)}
                        </Txt>
                      </Tap>
                    );
                  })}
                </View>
                {errors.frequency_days && <ErrorText>{errors.frequency_days}</ErrorText>}
              </FadeIn>
            )}
            {habit && (
              <Txt size="caption" color={theme.muted}>
                Mengubah tipe, target, atau jadwal ikut menghitung ulang streak dari riwayat lama.
              </Txt>
            )}
          </>
        )}

        {errors.form && <ErrorText>{errors.form}</ErrorText>}
        <Button label={busy ? "Sebentar…" : "Simpan Habit"} disabled={busy} onPress={submit} />
        {habit && !habit.archived_at && (
          <Button
            variant="danger"
            icon="archive"
            label="Arsipkan Habit"
            disabled={busy}
            onPress={() => save({ archived_at: new Date().toISOString() }, "Diarsipkan. Riwayatnya tetap ada.", () => router.dismissAll())}
          />
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

export function HabitMissing() {
  const theme = useTheme();
  return (
    <Screen>
      <BackHeader>
        <Txt size="title" accessibilityRole="header">
          Habit nggak ketemu
        </Txt>
      </BackHeader>
      <Txt color={theme.muted}>Coba buka lagi dari Semua Habit, ya.</Txt>
    </Screen>
  );
}
