import { buildStreak } from "@nyawit/core";
import { type HabitRow, cleanText, habitGroups, scheduleText } from "@nyawit/data";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { View } from "react-native";
import { useData } from "../../../data";
import { FadeIn, Reflow, Tap } from "../../../motion";
import { useTheme } from "../../../theme";
import { Button, Field, HabitIcon, Icon, IconButton, Screen, Txt } from "../../../ui";

export default function SemuaHabit() {
  const theme = useTheme();
  const { habits, logs, today, reorder, saveHabit, toast } = useData();
  const [query, setQuery] = useState("");
  const [sorting, setSorting] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const { build, avoid, archived, activeCount } = habitGroups(habits, query);

  function move(index: number, step: number) {
    const ids = build.map((h) => h.id);
    [ids[index], ids[index + step]] = [ids[index + step]!, ids[index]!];
    void reorder(ids);
  }

  return (
    <View style={{ flex: 1 }}>
      <Screen contentContainerStyle={{ paddingBottom: 96 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Txt size="display" accessibilityRole="header">
            Semua Habit
          </Txt>
          <Txt size="caption" color={theme.muted}>
            {activeCount} aktif
          </Txt>
        </View>
        {!sorting && <Field label="Cari habit" hideLabel placeholder="Cari habit" value={query} onChangeText={setQuery} returnKeyType="search" />}
        {(sorting || habitGroups(habits).build.length > 1) && (
          <Button
            variant="outline"
            label={sorting ? "Selesai" : "Atur urutan"}
            onPress={() => {
              setQuery("");
              setSorting(!sorting);
            }}
          />
        )}

        {build.length > 0 && (
          <View style={{ gap: 8 }}>
            {build.map((habit, i) => (
              <Reflow key={habit.id}>
                <Row habit={habit} detail={scheduleText(habit)}>
                  {sorting ? (
                    <>
                      <IconButton icon="up" label={`Naikkan ${habit.name}`} disabled={i === 0} onPress={() => move(i, -1)} />
                      <IconButton icon="down" label={`Turunkan ${habit.name}`} disabled={i === build.length - 1} onPress={() => move(i, 1)} />
                    </>
                  ) : (
                    <StreakBadge streak={buildStreak(habit, logs, today).streak} />
                  )}
                </Row>
              </Reflow>
            ))}
          </View>
        )}
        {!(build.length + avoid.length + archived.length) && (
          <Txt color={theme.muted} style={{ paddingVertical: 32, textAlign: "center" }}>
            {query ? "Nggak ketemu. Coba kata lain." : "Belum ada habit di sini."}
          </Txt>
        )}

        {avoid.length > 0 && (
          <View style={{ gap: 8 }}>
            <Txt size="strong" accessibilityRole="header">
              Yang lagi dikurangi
            </Txt>
            {avoid.map((habit) => (
              <Row key={habit.id} habit={habit} detail={cleanText(habit, logs, today)} />
            ))}
          </View>
        )}

        {archived.length > 0 && (
          <View style={{ borderRadius: 16, borderWidth: 1, borderStyle: "dashed", borderColor: theme.ring }}>
            <Tap
              accessibilityRole="button"
              accessibilityState={{ expanded: showArchived }}
              accessibilityLabel={`Habit Diarsipkan, ${archived.length}`}
              onPress={() => setShowArchived(!showArchived)}
              style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16 }}
            >
              <Icon name="archive" color={theme.muted} size={20} />
              <Txt style={{ flex: 1, fontWeight: 600 }}>Habit Diarsipkan</Txt>
              <Txt size="caption" color={theme.muted}>
                {archived.length}
              </Txt>
              <Icon name={showArchived ? "up" : "down"} color={theme.muted} size={20} />
            </Tap>
            {showArchived && (
              <FadeIn style={{ gap: 8, padding: 8, paddingTop: 0 }}>
                {archived.map((habit) => (
                  <Row key={habit.id} habit={habit} detail="Riwayatnya tetap ada">
                    <Button variant="outline" label="Aktifkan" accessibilityLabel={`Aktifkan lagi ${habit.name}`} onPress={async () => toast((await saveHabit(habit.id, { archived_at: null })) ?? `${habit.name} aktif lagi.`)} />
                  </Row>
                ))}
              </FadeIn>
            )}
          </View>
        )}
      </Screen>
      {!sorting && (
        <Tap
          accessibilityRole="button"
          accessibilityLabel="Tambah habit"
          onPress={() => router.push("/habit/baru")}
          style={{ position: "absolute", right: 16, bottom: 20, width: 56, height: 56, alignItems: "center", justifyContent: "center", borderRadius: 28, backgroundColor: theme.primary, elevation: 6 }}
        >
          <Icon name="plus" color={theme.onPrimary} size={26} />
        </Tap>
      )}
    </View>
  );
}

function Row({ habit, detail, children }: { habit: HabitRow; detail: string; children?: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ minHeight: 68, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}>
      <Tap accessibilityRole="link" onPress={() => router.push(`/habit/${habit.id}`)} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <HabitIcon habit={habit} />
        <View style={{ flex: 1 }}>
          <Txt size="strong">{habit.name}</Txt>
          <Txt size="caption" color={theme.muted}>
            {detail}
          </Txt>
        </View>
      </Tap>
      {children}
    </View>
  );
}

function StreakBadge({ streak }: { streak: number }) {
  const theme = useTheme();
  const [bg, fg] = streak >= 30 ? [theme.dangerTint, theme.danger] : streak >= 7 ? [theme.accentTint, theme.accentText] : [theme.track, theme.muted];
  return (
    <View accessible accessibilityLabel={`Streak ${streak} hari`} style={{ height: 32, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 12, borderRadius: 16, backgroundColor: bg }}>
      <Icon name="flame" color={fg} size={16} />
      <Txt size="strong" color={fg} style={{ fontVariant: ["tabular-nums"] }}>
        {streak}
      </Txt>
    </View>
  );
}
