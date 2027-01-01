import type { Session } from "@supabase/supabase-js";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { createContext, useContext, useEffect, useState } from "react";
import { AppState, View } from "react-native";
import { useReducedMotion } from "../motion";
import { clearReminders } from "../reminders";
import { supabase } from "../supabase";
import { applyTheme, readTheme, useTheme } from "../theme";

// Sebelum layar pertama tampil, supaya pilihan gelap tidak berkedip putih.
if (readTheme() !== "sistem") applyTheme(readTheme());

const SessionContext = createContext<Session | null>(null);
export const useSession = () => useContext(SessionContext);

export default function RootLayout() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  // `undefined` berarti sesi tersimpan belum selesai dibaca.
  const [session, setSession] = useState<Session | null>();

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_, next) => {
      setSession(next);
      // Berlaku juga kalau sesinya dicabut dari luar: pengingat akun lama tidak boleh tetap muncul.
      if (!next) clearReminders();
    });
    // Token hanya diperbarui otomatis saat aplikasi terbuka.
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void supabase.auth.startAutoRefresh();
      else void supabase.auth.stopAutoRefresh();
    });
    return () => {
      data.subscription.unsubscribe();
      subscription.remove();
    };
  }, []);

  if (session === undefined) return <View style={{ flex: 1, backgroundColor: theme.background }} />;
  return (
    <SessionContext.Provider value={session}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background }, animation: reduced ? "none" : "fade" }}>
        <Stack.Protected guard={session !== null}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={session === null}>
          <Stack.Screen name="masuk" />
        </Stack.Protected>
      </Stack>
    </SessionContext.Provider>
  );
}
