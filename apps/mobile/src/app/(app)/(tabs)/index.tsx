import { formatDate } from "@nyawit/data";
import { openURL } from "expo-linking";
import { useState } from "react";
import { RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useData, useTree } from "../../data";
import { HabitCard } from "../../habit-card";
import { Sawit } from "../../sawit";
import { WEB_URL } from "../../supabase";
import { useTheme } from "../../theme";
import { TreeCard } from "../../tree-card";
import { Bar, Button, Card, Screen, Txt } from "../../ui";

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
        </>
      ) : (
        <View style={{ alignItems: "center", gap: 12 }}>
          <Sawit stage={tree.stage} pot={profile.pot} size={224} label="Maskot pohon sawit" tappable />
          <Txt size="title">Belum ada habit</Txt>
          <Txt color={theme.muted} style={{ textAlign: "center" }}>
            Tanam kebiasaan pertamamu. Mulai dari satu yang ringan, biar pohonmu ikut tumbuh.
          </Txt>
          <Button label="Tambah habit di web" onPress={() => void openURL(`${WEB_URL}/habit/baru`)} />
        </View>
      )}
    </Screen>
  );
}
