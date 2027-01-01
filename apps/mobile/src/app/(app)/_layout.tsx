import { type AppData, type IconName, loadAppData } from "@nyawit/data";
import { Tabs } from "expo-router";
import { openURL } from "expo-linking";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DataProvider } from "../../data";
import { WEB_URL, supabase } from "../../supabase";
import { useTheme } from "../../theme";
import { Button, Icon, Txt } from "../../ui";

function TabIcon({ name, focused }: { name: IconName; focused: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ width: 56, height: 30, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: focused ? theme.tint : "transparent" }}>
      <Icon name={name} color={focused ? theme.primaryDark : theme.muted} />
    </View>
  );
}

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ focused }: { focused: boolean }) => <TabIcon name={icon} focused={focused} />,
});

export default function AppLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // `null` berarti akun ini belum onboarding.
  const [data, setData] = useState<AppData | null | "loading" | "failed">("loading");

  const load = useCallback(() => {
    setData("loading");
    loadAppData(supabase).then(setData, () => setData("failed"));
  }, []);
  useEffect(load, [load]);

  if (data === "loading") {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color={theme.primary} accessibilityLabel="Memuat" />
      </View>
    );
  }
  if (data === null || data === "failed") {
    return (
      <View style={{ flex: 1, justifyContent: "center", gap: 12, padding: 24 }}>
        <Txt size="title" accessibilityRole="header">
          {data === null ? "Tinggal satu langkah" : "Datanya belum kebuka"}
        </Txt>
        <Txt color={theme.muted}>{data === null ? "Kenalan dulu dan pilih warna potmu di web, lalu balik ke sini." : "Cek internetmu, lalu coba lagi."}</Txt>
        {data === null && <Button label="Buka web" onPress={() => void openURL(`${WEB_URL}/mulai`)} />}
        <Button variant={data === null ? "outline" : "primary"} label={data === null ? "Sudah, lanjut" : "Coba lagi"} onPress={load} />
        <Button variant="ghost" label="Keluar" onPress={() => void supabase.auth.signOut({ scope: "local" })} />
      </View>
    );
  }
  return (
    <DataProvider initial={data}>
      <Tabs
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: theme.background },
          tabBarActiveTintColor: theme.primaryDark,
          tabBarInactiveTintColor: theme.muted,
          tabBarStyle: { height: 64 + insets.bottom, paddingTop: 6, backgroundColor: theme.surface, borderTopColor: theme.border },
          tabBarIconStyle: { width: 56, height: 30 },
          tabBarLabelStyle: { fontFamily: "Jakarta", fontWeight: 600, fontSize: 12 },
        }}
      >
        <Tabs.Screen name="index" options={tab("Hari Ini", "today")} />
        <Tabs.Screen name="pengaturan" options={tab("Pengaturan", "settings")} />
      </Tabs>
    </DataProvider>
  );
}
