import { type AppData, loadAppData } from "@nyawit/data";
import { Stack } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { DataProvider } from "../../data";
import { useReducedMotion } from "../../motion";
import { Onboarding } from "../../onboarding";
import { leave, supabase } from "../../supabase";
import { useTheme } from "../../theme";
import { Button, Txt } from "../../ui";

export default function AppLayout() {
  const theme = useTheme();
  const reduced = useReducedMotion();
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
  if (data === null) return <Onboarding onDone={load} />;
  if (data === "failed") {
    return (
      <View style={{ flex: 1, justifyContent: "center", gap: 12, padding: 24 }}>
        <Txt size="title" accessibilityRole="header">
          Datanya belum kebuka
        </Txt>
        <Txt color={theme.muted}>Cek internetmu, lalu coba lagi.</Txt>
        <Button label="Coba lagi" onPress={load} />
        <Button variant="ghost" label="Keluar" onPress={() => void leave()} />
      </View>
    );
  }
  return (
    <DataProvider initial={data}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background }, animation: reduced ? "none" : "ios_from_right" }}>
        {/* Form punya tombol tutup, jadi datang dari bawah. */}
        <Stack.Screen name="habit/baru" options={{ animation: reduced ? "none" : "slide_from_bottom" }} />
        <Stack.Screen name="habit/[id]/edit" options={{ animation: reduced ? "none" : "slide_from_bottom" }} />
      </Stack>
    </DataProvider>
  );
}
