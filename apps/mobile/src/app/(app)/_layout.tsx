import { type AppData, loadAppData } from "@nyawit/data";
import { Stack } from "expo-router";
import { openURL } from "expo-linking";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { DataProvider } from "../../data";
import { WEB_URL, supabase } from "../../supabase";
import { useTheme } from "../../theme";
import { Button, Txt } from "../../ui";

export default function AppLayout() {
  const theme = useTheme();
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
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background } }} />
    </DataProvider>
  );
}
