import { MAX_TOKENS } from "@nyawit/core";
import { type HabitRow, formatDate, habitDetail, scheduleText } from "@nyawit/data";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { useData } from "../../../../data";
import { Elapsed } from "../../../../habit-card";
import { HabitMissing } from "../../../../habit-form";
import { MonthHeatmap } from "../../../../month-heatmap";
import { Bump, Tap } from "../../../../motion";
import { AmountSheet, FreezeSheet, NoteSheet } from "../../../../sheets";
import { useTheme, useTone } from "../../../../theme";
import { BackHeader, Bar, Button, Card, HabitIcon, Icon, IconButton, LinkRow, Screen, Txt } from "../../../../ui";

export default function DetailHabit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = useData().habits.find((h) => h.id === id);
  return habit ? <Detail habit={habit} /> : <HabitMissing />;
}

function Detail({ habit }: { habit: HabitRow }) {
  const theme = useTheme();
  const tone = useTone(habit.color);
  const { logs, reminders, today, profile, send, timer, startTimer, stopTimer } = useData();
  const [sheet, setSheet] = useState<"jumlah" | "catatan" | "bebas" | null>(null);
  const { own, log, value, target, unit, avoid, frozen, streak, best, tokens, clean, freezable, freezeReason, todayText, stats, recent } = habitDetail(habit, { logs, today, profile });
  const running = timer?.habitId === habit.id;
  const add = (delta: number) => send({ kind: "add", habit_id: habit.id, date: today, delta });
  const set = (next: number) => send({ kind: "set", habit_id: habit.id, date: today, value: next });
  const close = () => setSheet(null);

  return (
    <Screen>
      <BackHeader action={<IconButton icon="pencil" label="Edit habit" onPress={() => router.push(`/habit/${habit.id}/edit`)} />}>
        <HabitIcon habit={habit} size={36} />
        <View style={{ flex: 1 }}>
          <Txt size="title" accessibilityRole="header">
            {habit.name}
          </Txt>
          <Txt size="caption" color={theme.muted}>
            {habit.archived_at ? "Diarsipkan" : scheduleText(habit)}
          </Txt>
        </View>
      </BackHeader>

      <Card style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        <View style={{ width: 56, height: 56, alignItems: "center", justifyContent: "center", borderRadius: 28, backgroundColor: theme.accentTint }}>
          <Icon name={avoid ? "leaf" : "flame"} color={theme.accentText} size={28} />
        </View>
        <View accessible style={{ flex: 1 }}>
          <Bump value={avoid ? clean : streak} style={{ alignSelf: "flex-start" }}>
            <Txt style={{ fontSize: 40, lineHeight: 46, fontWeight: 800, fontVariant: ["tabular-nums"] }}>{avoid ? clean : streak}</Txt>
          </Bump>
          <Txt size="caption" color={theme.muted}>
            {avoid ? "hari bersih" : "hari beruntun"}
          </Txt>
          {!avoid && (
            <Txt size="caption" color={theme.accentText} style={{ fontWeight: 600 }}>
              Terbaik: {best} hari
            </Txt>
          )}
        </View>
        {!avoid && (
          <View style={{ maxWidth: 136, alignItems: "center", gap: 6 }}>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {Array.from({ length: MAX_TOKENS }, (_, i) =>
                i < tokens ? (
                  <Tap
                    key={i}
                    accessibilityRole="button"
                    accessibilityLabel="Pakai Hari Bebas"
                    accessibilityState={{ disabled: !freezable }}
                    disabled={!freezable}
                    onPress={() => setSheet("bebas")}
                    style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, backgroundColor: theme.freeze, opacity: freezable ? 1 : 0.6 }}
                  >
                    <Icon name="snow" color={theme.freezeText} size={22} />
                  </Tap>
                ) : (
                  <View
                    key={i}
                    accessible
                    accessibilityLabel="Hari Bebas belum didapat"
                    style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 22, borderWidth: 2, borderStyle: "dashed", borderColor: theme.ring }}
                  >
                    <Icon name="snow" color={theme.muted} size={20} />
                  </View>
                ),
              )}
            </View>
            <Txt size="caption" color={theme.muted} style={{ fontWeight: 600 }}>
              Hari Bebas {tokens}/{MAX_TOKENS}
            </Txt>
            {freezeReason && (
              <Txt size="caption" color={theme.muted} style={{ textAlign: "center", fontSize: 12, lineHeight: 16 }}>
                {freezeReason}
              </Txt>
            )}
          </View>
        )}
      </Card>

      <Card style={{ gap: 12 }}>
        <View>
          <Txt size="strong" accessibilityRole="header">
            Hari ini
          </Txt>
          <Txt size="caption" color={theme.muted}>
            {todayText}
          </Txt>
          {running && (
            <Txt size="caption" color={theme.muted} style={{ fontVariant: ["tabular-nums"] }}>
              Timer jalan, <Elapsed since={timer.startedAt} />
            </Txt>
          )}
        </View>
        {habit.type !== "boolean" && !frozen && <Bar ratio={value / target} color={tone.fg} height={8} />}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {frozen ? (
            <Button variant="outline" label="Batalkan Hari Bebas" onPress={() => set(value)} />
          ) : avoid ? (
            <>
              <Button variant="outline" label="Kejadian lagi" onPress={() => add(1)} />
              {value > 0 && <Button variant="ghost" label="Salah catat, kurangi 1" onPress={() => add(-1)} />}
            </>
          ) : habit.type === "boolean" ? (
            <Button variant={value ? "outline" : "primary"} label={value ? "Batalkan selesai" : "Tandai selesai"} onPress={() => set(value ? 0 : 1)} />
          ) : (
            <>
              {habit.type === "count" ? (
                <Button tone={tone} label={`+1 ${unit}`} onPress={() => add(1)} />
              ) : running ? (
                <Button tone={tone} icon="stop" label="Stop" onPress={stopTimer} />
              ) : (
                <Button tone={tone} icon="play" label="Mulai Timer" onPress={() => startTimer(habit.id)} />
              )}
              <Button variant="ghost" label="Ubah jumlah" onPress={() => setSheet("jumlah")} />
            </>
          )}
        </View>
      </Card>

      <Card style={{ paddingTop: 8 }}>
        <MonthHeatmap habit={habit} logs={own} today={today} timeZone={profile.timezone} />
      </Card>

      <View style={{ flexDirection: "row", gap: 12 }}>
        {stats.map((stat) => (
          <Card key={stat.label} accessible style={{ flex: 1, paddingVertical: 14 }}>
            <Txt style={{ fontSize: 24, lineHeight: 30, fontWeight: 800, fontVariant: ["tabular-nums"] }}>{stat.value}</Txt>
            <Txt size="caption" color={theme.muted}>
              {stat.label}
            </Txt>
          </Card>
        ))}
      </View>

      <Card style={{ paddingBottom: 8 }}>
        <Txt size="strong" accessibilityRole="header" style={{ marginBottom: 4 }}>
          Catatan terbaru
        </Txt>
        {recent.map((entry, i) => (
          <View
            key={entry.date}
            accessible
            style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: theme.border }}
          >
            <Txt size="strong" style={{ width: 56, fontSize: 14 }}>
              {formatDate(entry.date, { day: "numeric", month: "short" })}
            </Txt>
            <View style={{ flex: 1 }}>
              <Txt style={{ fontWeight: 600 }}>{entry.title}</Txt>
              {entry.detail && (
                <Txt size="caption" color={theme.muted}>
                  {entry.detail}
                </Txt>
              )}
            </View>
            {entry.freeze && (
              <View style={{ height: 28, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, borderRadius: 14, backgroundColor: theme.freeze }}>
                <Icon name="snow" color={theme.freezeText} size={14} />
                <Txt size="caption" color={theme.freezeText} style={{ fontWeight: 700 }}>
                  Hari Bebas
                </Txt>
              </View>
            )}
          </View>
        ))}
        {!recent.length && (
          <Txt color={theme.muted} style={{ paddingVertical: 12 }}>
            Masih kosong. Nanti juga keisi.
          </Txt>
        )}
      </Card>
      <Button variant="outline" icon={log?.note ? "pencil" : "plus"} label={log?.note ? "Ubah catatan hari ini" : "Tambah catatan hari ini"} onPress={() => setSheet("catatan")} />

      {!avoid && !habit.archived_at && (
        <LinkRow
          icon="bell"
          label="Pengingat"
          detail={reminders.filter((r) => r.habit_id === habit.id && r.enabled).map((r) => r.time).join(", ") || "Belum ada yang nyala"}
          onPress={() => router.push(`/habit/${habit.id}/pengingat`)}
        />
      )}

      {sheet === "jumlah" && <AmountSheet habit={habit} current={value} onClose={close} />}
      {sheet === "catatan" && <NoteSheet habit={habit} current={log?.note ?? ""} onClose={close} />}
      {sheet === "bebas" && <FreezeSheet habit={habit} tokens={tokens} onClose={close} />}
    </Screen>
  );
}
