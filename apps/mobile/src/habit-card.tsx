import { isReached } from "@nyawit/core";
import { HABIT_ICONS, type HabitRow, type IconName, findLog } from "@nyawit/data";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { useData } from "./data";
import { useTheme, useTone } from "./theme";
import { Bar, Button, Field, Icon, Sheet, Txt } from "./ui";

/** Waktu timer berjalan, `menit:detik`. */
function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const seconds = Math.max(0, Math.floor((now - since) / 1000));
  return <>{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`}</>;
}

const round = { minWidth: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 24 } as const;

export function HabitCard({ habit }: { habit: HabitRow }) {
  const theme = useTheme();
  const tone = useTone(habit.color);
  const { logs, today, send, timer, startTimer, stopTimer } = useData();
  const [editing, setEditing] = useState(false);
  const log = findLog(logs, habit.id, today);
  const value = log?.value ?? 0;
  const target = habit.target_value ?? 1;
  const done = isReached(habit, log);
  const frozen = log?.status === "freeze";
  const running = timer?.habitId === habit.id;
  const measured = habit.type !== "boolean";
  const icon = habit.icon && habit.icon in HABIT_ICONS ? (habit.icon as IconName) : "leaf";
  const set = (next: number) => send({ kind: "set", habit_id: habit.id, date: today, value: next });

  return (
    <View
      style={{
        flexDirection: "row", alignItems: "center", gap: 12, minHeight: 68, paddingVertical: 10, paddingLeft: 12, paddingRight: 8,
        borderRadius: 16, borderWidth: 1, borderColor: done ? theme.tintBorder : theme.border, backgroundColor: done ? theme.tint : theme.surface,
      }}
    >
      <View style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 14, backgroundColor: tone.bg }}>
        <Icon name={icon} color={tone.fg} size={22} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt size="strong">{habit.name}</Txt>
        <Txt size="caption" color={theme.muted} style={{ fontVariant: ["tabular-nums"] }}>
          {running ? (
            <>
              Timer jalan, <Elapsed since={timer.startedAt} />
            </>
          ) : frozen ? (
            "Hari Bebas, istirahat dulu"
          ) : measured ? (
            `${value} / ${target} ${habit.unit ?? ""}`
          ) : done ? (
            "Selesai"
          ) : (
            "Belum selesai"
          )}
        </Txt>
        {measured && !frozen && (
          <View style={{ marginTop: 4 }}>
            <Bar ratio={value / target} color={tone.fg} />
          </View>
        )}
      </View>

      {frozen ? (
        <View style={[round, { backgroundColor: theme.freeze }]}>
          <Icon name="snow" color={theme.freezeText} />
        </View>
      ) : running ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Hentikan timer ${habit.name}`} onPress={stopTimer} style={[round, { backgroundColor: tone.bg }]}>
          <Icon name="stop" color={tone.fg} size={20} />
        </Pressable>
      ) : done ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={measured ? `Ubah jumlah ${habit.name}` : `Batalkan selesai ${habit.name}`}
          onPress={() => (measured ? setEditing(true) : set(0))}
          style={round}
        >
          <View style={{ width: 30, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: "#3E7A4C" }}>
            <Icon name="check" color="#FFFFFF" size={18} strokeWidth={2.6} />
          </View>
        </Pressable>
      ) : habit.type === "count" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tambah satu ${habit.name}`}
          accessibilityHint="Tekan lama untuk mengubah jumlah"
          onPress={() => send({ kind: "add", habit_id: habit.id, date: today, delta: 1 })}
          onLongPress={() => setEditing(true)}
          style={[round, { minWidth: 56, backgroundColor: tone.bg }]}
        >
          <Txt size="strong" color={tone.fg} style={{ fontWeight: 800 }}>
            +1
          </Txt>
        </Pressable>
      ) : habit.type === "duration" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Mulai timer ${habit.name}`}
          accessibilityHint="Tekan lama untuk mengubah jumlah"
          onPress={() => startTimer(habit.id)}
          onLongPress={() => setEditing(true)}
          style={[round, { backgroundColor: tone.bg }]}
        >
          <Icon name="play" color={tone.fg} size={20} />
        </Pressable>
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel={`Tandai selesai ${habit.name}`} onPress={() => set(1)} style={round}>
          <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: theme.ring }} />
        </Pressable>
      )}
      {editing && <AmountSheet habit={habit} current={value} onClose={() => setEditing(false)} />}
    </View>
  );
}

/** Mengubah jumlah hari ini. Yang dikirim selisihnya, supaya input dari perangkat lain tidak tertimpa. */
function AmountSheet({ habit, current, onClose }: { habit: HabitRow; current: number; onClose: () => void }) {
  const { today, send } = useData();
  const [text, setText] = useState(String(current));
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  function save() {
    const delta = Math.min(100_000, Number(text || 0)) - current;
    if (delta) send({ kind: "add", habit_id: habit.id, date: today, delta });
    onClose();
  }
  return (
    <Sheet title={habit.name} onClose={onClose} onShow={() => input.current?.focus()}>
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
