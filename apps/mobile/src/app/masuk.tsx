import { errorText } from "@nyawit/data";
import { openURL } from "expo-linking";
import { type ComponentRef, useRef, useState } from "react";
import { KeyboardAvoidingView, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Animasi } from "../sawit";
import { WEB_URL, supabase } from "../supabase";
import { useTheme } from "../theme";
import { Button, Field, Txt } from "../ui";

export default function Masuk() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!email.trim() || !password) return setError("Email dan kata sandinya diisi dulu, ya.");
    setBusy(true);
    setError("");
    const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (result.error) setError(errorText(result.error.code));
  }

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", gap: 20, padding: 24, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
      >
        <View style={{ alignItems: "center" }}>
          <Txt size="strong" color={theme.primaryDark} style={{ fontWeight: 800, letterSpacing: 5 }}>
            NYAWIT
          </Txt>
          <Txt size="caption" color={theme.muted}>
            Nudge Your Aim, Win It Today
          </Txt>
          <Animasi id="diam-1" pot="kuning" size={160} loop />
          <Txt size="display" accessibilityRole="header">
            Halo lagi!
          </Txt>
          <Txt color={theme.muted}>Pohonmu masih di sini, kok.</Txt>
        </View>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => passwordInput.current?.focus()} />
        <Field ref={passwordInput} label="Kata sandi" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="current-password" returnKeyType="go" onSubmitEditing={submit} />
        {error !== "" && (
          <Txt accessibilityLiveRegion="polite" color={theme.danger}>
            {error}
          </Txt>
        )}
        <Button label={busy ? "Sebentar…" : "Masuk"} onPress={submit} disabled={busy} />
        {/* Daftar dan reset sandi lewat web, karena tautan di emailnya juga dibuka di web. */}
        <View>
          <Button variant="ghost" label="Belum punya akun? Daftar di web" onPress={() => void openURL(`${WEB_URL}/daftar`)} />
          <Button variant="ghost" label="Lupa kata sandi" onPress={() => void openURL(`${WEB_URL}/lupa-sandi`)} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
