import { HABIT_IDEAS, QUICK_LOG_HINT, formatDate } from "@nyawit/data";
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData, useTree } from "../../../data";
import { HabitCard } from "../../../habit-card";
import { Sawit } from "../../../sawit";
import { useTheme } from "../../../theme";
import { TreeCard } from "../../../tree-card";
import { Bar, Button, Card, Chip, Field, Screen, Txt } from "../../../ui";

export default function HariIni() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { profile, today, reload } = useData();
  const tree = useTree();
  const [refreshing, setRefreshing] = useState(false);

  async function refresh() {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[theme.primary]} progressViewOffset={insets.top} />}
    >
      <View>
        <Txt size="caption" color={theme.muted}>
          {formatDate(today, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </Txt>
        <Txt size="display" accessibilityRole="header">
          Halo, {profile.name}
        </Txt>
      </View>

      {tree.active.length ? (
        <>
          <TreeCard />
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Txt size="strong" accessibilityRole="header">
                Hari ini
              </Txt>
              <Txt size="strong" color={theme.primaryDark}>
                {tree.reached}/{tree.total} habit selesai
              </Txt>
            </View>
            <Bar ratio={tree.total ? tree.reached / tree.total : 0} color={theme.bar} height={8} />
          </View>
          <View style={{ gap: 8 }}>
            {tree.due.map((habit) => (
              <HabitCard key={habit.id} habit={habit} />
            ))}
            {!tree.due.length && (
              <Card>
                <Txt color={theme.muted}>Nggak ada jadwal hari ini. Nikmati liburnya.</Txt>
              </Card>
            )}
          </View>
          <Button variant="outline" icon="plus" label="Tambah habit" onPress={() => router.push("/habit/baru")} />
        </>
      ) : (
        <View style={{ alignItems: "center", gap: 12 }}>
          <Sawit stage={tree.stage} pot={profile.pot} size={224} label="Maskot pohon sawit" tappable />
          <Txt size="title">Belum ada habit</Txt>
          <Txt color={theme.muted} style={{ textAlign: "center" }}>
            Tanam kebiasaan pertamamu. Mulai dari satu yang ringan, biar pohonmu ikut tumbuh.
          </Txt>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
            {HABIT_IDEAS.map((idea) => (
              <Chip key={idea} label={idea} onPress={() => router.push({ pathname: "/habit/baru", params: { nama: idea } })} />
            ))}
          </View>
          <View style={{ alignSelf: "stretch" }}>
            <Button icon="plus" label="Tambah Habit Pertama" onPress={() => router.push("/habit/baru")} />
          </View>
        </View>
      )}
      <QuickLog />
    </Screen>
  );
}

function QuickLog() {
  const theme = useTheme();
  const { habits, quickLog } = useData();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const known = habits.filter((h) => h.polarity === "avoid" && !h.archived_at).slice(0, 6);

  async function submit() {
    const text = name.trim();
    if (!text || busy) return;
    setBusy(true);
    Keyboard.dismiss();
    // Dikosongkan sebelum menunggu server, supaya ketikan berikutnya tidak ikut terhapus.
    setName("");
    if (!(await quickLog(text))) setName((typed) => typed || text);
    setBusy(false);
  }

  return (
    <Card style={{ gap: 12 }}>
      <View>
        <Txt size="strong" accessibilityRole="header">
          Quick Log
        </Txt>
        <Txt size="caption" color={theme.muted}>
          {QUICK_LOG_HINT}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Field label="Kebiasaan yang kejadian" hideLabel placeholder="mis. makan junk food" maxLength={80} value={name} onChangeText={setName} returnKeyType="done" onSubmitEditing={submit} />
        </View>
        <Button variant="outline" label="Catat" disabled={busy || !name.trim()} onPress={submit} />
      </View>
      {known.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {known.map((habit) => (
            <Chip key={habit.id} label={habit.name} onPress={() => setName(habit.name)} />
          ))}
        </View>
      )}
    </Card>
  );
}
